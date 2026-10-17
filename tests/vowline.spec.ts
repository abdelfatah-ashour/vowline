import { expect, test, type Page } from "@playwright/test";

/**
 * Page-level flow for the Vowline concept site.
 * Runs in both projects (desktop 1440x1000, mobile 390x844).
 */

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768;

const preview = (page: Page) =>
  page.getByRole("article", { name: "Invitation preview" });

/** Watch for page errors and any request leaving the local server. */
function trackProblems(page: Page) {
  const errors: string[] = [];
  const thirdParty: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (!["127.0.0.1", "localhost"].includes(url.hostname) && url.protocol.startsWith("http")) {
      thirdParty.push(r.url());
    }
  });
  return { errors, thirdParty };
}

test.describe("Vowline concept site", () => {
  // A zone west of UTC catches dates parsed as UTC midnight (they would slip a day).
  test.use({ timezoneId: "America/Los_Angeles" });

  test("renders every section with Vowline copy and no foreign references", async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto("/");

    await expect(page).toHaveTitle(/Vowline/);
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeAttached();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "A wedding invitation that lives at one link",
    );
    for (const name of [
      "Three steps from idea to inbox",
      "Try a style on our sample couple",
      "Everything guests ask, answered on the card",
      "Pay once per wedding",
      "Questions couples ask",
    ]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    await expect(page.getByRole("contentinfo")).toContainText("Vowline is a concept demo");

    const pricing = page.locator("#pricing");
    await expect(pricing.getByRole("heading", { level: 3 })).toHaveText([
      "Notecard",
      "Classic",
      "Gathering",
      "Heirloom",
    ]);


    // No raster images ship with the page; any <img> must load.
    const broken = await page
      .locator("img")
      .evaluateAll((imgs) =>
        (imgs as HTMLImageElement[])
          .filter((i) => !i.complete || i.naturalWidth === 0)
          .map((i) => i.getAttribute("src")),
      );
    expect(broken).toEqual([]);

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    expect(problems.errors).toEqual([]);
    expect(problems.thirdParty).toEqual([]);
  });

  test("theme and palette buttons restyle the live preview", async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto("/");
    const card = preview(page);
    const themes = page.getByRole("group", { name: "Invitation style" });
    const palettes = page.getByRole("group", { name: "Ink colour" });
    const label = page.getByTestId("preview-label");

    await expect(themes.getByRole("button")).toHaveCount(5);
    await expect(palettes.getByRole("button")).toHaveCount(8);
    await expect(card).toHaveAttribute("data-theme", "Letterpress");
    await expect(card).toHaveAttribute("data-palette", "Plum");
    await expect(label).toHaveText("Letterpress · Plum");

    const names = page.getByTestId("preview-names");
    const plumColour = await names.evaluate((el) => getComputedStyle(el).color);

    await card.scrollIntoViewIfNeeded();
    const before = await card.screenshot();

    const deco = themes.getByRole("button", { name: "Deco", exact: true });
    await deco.click();
    await expect(deco).toHaveAttribute("aria-pressed", "true");
    await expect(themes.getByRole("button", { name: "Letterpress", exact: true })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(card).toHaveAttribute("data-theme", "Deco");
    await expect(label).toHaveText("Deco · Plum");
    expect(Buffer.compare(before, await card.screenshot())).not.toBe(0);

    // Every theme renders differently from the others.
    const shots = new Set<string>();
    for (const name of ["Letterpress", "Botanical", "Modernist", "Deco", "Moonlit"]) {
      await themes.getByRole("button", { name, exact: true }).click();
      await expect(card).toHaveAttribute("data-theme", name);
      shots.add((await card.screenshot()).toString("base64"));
    }
    expect(shots.size).toBe(5);

    const sage = palettes.getByRole("button", { name: "Sage", exact: true });
    await sage.click();
    await expect(sage).toHaveAttribute("aria-pressed", "true");
    await expect(palettes.getByRole("button", { name: "Plum", exact: true })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(card).toHaveAttribute("data-palette", "Sage");
    await expect(label).toHaveText("Moonlit · Sage");
    expect(
      await card.evaluate((el) => (el as HTMLElement).style.getPropertyValue("--invite-ink").trim()),
    ).toMatch(/^#[0-9a-f]{6}$/i);
    await themes.getByRole("button", { name: "Letterpress", exact: true }).click();
    await expect
      .poll(() => names.evaluate((el) => getComputedStyle(el).color))
      .not.toBe(plumColour);

    expect(problems.errors).toEqual([]);
  });

  test("create invitation dialog updates names and local date, then shows the preview", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await page.goto("/");

    await page.getByRole("main").getByRole("button", { name: "Create invitation" }).first().click();
    const dialog = page.getByRole("dialog", { name: "Your invitation" });
    await expect(dialog).toBeVisible();
    await dialog.getByLabel("Your names").fill("Amara & Jonah");
    await dialog.getByLabel("Wedding date").fill("2027-06-12");
    await dialog.getByRole("button", { name: "Update preview" }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByTestId("preview-names")).toHaveText("Amara & Jonah");
    await expect(page.getByTestId("preview-date")).toHaveText("12 JUNE 2027");
    await expect(preview(page)).toBeInViewport();

    // Plan buttons pass their plan name into the dialog title.
    await page.getByRole("button", { name: "Create with Gathering" }).click();
    const planDialog = page.getByRole("dialog", { name: "Gathering invitation" });
    await expect(planDialog).toBeVisible();
    await planDialog.getByRole("button", { name: "Close" }).click();
    await expect(planDialog).toBeHidden();

    // Escape closes.
    await page.getByRole("button", { name: "Create with Notecard" }).click();
    await expect(page.getByRole("dialog", { name: "Notecard invitation" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    // Clicking the backdrop closes.
    await page.getByRole("button", { name: "Create with Heirloom" }).click();
    await expect(page.getByRole("dialog", { name: "Heirloom invitation" })).toBeVisible();
    await page.mouse.click(4, 4);
    await expect(page.getByRole("dialog")).toBeHidden();

    expect(problems.errors).toEqual([]);
  });

  test("RSVP dialog and question form say nothing was sent", async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto("/");

    await page.getByRole("button", { name: "RSVP as a guest" }).click();
    const rsvp = page.getByRole("dialog", { name: "Reply to Noor & Elliot" });
    await expect(rsvp).toBeVisible();
    await rsvp.getByLabel("Your name").fill("Sam Guest");
    await rsvp.getByRole("radio", { name: "Joyfully accepts" }).check();
    await rsvp.getByLabel("Guests in your party").selectOption("2");
    await rsvp.getByRole("button", { name: "Send reply" }).click();
    await expect(rsvp.getByRole("status")).toContainText("nothing was sent or saved");
    await rsvp.getByRole("button", { name: "Close" }).click();
    await expect(rsvp).toBeHidden();

    const ask = page.getByRole("form", { name: "Ask a question" });
    await ask.getByLabel("Your question").fill("Can guests add a plus-one?");
    await ask.getByRole("button", { name: "Send question" }).click();
    await expect(ask.getByRole("status")).toContainText("nothing was sent or saved");
    await expect(ask.getByRole("status")).not.toContainText(/website/i);

    expect(problems.errors).toEqual([]);
  });

  test("navigation: mobile menu toggles and closes on link", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Menu" });
    const nav = page.getByRole("navigation", { name: "Main" });

    if (!isMobile(page)) {
      await expect(toggle).toBeHidden();
      await expect(nav.getByRole("link", { name: "Pricing" })).toBeVisible();
      return;
    }

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(nav.getByRole("link", { name: "Pricing" })).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await nav.getByRole("link", { name: "Pricing" }).click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(nav.getByRole("link", { name: "Pricing" })).toBeHidden();
    await expect(page.locator("#pricing")).toBeInViewport();
  });

  test("respects reduced motion", async ({ page }) => {
    await page.goto("/");
    const longest = await page.evaluate(() =>
      Math.max(
        0,
        ...[...document.querySelectorAll("*")].map((el) => {
          const s = getComputedStyle(el);
          return (
            parseFloat(s.animationDuration) * (s.animationName === "none" ? 0 : 1) +
            parseFloat(s.transitionDuration)
          );
        }),
      ),
    );
    expect(longest).toBeLessThanOrEqual(0.01);
  });

  test("screenshot previews", async ({ page }, info) => {
    test.skip(!process.env.SCREENSHOTS, "Set SCREENSHOTS=1 to regenerate preview images");
    await page.goto("/");
    const path = info.project.name === "mobile" ? "docs/mobile-preview.png" : "preview.png";
    await page.screenshot({ path });
  });
});
