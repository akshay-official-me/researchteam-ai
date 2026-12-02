/** Average runs per weekday and per weekend day over the range, from the real timestamps (UTC days, like the chart). */
export function weekSplit(times: number[], range: number, now: number): string {
  const days = [0, 0], runs = [0, 0];
  const weekend = (t: number) => ([0, 6].includes(new Date(t).getUTCDay()) ? 1 : 0);
  const key = (t: number) => new Date(t).toISOString().slice(0, 10);
  const shown = new Set<string>();
  for (let i = 0; i < range; i++) { const t = now - i * 864e5; shown.add(key(t)); days[weekend(t)]++; }
  for (const t of times) if (shown.has(key(t))) runs[weekend(t)]++;
  const avg = (i: number) => (days[i] ? (runs[i] / days[i]).toFixed(1) : "0.0");
  return `Weekdays average ${avg(0)} runs a day, weekend days ${avg(1)}.`;
}
