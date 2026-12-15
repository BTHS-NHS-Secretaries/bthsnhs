// Supabase table names. Points tables mirror the points spreadsheet tabs
// one-to-one (synced hourly by a Google Apps Script kept outside this repo).
// Keep these lists in step with the tab names.
export const TABLES = {
  USERS: 'users',
  GENERAL: 'General Points',
} as const;

export const COMMITTEE_TABLES = [
  'Alumni Services',
  'Club Team Council',
  'College Services',
  'Community Services',
  'Fundraising',
  'Induction',
  'Mentoring',
  'Outreach',
  'Parent Services',
  'School Environment Services',
  'Tours',
  'Tutoring',
] as const;

// Turns a member's "Committee" value into its points table, ignoring case
// and extra spaces. Returns null if no table has that name.
export function committeeTableFor(committee: unknown): string | null {
  const wanted = String(committee ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (!wanted) return null;
  return COMMITTEE_TABLES.find((t) => t.toLowerCase() === wanted) ?? null;
}

// Login table. Columns mirror the login Google
// Sheet so its CSV imports directly. `Email` is the key and must match the
// email in the points tables. `Password` is plain text.
export interface UserRow {
  'Full Name': string | null;
  'First Name': string | null;
  'Last Name': string | null;
  Committee: string | null;
  Email: string;
  Grade: string | null;
  Password: string;
}

// Points tables: every column is text, one column per event, plus member
// info columns. Columns vary by tab and over time.
export type PointsRow = Record<string, string | null>;

// `.eq()` is exact and case-sensitive, which breaks against sheet-imported
// data with inconsistent casing/whitespace. Use with `.ilike()` instead —
// this trims input and escapes `%`/`_` (ILIKE wildcards, and `_` can
// legitimately appear in an email address).
export function normalizeForLookup(value: string): string {
  return value.trim().replace(/[%_]/g, (match) => `\\${match}`);
}
