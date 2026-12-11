/**
 * Safe localStorage read with JSON parsing and fallback.
 */
export function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Safe localStorage write.
 */
export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

/**
 * Build a standard UPI payment URI for QR codes.
 */
export function buildUpiUri({ upiId, name, amount, note }) {
  const cleanId = (upiId || 'demo.user@sahajupi').trim();
  const cleanName = (name || 'Demo User').trim();
  const parts = [
    `pa=${encodeURIComponent(cleanId).replace(/%40/g, '@')}`,
    `pn=${encodeURIComponent(cleanName)}`,
    'cu=INR'
  ];
  if (amount && Number(amount) > 0) {
    parts.push(`am=${encodeURIComponent(String(Number(amount)))}`);
  }
  if (note && note.trim()) {
    parts.push(`tn=${encodeURIComponent(note.trim())}`);
  }
  return `upi://pay?${parts.join('&')}`;
}

/**
 * Parse a scanned or pasted UPI QR string or plain UPI ID.
 * Returns { upiId, name, amount, note } or null if invalid.
 */
export function parseUpiQr(rawText) {
  if (!rawText || typeof rawText !== 'string') return null;
  const text = rawText.trim();
  if (!text) return null;

  // Standard UPI URI: upi://pay?pa=...&pn=...&am=...&tn=...
  if (text.toLowerCase().startsWith('upi://pay')) {
    try {
      const queryIndex = text.indexOf('?');
      if (queryIndex === -1) return null;
      const params = new URLSearchParams(text.slice(queryIndex + 1));
      const pa = (params.get('pa') || '').trim();
      if (!pa || !pa.includes('@')) return null;
      const pn = (params.get('pn') || '').trim();
      const amRaw = params.get('am');
      const am = amRaw && Number(amRaw) > 0 ? String(Number(amRaw)) : '';
      const tn = (params.get('tn') || '').trim();
      return {
        upiId: pa,
        name: pn || pa.split('@')[0],
        amount: am,
        note: tn
      };
    } catch {
      return null;
    }
  }

  // Plain UPI ID like name@bank or ramesh@demo
  if (/^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/.test(text)) {
    return {
      upiId: text,
      name: text.split('@')[0],
      amount: '',
      note: ''
    };
  }

  return null;
}

/**
 * Copy text to clipboard with fallback for older/non-HTTPS browsers.
 */
export async function copyTextSafe(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy copy
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Play a gentle two-tone chime using Web Audio API when payment succeeds.
 */
export function playSuccessChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.3);
    });
  } catch {
    // Ignore audio errors
  }
}

/**
 * Format current timestamp for transaction display.
 */
export function formatNowDate() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `Today, ${timeStr}`;
}

/**
 * Generate initials from a display name.
 */
export function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
