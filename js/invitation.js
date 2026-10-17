import { $, $$, revealElement } from "./dom.js";
import { formatInvitationDate, parseLocalDate } from "./dates.js";

/** "Create invitation" buttons open the editor; submitting it updates the preview. */
export function initInvitationEditor() {
  const dialog = $("#invitation-dialog");
  const title = $("[data-invitation-title]", dialog);
  const form = $("[data-invitation-form]", dialog);
  const preview = $("#invitation-preview");

  $$("[data-create-invitation]").forEach((button) =>
    button.addEventListener("click", () => {
      title.textContent = button.dataset.plan ? `${button.dataset.plan} invitation` : "Your invitation";
      dialog.showModal();
    }),
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const names = String(data.get("names")).trim();
    const date = parseLocalDate(data.get("date"));
    if (!names || !date) return;

    $("[data-preview-names]").textContent = names;
    $("[data-preview-date]").textContent = formatInvitationDate(date);
    $$("[data-rsvp-couple]").forEach((el) => (el.textContent = names));
    dialog.close();
    revealElement(preview);
  });
}
