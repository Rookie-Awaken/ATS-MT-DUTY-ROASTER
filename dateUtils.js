// dateUtils.js - shared date helpers so the whole app agrees on one
// canonical internal date key: 'YYYY-MM-DD'.

const MONTHS = [
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
];

const MONTH_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

/** Returns today's date as 'YYYY-MM-DD' in local time. */
export function todayKey() {
  const d = new Date();
  return toKey(d);
}

export function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parse a 'YYYY-MM-DD' key back into a JS Date (local midnight). */
export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Turn a month name/abbreviation into a 0-based month index, or -1. */
export function monthIndexFromName(name) {
  const n = name.toLowerCase().slice(0, 3);
  return MONTHS.indexOf(n);
}

/** Human display like '16 JUL 2026'. */
export function displayDate(key) {
  const d = fromKey(key);
  const day = String(d.getDate()).padStart(2, '0');
  const month = MONTHS[d.getMonth()].toUpperCase();
  return `${day} ${month} ${d.getFullYear()}`;
}

/** Human display like 'Wed, 16 Jul 2026'. */
export function displayDateWithWeekday(key) {
  const d = fromKey(key);
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
  const day = String(d.getDate()).padStart(2, '0');
  const month = MONTHS[d.getMonth()];
  return `${weekday}, ${day} ${month.charAt(0).toUpperCase() + month.slice(1)} ${d.getFullYear()}`;
}

export function monthFullName(index) {
  return MONTH_FULL[index] || '';
}

export function addDays(key, n) {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}
