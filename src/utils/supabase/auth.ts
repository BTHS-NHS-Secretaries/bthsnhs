import { createSupabaseServerClient } from './server';
import { isAllowedEmail } from './emailDomain';

// Returns the signed-in member's email, or null if there is no valid session
// or the account isn't a school account. `getUser()` verifies the session with
// Supabase rather than trusting the cookie, so the email can't be forged.
export async function getSignedInEmail(): Promise<string | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return isAllowedEmail(user?.email) ? user.email : null;
}
