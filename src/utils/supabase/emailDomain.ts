// Shared by client and server code, so it must not import anything server-only.
export const ALLOWED_EMAIL_DOMAIN = 'bths.edu';

export function isAllowedEmail(email: string | undefined | null): email is string {
  return !!email && email.trim().toLowerCase().endsWith(`@${ALLOWED_EMAIL_DOMAIN}`);
}
