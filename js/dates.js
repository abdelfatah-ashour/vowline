/**
 * Parse a YYYY-MM-DD string as a LOCAL calendar date.
 * `new Date("2027-06-12")` would be UTC midnight and slip a day west of UTC.
 */
export function parseLocalDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Format a date the way the invitation prints it, e.g. "12 JUNE 2027". */
export function formatInvitationDate(date) {
  return date
    .toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    .toUpperCase();
}
