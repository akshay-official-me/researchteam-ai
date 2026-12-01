// Formula-safe CSV writer (cells starting with = + - @ are prefixed so spreadsheets never run them).
export function safeCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  let s = typeof v === "string" ? v : v instanceof Date ? v.toISOString() : String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export function toCSV(columns: string[], rows: unknown[][]): string {
  return [columns.map(safeCell).join(","), ...rows.map((r) => r.map(safeCell).join(","))].join("\n") + "\n";
}
