/** Today's date as "YYYY-MM-DD", in the local timezone. */
export function todayDateString(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** e.g. "Monday, August 10" - for labeling today's checklists. */
export function formatFullDate(referenceDate: Date = new Date()): string {
  return referenceDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}
