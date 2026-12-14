'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '@/utils/supabase/client';
import { ALLOWED_EMAIL_DOMAIN } from '@/utils/supabase/emailDomain';

const CALLBACK_ERRORS: Record<string, string> = {
  domain: 'Please sign in with your @bths.edu school account.',
  auth: 'Sign-in failed. Please try again.',
};

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // /auth/callback sends people back here with ?error=... when sign-in fails
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('error');
    if (code) setError(CALLBACK_ERRORS[code] ?? CALLBACK_ERRORS.auth);
  }, []);

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);

    const { error } = await createSupabaseBrowserClient().auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          // Only a hint to Google's account picker — the real domain check
          // happens server-side in /auth/callback and the API routes.
          hd: ALLOWED_EMAIL_DOMAIN,
          prompt: 'select_account',
        },
      },
    });

    // On success the browser is already navigating to Google
    if (error) {
      console.error('Google sign-in error:', error);
      setError(CALLBACK_ERRORS.auth);
      setLoading(false);
    }
  };

  return (
    <div className="relative bg-darkBlue-900 text-white min-h-screen flex flex-col overflow-hidden">
      <div className="absolute top-[-8%] right-[-8%] w-[32rem] h-[32rem] rounded-full bg-gold/[0.07] blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-8%] w-[32rem] h-[32rem] rounded-full bg-blue-500/[0.07] blur-[120px] pointer-events-none" />

      <div className="relative flex-1 flex items-center justify-center px-4 py-28">
        <div className="w-full max-w-md opacity-0 animate-fadeInUp">
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-darkBlue-800 border border-gold/40 flex items-center justify-center overflow-hidden shadow-lg">
              <img
                src="/data/images/logo.png"
                alt="BTHS NHS Logo"
                className="w-full h-full object-contain p-2.5"
              />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Member Login</h1>
            <p className="text-gray-400">
              Sign in with your @bths.edu Google account to view your member points.
            </p>
          </div>

          <div className="relative bg-gradient-to-br from-darkBlue-800/90 to-darkBlue-950/90 backdrop-blur-sm rounded-2xl border border-gold/30 p-8 shadow-2xl mb-6">
            <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-gold/40 rounded-tr-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-gold/40 rounded-bl-2xl pointer-events-none" />

            {error && (
              <div className="bg-red-500/15 border border-red-500/40 rounded-lg p-4 mb-6">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-gradient-to-r from-gold to-yellow-500 hover:from-yellow-400 hover:to-yellow-600 hover:shadow-[0_0_25px_rgba(218,165,32,0.4)] text-darkBlue-900 font-bold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none transform hover:scale-[1.02] active:scale-95"
            >
              {loading ? 'Redirecting to Google...' : 'Sign in with Google'}
            </button>
          </div>

          <div className="bg-darkBlue-800/40 backdrop-blur-sm rounded-lg p-4 border border-gold/20">
            <p className="text-sm text-gray-300 text-center">
              <strong>Need help?</strong> Contact us at{' '}
              <Link href="/contact" className="text-gold hover:text-yellow-400 transition-colors">
                contact page
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
