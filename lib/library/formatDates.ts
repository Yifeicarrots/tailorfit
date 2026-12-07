const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

export function formatDateRange(item: {
  startDate: string;
  endDate: string | null;
}): string {
  const end = item.endDate === null ? "Present" : formatMonth(item.endDate);
  return `${formatMonth(item.startDate)} – ${end}`;
}
