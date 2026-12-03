/**
 * Clinic Date & Time helpers locked to Asia/Kolkata (IST)
 * Prevents UTC off-by-one bugs between 12:00 AM and 5:29 AM IST.
 */

export function getISTNow() {
  try {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });

    const parts = {};
    for (const part of fmt.formatToParts(new Date())) {
      if (part.type !== 'literal') {
        parts[part.type] = part.value;
      }
    }

    const dateISO = `${parts.year}-${parts.month}-${parts.day}`;
    const minutes = Number(parts.hour) * 60 + Number(parts.minute);
    return { dateISO, minutes };
  } catch {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return {
      dateISO: `${yyyy}-${mm}-${dd}`,
      minutes: now.getHours() * 60 + now.getMinutes(),
    };
  }
}

export function addDaysISO(dateISO, days = 0) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateISO || ''))) return '';
  const base = new Date(`${dateISO}T12:00:00Z`);
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

export function getISTDateISO(offsetDays = 0) {
  const { dateISO } = getISTNow();
  return offsetDays === 0 ? dateISO : addDaysISO(dateISO, offsetDays);
}

export function weekdayOfISO(dateISO) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateISO || ''))) return -1;
  return new Date(`${dateISO}T12:00:00Z`).getUTCDay();
}
