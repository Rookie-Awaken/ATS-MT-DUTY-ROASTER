// whatsapp.js
// Builds the professional plain-text duty message and shares it via the
// device's native share sheet (which surfaces WhatsApp directly on
// Android/iOS) with a clipboard-copy fallback for desktop browsers.

/**
 * @param {object} duty
 * @param {string} duty.unitName
 * @param {string} duty.section
 * @param {string} duty.shift
 * @param {string} duty.dateDisplay   e.g. '16 JUL 2026'
 * @param {string} duty.off
 * @param {string} duty.mtDetail
 * @param {string[]} duty.available
 * @param {number} duty.required
 * @param {string[]} duty.detail
 * @param {string[]} duty.standby
 */
export function buildDutyMessage(duty) {
  const lines = [];
  lines.push(`🚨 ${duty.unitName}`);
  lines.push(`${duty.section}`);
  lines.push('');
  lines.push(`📅 DATE : ${duty.dateDisplay}`);
  lines.push(`🕐 ${duty.shift}`);
  lines.push('');

  if (duty.off) lines.push(`OFF : ${duty.off}`);
  if (duty.mtDetail) lines.push(`MT DETAIL : ${duty.mtDetail}`);
  if (duty.off || duty.mtDetail) lines.push('');

  lines.push('AVAILABLE');
  duty.available.forEach((n, i) => lines.push(`${i + 1}. ${n}`));
  lines.push('');

  lines.push(`REQUIRED PERSONNEL : ${duty.required}`);
  lines.push('');

  lines.push('DETAIL FOR DUTY');
  duty.detail.forEach((n) => lines.push(`✓ ${n}`));

  if (duty.standby.length > 0) {
    lines.push('');
    lines.push('STANDBY');
    duty.standby.forEach((n) => lines.push(`• ${n}`));
  } else {
    lines.push('');
    lines.push('No standby.');
  }

  lines.push('');
  lines.push('Prepared By');
  lines.push('Shift IC');

  return lines.join('\n');
}

/**
 * Share text using the Web Share API (opens the native share sheet on
 * Android, which lists WhatsApp as an option) or fall back to a direct
 * WhatsApp intent URL, or finally to clipboard copy.
 */
export async function shareText(text, title = 'MT Duty Roster') {
  if (navigator.share) {
    try {
      await navigator.share({ title, text });
      return { method: 'share-sheet' };
    } catch (err) {
      // User cancelled the share sheet - not an error worth surfacing
      if (err && err.name === 'AbortError') return { method: 'cancelled' };
    }
  }

  // Fallback: WhatsApp's own web/deep link intent
  const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
  const opened = window.open(waUrl, '_blank');
  if (opened) return { method: 'whatsapp-link' };

  // Last resort: clipboard
  await copyText(text);
  return { method: 'clipboard' };
}

export async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  // Fallback for very old / restricted webviews
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  return true;
}
