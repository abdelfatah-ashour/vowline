import { $, $$ } from "./dom.js";

/** Live invitation preview: style (data-theme) and ink (data-palette + --invite-ink). */
export function initStudio() {
  const preview = $("#invitation-preview");
  const label = $("[data-preview-label]");
  const themeButtons = $$("[data-theme-option]");
  const paletteButtons = $$("[data-palette-option]");
  if (!preview) return;

  const pressOnly = (buttons, chosen) =>
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === chosen)));

  const updateLabel = () => {
    label.textContent = `${preview.dataset.theme} · ${preview.dataset.palette}`;
  };

  const selectTheme = (button) => {
    preview.dataset.theme = button.dataset.themeOption;
    pressOnly(themeButtons, button);
    updateLabel();
  };

  const selectPalette = (button) => {
    preview.dataset.palette = button.dataset.paletteOption;
    preview.style.setProperty("--invite-ink", button.dataset.ink);
    pressOnly(paletteButtons, button);
    updateLabel();
  };

  themeButtons.forEach((b) => b.addEventListener("click", () => selectTheme(b)));
  paletteButtons.forEach((b) => b.addEventListener("click", () => selectPalette(b)));
}
