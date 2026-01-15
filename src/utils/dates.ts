export function toLocalDateISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysISO(dateISO: string, days: number): string {
  // dateISO is local date; construct local midnight
  const [y, m, d] = dateISO.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toLocalDateISO(dt);
}

export function isSameISO(a: string | null, b: string | null): boolean {
  return !!a && !!b && a === b;
}

export function todayISO(): string {
  return toLocalDateISO(new Date());
}

export function yesterdayISO(): string {
  const t = new Date();
  t.setDate(t.getDate() - 1);
  return toLocalDateISO(t);
}
