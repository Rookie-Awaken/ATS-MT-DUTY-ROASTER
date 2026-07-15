// rosterParser.js
//
// SMART IMPORT ENGINE
// -------------------
// The Shift IC will paste the roster in whatever form it exists in:
// a WhatsApp forward, a copy-paste out of Excel (tab-separated), or a
// hand-typed plain text list. This module auto-detects date lines and
// the personnel that belong to each date, without requiring any
// particular delimiter or column layout.
//
// Supported shapes (all of these parse correctly):
//
//   15 Jul                       <- date-only header line, names follow
//   MBK
//   MNJ
//   JAD
//   VGK
//   CDN
//
//   15-Jul-26   MBK  MNJ  JAD  VGK  CDN     <- Excel/table row (tabs or spaces)
//
//   15 Jul: MBK, MNJ, JAD, VGK, CDN         <- inline WhatsApp-style
//
//   1. MBK                                  <- numbered / bulleted names
//   2. MNJ
//
// Lines that are clearly headers, legends, or notes (e.g. "1) JWO MANOJ
// - MNJ", "DUTY ROSTER: WEF 15 Jul 26", "Note: ...") are ignored because
// they do not *start* with a recognizable date token - see isDateLine().

const MONTH_RE = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec';
const WEEKDAY_PREFIX_RE = /^(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?,?\s+/i;

const NAME_TOKEN_RE = /^[A-Za-z][A-Za-z.]{1,14}$/;
const LIST_MARKER_RE = /^([0-9]{1,2}[.)]|[-*•▪●○◦])\s*/;

/**
 * Try to match a date token at the very start of a line.
 * Returns { monthIndex, day, year (or null), length } or null.
 */
function matchDateAtStart(line) {
  const stripped = line.replace(WEEKDAY_PREFIX_RE, '');
  const offset = line.length - stripped.length;

  // A) "15 Jul", "15-Jul-26", "15/Jul/2026", "15 July 2026"
  let m = stripped.match(
    new RegExp(`^(\\d{1,2})\\s*(?:st|nd|rd|th)?[\\s\\-\\/,]+(${MONTH_RE})[a-z]*[\\s\\-\\/,]*(\\d{2,4})?`, 'i')
  );
  if (m) {
    return {
      day: parseInt(m[1], 10),
      monthIndex: monthIndexFromAbbrev(m[2]),
      year: m[3] ? normalizeYear(m[3]) : null,
      length: offset + m[0].length
    };
  }

  // B) "Jul 15", "Jul 15, 2026", "July 15 2026"
  m = stripped.match(
    new RegExp(`^(${MONTH_RE})[a-z]*[\\s\\-\\/,]+(\\d{1,2})\\s*(?:st|nd|rd|th)?[\\s\\-\\/,]*(\\d{2,4})?`, 'i')
  );
  if (m) {
    return {
      day: parseInt(m[2], 10),
      monthIndex: monthIndexFromAbbrev(m[1]),
      year: m[3] ? normalizeYear(m[3]) : null,
      length: offset + m[0].length
    };
  }

  // C) Numeric "15/07/2026", "15-07-26", "15.07.2026" (DD/MM/YYYY - Indian convention)
  m = stripped.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/);
  if (m) {
    const day = parseInt(m[1], 10);
    const month = parseInt(m[2], 10) - 1;
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      return { day, monthIndex: month, year: normalizeYear(m[3]), length: offset + m[0].length };
    }
  }

  return null;
}

function monthIndexFromAbbrev(str) {
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  return months.indexOf(str.toLowerCase().slice(0, 3));
}

function normalizeYear(y) {
  const n = parseInt(y, 10);
  if (n < 100) return 2000 + n;
  return n;
}

function toDateKey(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

/** Clean a raw token into a normalized personnel code, or null if not name-like. */
function cleanNameToken(token) {
  const t = token.replace(LIST_MARKER_RE, '').trim().replace(/[.,;:]+$/, '');
  if (!t) return null;
  if (!NAME_TOKEN_RE.test(t)) return null;
  // Reject pure connector/filler words that sometimes sneak into free text
  const stop = new Set(['and', 'off', 'std', 'shift', 'duty', 'to', 'am', 'pm']);
  if (stop.has(t.toLowerCase())) return null;
  return t.toUpperCase();
}

/** Split a remainder string into candidate name tokens. */
function extractNameTokens(remainder) {
  return remainder
    .split(/[\s,;/|]+/)
    .map(cleanNameToken)
    .filter(Boolean);
}

/**
 * Main entry point.
 * @param {string} text raw pasted text
 * @param {number} [fallbackYear] year to use when a date has no year in it
 * @returns {{ entries: Array<{date:string, names:string[]}>, warnings: string[], ignored: string[] }}
 */
export function parseRosterText(text, fallbackYear) {
  const entries = [];
  const warnings = [];
  const ignored = [];

  const lines = text.split(/\r?\n/).map((l) => l.trim());

  let currentYear = fallbackYear || new Date().getFullYear();
  let lastMonth = null;

  let current = null; // { date, names: [] }

  const closeCurrent = () => {
    if (!current) return;
    if (current.names.length === 0) {
      warnings.push(`${current.date}: no personnel found under this date - skipped.`);
    } else {
      if (current.names.length !== 5) {
        warnings.push(`${current.date}: found ${current.names.length} of 5 personnel (expected 5).`);
      }
      entries.push(current);
    }
    current = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue; // blank lines are just spacing, safely skipped

    const dateMatch = matchDateAtStart(line);

    if (dateMatch) {
      // Detect year rollover for roster spanning Dec -> Jan with no explicit years given
      let year = dateMatch.year;
      if (!year) {
        if (lastMonth !== null && dateMatch.monthIndex < lastMonth - 6) {
          currentYear += 1;
        }
        year = currentYear;
      } else {
        currentYear = year;
      }
      lastMonth = dateMatch.monthIndex;

      // Close whatever block was open before starting the new one
      closeCurrent();

      const dateKey = toDateKey(year, dateMatch.monthIndex, dateMatch.day);
      current = { date: dateKey, names: [] };

      // Anything after the date token on the SAME line (Excel row / inline WhatsApp style)
      let remainder = line.slice(dateMatch.length).trim().replace(/^[:\-–]+\s*/, '');
      if (remainder) {
        const tokens = extractNameTokens(remainder);
        for (const tkn of tokens) {
          if (current.names.length < 5) current.names.push(tkn);
          else warnings.push(`${dateKey}: extra entry "${tkn}" ignored (already has 5).`);
        }
      }
      continue;
    }

    // Not a date line. If we have an open block, treat this line as
    // containing one or more personnel codes for that date.
    if (current) {
      const tokens = extractNameTokens(line);
      if (tokens.length === 0) {
        ignored.push(rawLine);
        continue;
      }
      for (const tkn of tokens) {
        if (current.names.length < 5) current.names.push(tkn);
        else warnings.push(`${current.date}: extra entry "${tkn}" ignored (already has 5).`);
      }
    } else {
      // No open date block yet - this is a header, legend, or note line
      ignored.push(rawLine);
    }
  }

  closeCurrent();

  // Sort chronologically for a predictable preview/table
  entries.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  return { entries, warnings, ignored };
}
