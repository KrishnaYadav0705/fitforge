// Format a Date as YYYY-MM-DD in local time
export function formatDateStr(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayStr() {
  return formatDateStr(new Date());
}

// Convert JS getDay() (Sun=0..Sat=6) to plan dayNumber (Mon=1..Sun=7)
export function getTodayDayNumber() {
  const d = new Date().getDay();
  return d === 0 ? 7 : d;
}

// Get array of YYYY-MM-DD strings for the current week (Mon..Sun)
export function getCurrentWeekDates() {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun..6=Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() + diffToMonday);

  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return labels.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    return {
      dayNumber: idx + 1,
      dayLabel: label,
      date: formatDateStr(d),
    };
  });
}

// Shift a YYYY-MM-DD string by delta days
export function shiftDateStr(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateStr(dt);
}
