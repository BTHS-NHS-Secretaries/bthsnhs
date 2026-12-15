import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { TABLES, committeeTableFor, normalizeForLookup, type PointsRow } from '@/utils/supabase/schema';
import { findRowByEmail, summarizePoints } from '@/utils/points';
import { SESSION_COOKIE, readSessionEmail } from '@/utils/session';

// Loads one points table and finds the member's row. Never throws: a missing
// table or odd data just means "no row", so one bad tab can't break the page.
async function loadMemberRow(table: string, email: string): Promise<PointsRow | null> {
  const { data, error } = await supabaseAdmin.from(table).select('*');
  if (error) {
    console.error(`Points query error (${table}):`, error);
    return null;
  }
  return findRowByEmail((data ?? []) as PointsRow[], email);
}

export async function GET(req: NextRequest) {
  try {
    // The email comes ONLY from the signed login cookie, never from the
    // request, so members can only see their own points.
    const email = readSessionEmail(req.cookies.get(SESSION_COOKIE)?.value);
    if (!email) {
      return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
    }

    const [generalRow, loginResult] = await Promise.all([
      loadMemberRow(TABLES.GENERAL, email),
      supabaseAdmin
        .from(TABLES.USERS)
        .select('"First Name", Committee')
        .ilike('Email', normalizeForLookup(email))
        .limit(1),
    ]);
    const login = (loginResult.data?.[0] ?? null) as { 'First Name': string | null; Committee: string | null } | null;

    const notices: string[] = [];
    if (!generalRow) {
      notices.push('No General Points record was found for your email. Ask an officer to check the points sheet.');
    }

    // Committee: from the login sheet first, then the General Points tab
    const committeeName = String(login?.Committee ?? generalRow?.Committee ?? '').trim();
    const committeeTable = committeeTableFor(committeeName);

    let committeePoints = null;
    if (!committeeName) {
      notices.push('No committee is listed for you yet.');
    } else if (!committeeTable) {
      notices.push(`There is no points table for the committee "${committeeName}".`);
    } else {
      const committeeRow = await loadMemberRow(committeeTable, email);
      if (committeeRow) {
        committeePoints = summarizePoints(committeeRow);
      } else {
        notices.push(`No ${committeeTable} points record was found for your email yet.`);
      }
    }

    return NextResponse.json({
      success: true,
      firstName: String(generalRow?.['First Name'] ?? login?.['First Name'] ?? '').trim(),
      committee: committeeTable ?? (committeeName || null),
      general: summarizePoints(generalRow),
      committeePoints,
      notices,
    });
  } catch (err) {
    console.error('Error fetching member points:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
