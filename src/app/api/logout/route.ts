import { NextResponse } from 'next/server';
import { SESSION_COOKIE, sessionCookieOptions } from '@/utils/session';

// The login cookie is httpOnly, so the browser can't delete it itself.
export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions, maxAge: 0 });
  return res;
}
