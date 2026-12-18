export function getTodayDateStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthStr() {
  return getTodayDateStr().slice(0, 7);
}

export function getWeekdayShort(date = new Date()) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[date.getDay()];
}

export function parseScheduleDays(raw) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return String(raw || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

export function computeFeeStatus(monthlyFee, totalPaid) {
  const fee = Number(monthlyFee) || 0;
  const paid = Number(totalPaid) || 0;
  if (fee <= 0 || paid >= fee) return 'Paid';
  if (paid > 0) return 'Partial';
  return 'Overdue';
}

export function normalizeBatchRow(row) {
  if (!row) return null;
  return {
    ...row,
    schedule_days: parseScheduleDays(row.schedule_days),
    is_active: Boolean(row.is_active),
  };
}
