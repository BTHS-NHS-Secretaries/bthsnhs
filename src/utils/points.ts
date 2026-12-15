// Turns a row from a points table into a total + list of events. Built to
// never fail on odd cell values: anything that isn't a number counts as 0
// and is shown as typed (e.g. "excused").

export interface EventPoints {
  name: string;
  points: number;
  // The cell's text when it isn't a number ("excused", "N/A"), else null
  note: string | null;
}

export interface PointsSummary {
  total: number;
  events: EventPoints[];
}

// Columns about the member, not events. Compared ignoring case. Add any
// other non-event headers your tabs use here.
const INFO_COLUMNS = new Set([
  'full name',
  'first name',
  'last name',
  'name',
  'committee',
  'email',
  'email address',
  'bths email',
  'grade',
  'graduating class',
  'class',
  'prefect',
  'osis',
  'notes',
  'comments',
  'id',
  'created_at',
]);

function isInfoColumn(column: string): boolean {
  const c = column.trim().toLowerCase();
  return INFO_COLUMNS.has(c) || c.includes('email');
}

export function parsePoints(raw: unknown): { points: number; note: string | null } {
  if (typeof raw === 'number') return { points: Number.isFinite(raw) ? raw : 0, note: null };
  const text = String(raw ?? '').trim();
  if (!text) return { points: 0, note: null };
  // Leading number: "3", "2.5", "-1", "4 pts"
  const match = text.replace(/,/g, '').match(/^[+-]?(\d+\.?\d*|\.\d+)/);
  if (match) return { points: Number(match[0]), note: null };
  return { points: 0, note: text };
}

// Rounds away float noise like 0.30000000000000004
const tidy = (n: number) => Math.round(n * 100) / 100;

export function summarizePoints(row: Record<string, unknown> | null): PointsSummary {
  if (!row) return { total: 0, events: [] };

  let sheetTotal: number | null = null;
  const events: EventPoints[] = [];

  for (const [column, value] of Object.entries(row)) {
    if (isInfoColumn(column)) continue;

    // "Total General Points", "Total Committee Points", "Total", ...
    // Use the sheet's own total if it's a number; otherwise add events up.
    if (column.trim().toLowerCase().startsWith('total')) {
      const parsed = parsePoints(value);
      if (sheetTotal === null && parsed.note === null && String(value ?? '').trim() !== '') {
        sheetTotal = parsed.points;
      }
      continue;
    }

    const parsed = parsePoints(value);
    events.push({ name: column, points: tidy(parsed.points), note: parsed.note });
  }

  const sum = events.reduce((acc, e) => acc + e.points, 0);
  return { total: tidy(sheetTotal ?? sum), events };
}

// Finds the row for an email in any column whose header contains "email",
// ignoring case and spaces, so odd header names in a tab still work.
export function findRowByEmail<T extends Record<string, unknown>>(rows: T[], email: string): T | null {
  const wanted = email.trim().toLowerCase();
  return (
    rows.find((row) =>
      Object.entries(row).some(
        ([column, value]) =>
          column.toLowerCase().includes('email') && String(value ?? '').trim().toLowerCase() === wanted
      )
    ) ?? null
  );
}
