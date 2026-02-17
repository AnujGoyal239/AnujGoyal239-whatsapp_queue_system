export function assertDateOnlyString(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Invalid date format. Expected YYYY-MM-DD.");
  }
}

export function assertTimeString(time: string) {
  if (!/^\d{2}:\d{2}$/.test(time)) {
    throw new Error("Invalid time format. Expected HH:MM.");
  }
}

/**
 * Creates a JS Date that is safe to persist into a Postgres DATE column.
 * Note: We treat the incoming date string as a calendar date (not a moment).
 */
export function toDateOnly(date: string) {
  assertDateOnlyString(date);
  // Using UTC midnight avoids local timezone shifting the calendar day.
  return new Date(`${date}T00:00:00.000Z`);
}

