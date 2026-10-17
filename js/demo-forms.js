import { $, $$ } from "./dom.js";

const SIMULATED_DELAY_MS = 350;

/**
 * Show a brief loading state on the form's submit button, then announce
 * `message` in the form's role=status region. Nothing leaves the page.
 */
export function showDemoResult(form, message) {
  const submit = $("[type=submit]", form);
  const status = $("[role=status]", form);
  submit.setAttribute("aria-busy", "true");
  submit.disabled = true;
  status.textContent = "";
  window.setTimeout(() => {
    submit.removeAttribute("aria-busy");
    submit.disabled = false;
    status.textContent = message;
  }, SIMULATED_DELAY_MS);
}

/** Any [data-local-form] answers locally with a demo-only status message. */
export function initLocalForms() {
  $$("[data-local-form]").forEach((form) =>
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      showDemoResult(form, "Thanks for asking. This is a demo, so nothing was sent or saved.");
      form.reset();
    }),
  );
}
