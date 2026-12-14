import { createBrowserClient } from '@supabase/ssr';

// Browser client — only used to start Google sign-in and to sign out.
// Member data is never queried from the browser; that goes through API routes.
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
