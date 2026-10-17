import { $$ } from "./dom.js";

/** True when a click landed outside the dialog's box, i.e. on its backdrop. */
function isBackdropClick(dialog, event) {
  if (event.target !== dialog) return false;
  const box = dialog.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  );
}

/** Close buttons, backdrop clicks and (natively) Escape close every <dialog>. */
export function initDialogs() {
  $$("[data-close-dialog]").forEach((button) =>
    button.addEventListener("click", () => button.closest("dialog")?.close()),
  );
  $$("dialog").forEach((dialog) =>
    dialog.addEventListener("click", (event) => {
      if (isBackdropClick(dialog, event)) dialog.close();
    }),
  );
}
