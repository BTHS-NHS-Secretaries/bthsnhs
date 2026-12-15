import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { TABLES, normalizeForLookup } from '@/utils/supabase/schema';
import { SESSION_COOKIE, createSessionToken, sessionCookieOptions } from '@/utils/session';

const attempts = new Map<string, { count: number; lastAttempt: number }>();

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const now = Date.now();
    const record = attempts.get(ip) || { count: 0, lastAttempt: now };

    // Reset counter after 1 minute
    if (now - record.lastAttempt > 60000) {
      record.count = 0;
    }

    record.count += 1;
    record.lastAttempt = now;
    attempts.set(ip, record);

    if (record.count > 10) {
      return NextResponse.json(
        { error: 'Too many login attempts. Try again later.' },
        { status: 429 }
      );
    }

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password.trim()) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 400 }
      );
    }

    // Case-insensitive, trimmed email match (see normalizeForLookup).
    // Passwords are stored as plain text and compared directly.
    const { data: user, error } = await supabaseAdmin
      .from(TABLES.USERS)
      .select('Email, Password')
      .ilike('Email', normalizeForLookup(email))
      .maybeSingle();

    if (error) {
      console.error('Login query error:', error);
      return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }

    if (!user || String(user.Password).trim() !== password.trim()) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Logged in: the signed cookie is what proves it from now on
    const res = NextResponse.json({ success: true });
    res.cookies.set(SESSION_COOKIE, createSessionToken(user.Email), sessionCookieOptions);
    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}
