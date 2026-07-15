// dutyLogic.js
// Pure functions that turn (today's 5-person roster, OFF person, optional
// MT Detail addition, required personnel count) into the final duty
// breakdown: available / detail-for-duty / standby.

/**
 * @param {string[]} rosterNames  today's 5 roster names, in roster order
 * @param {string} offName        the person who is OFF today (removed from roster)
 * @param {string} mtDetail       optional extra person added in (e.g. attached crew)
 * @param {number} required       3, 4, or 5
 */
export function computeDuty(rosterNames, offName, mtDetail, required) {
  const roster = rosterNames.map((n) => n.trim().toUpperCase()).filter(Boolean);
  const off = (offName || '').trim().toUpperCase();
  const extra = (mtDetail || '').trim().toUpperCase();

  // Available = roster minus the OFF person, plus the MT Detail addition (if any)
  const available = roster.filter((n) => n !== off);
  if (extra && !available.includes(extra)) {
    available.push(extra);
  }

  const req = Math.min(Math.max(required, 0), available.length);
  const detail = available.slice(0, req);
  const standby = available.slice(req);

  return { available, detail, standby };
}

/** Suggest the next person who should go OFF, rotating through roster order. */
export function suggestNextOff(rosterNames, lastOff) {
  if (!rosterNames || rosterNames.length === 0) return '';
  const idx = rosterNames.findIndex((n) => n.toUpperCase() === (lastOff || '').toUpperCase());
  if (idx === -1) return rosterNames[0];
  return rosterNames[(idx + 1) % rosterNames.length];
}
