export function formatDurationMinutes(duration: number): string {
  if (duration > 0 && duration < 1) return "<1 min";

  const wholeMinutes = Math.floor(duration);
  const days = Math.floor(wholeMinutes / 1440);
  const hours = Math.floor((wholeMinutes % 1440) / 60);
  const minutes = wholeMinutes % 60;

  const parts: string[] = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(parts.length ? `${minutes}min` : `${minutes} min`);

  return parts.join(" ") || "0 min";
}
