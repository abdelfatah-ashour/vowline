import { $ } from "./dom.js";
import { showDemoResult } from "./demo-forms.js";

/** Guest-side RSVP demo: opens a reply form whose result is announced, never sent. */
export function initRsvp() {
  const dialog = $("#rsvp-dialog");
  const form = $("[data-rsvp-form]", dialog);
  const status = $("[role=status]", form);

  $("[data-open-rsvp]").addEventListener("click", () => {
    form.reset();
    status.textContent = "";
    dialog.showModal();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = String(new FormData(form).get("name")).trim().split(/\s+/)[0];
    showDemoResult(form, `Thank you, ${name}. This is a demo, so nothing was sent or saved.`);
  });
}
