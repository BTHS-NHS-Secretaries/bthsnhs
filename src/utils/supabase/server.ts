import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// Per-request client that reads/writes the user's auth session from cookies.
// Uses the publishable key, so it acts as the signed-in user, not as admin.
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // Throws when called from a server component (read-only cookies);
          // route handlers can write, which is where token refreshes land.
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    }
  );
}
