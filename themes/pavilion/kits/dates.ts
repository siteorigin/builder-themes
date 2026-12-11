/**
 * The demo dates of Pavilion's kits, all counted from one anchor so a release refreshes them by changing one line.
 * The anchor is the day the kits' sample events were last refreshed; offsets before it are past, after it upcoming.
 * The archive's upcoming/past filter is worked out when a site is generated (a static site shows what was upcoming on
 * its build day), so the owner updates or rebuilds the site; nothing here is a scheduling feature.
 */
export const DEMO_ANCHOR = '2026-12-11';

const DAY = 86_400_000;

/** The calendar date (YYYY-MM-DD) `days` after (negative: before) the anchor. */
export function demoDate(days: number): string {
  return new Date(Date.parse(`${DEMO_ANCHOR}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

/** A date and wall-clock time (YYYY-MM-DDTHH:MM, no zone) for a date field that includes a time. */
export function demoDateTime(days: number, time: string): string {
  return `${demoDate(days)}T${time}`;
}
