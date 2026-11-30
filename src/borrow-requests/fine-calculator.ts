export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (ratePerDay < 0) {
    throw new Error('Fine rate cannot be negative');
  }

  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  due.setHours(0, 0, 0, 0);
  returned.setHours(0, 0, 0, 0);

  const difference = returned.getTime() - due.getTime();

  if (difference <= 0) {
    return 0;
  }

  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  const lateDays = Math.ceil(difference / millisecondsPerDay);

  return lateDays * ratePerDay;
}