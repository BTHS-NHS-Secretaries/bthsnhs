'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { PointsSummary, EventPoints } from '@/utils/points';

interface MemberPoints {
  firstName: string;
  committee: string | null;
  general: PointsSummary;
  committeePoints: PointsSummary | null;
  notices: string[];
}

export default function MemberPointsDashboard() {
  const router = useRouter();
  const [member, setMember] = useState<MemberPoints | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMemberData = async () => {
      try {
        // Sends the login cookie automatically; the server reads the email from it
        const res = await fetch('/api/member/points', { cache: 'no-store' });

        if (res.status === 401) {
          router.push('/login');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to fetch member points');
        }

        setMember(await res.json());
      } catch (err) {
        console.error('Error loading member data:', err);
        setError('Failed to load member data');
      } finally {
        setLoading(false);
      }
    };

    loadMemberData();
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
    } finally {
      router.push('/login');
    }
  };

  if (loading) {
    return (
      <div className="relative bg-darkBlue-900 text-white min-h-screen overflow-hidden">
        <div className="absolute top-[-8%] right-[-8%] w-[32rem] h-[32rem] rounded-full bg-gold/[0.07] blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-8%] w-[32rem] h-[32rem] rounded-full bg-blue-500/[0.07] blur-[120px] pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 pt-32 pb-16">
          <div className="text-center">
            <div className="inline-block w-10 h-10 border-2 border-gold border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-xl text-gray-400">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="relative bg-darkBlue-900 text-white min-h-screen overflow-hidden">
        <div className="absolute top-[-8%] right-[-8%] w-[32rem] h-[32rem] rounded-full bg-gold/[0.07] blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-8%] w-[32rem] h-[32rem] rounded-full bg-blue-500/[0.07] blur-[120px] pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 pt-32 pb-16">
          <div className="text-center">
            <p className="text-xl text-red-400">{error || 'Failed to load user data'}</p>
            <button
              onClick={() => router.push('/login')}
              className="mt-4 px-6 py-3 bg-gold text-darkBlue-900 rounded-lg font-semibold hover:bg-yellow-400 transition-colors duration-200"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderEventsTable = (events: EventPoints[], emptyLabel: string, accentText: string) => {
    if (events.length === 0) {
      return (
        <div className="rounded-xl border border-dashed border-gold/25 py-10 text-center">
          <p className="text-gray-500">{emptyLabel}</p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto rounded-xl border border-gold/40 shadow-lg">
        <table className="w-full">
          <thead>
            <tr className="bg-gold/10 border-b border-gold/40">
              <th className="px-6 py-4 text-left font-semibold text-sm uppercase tracking-wider text-gray-300">
                Event Name
              </th>
              <th className="px-6 py-4 text-right font-semibold text-sm uppercase tracking-wider text-gray-300">
                Points
              </th>
            </tr>
          </thead>
          <tbody>
            {events.map((event, idx) => (
              <tr
                key={event.name}
                className={`border-b border-gold/10 last:border-b-0 hover:bg-gold/5 transition-colors duration-150 ${
                  idx % 2 === 1 ? 'bg-white/[0.02]' : ''
                }`}
              >
                <td className="px-6 py-4 text-gray-200">{event.name}</td>
                {event.note ? (
                  <td className="px-6 py-4 text-right text-gray-400 italic">{event.note}</td>
                ) : (
                  <td className={`px-6 py-4 text-right font-bold ${accentText}`}>{event.points}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="relative bg-darkBlue-900 text-white min-h-screen overflow-hidden">
      <div className="absolute top-[-8%] right-[-8%] w-[32rem] h-[32rem] rounded-full bg-gold/[0.07] blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[-10%] w-[32rem] h-[32rem] rounded-full bg-blue-500/[0.06] blur-[120px] pointer-events-none" />
      <div className="absolute top-[45%] right-[-10%] w-[26rem] h-[26rem] rounded-full bg-teal-500/[0.05] blur-[120px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 pt-32 pb-16">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-12 opacity-0 animate-fadeInUp">
          <div className="flex-1">
            <h1 className="text-6xl font-bold mb-4">
              Welcome{member.firstName ? ', ' : ''}
              <span className="text-gold">{member.firstName}</span>
            </h1>
            <p className="text-lg text-gray-300 mx-0">
              <strong>Note:</strong> Events may be added before points are inputted. Please allow a week for your
              points to update. If you have any questions or concerns about points for specific events, please reach out to your committee chairpeople or NHS quartet. Thank you!
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-3 bg-red-600/15 hover:bg-red-600 border border-red-500/50 hover:border-red-600 text-red-300 hover:text-white rounded-lg font-semibold transition-all duration-200 whitespace-nowrap"
          >
            Logout
          </button>
        </div>

        {member.notices.length > 0 && (
          <div className="bg-gold/10 border border-gold/30 rounded-lg p-4 mb-8 space-y-1">
            {member.notices.map((notice) => (
              <p key={notice} className="text-sm text-gray-300 mx-0 mb-0">{notice}</p>
            ))}
          </div>
        )}

        <div
          className="relative bg-gradient-to-br from-darkBlue-800/90 to-darkBlue-950/90 backdrop-blur-sm rounded-2xl border border-gold/30 p-8 mb-12 shadow-2xl opacity-0 animate-fadeInUp"
          style={{ animationDelay: '100ms' }}
        >
          <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-gold/40 rounded-tr-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-gold/40 rounded-bl-2xl pointer-events-none" />

          {member.committee && (
            <div className="text-center mb-8">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 border border-gold/30 text-sm">
                <span className="text-gray-400">Committee</span>
                <span className="text-gold font-semibold">{member.committee}</span>
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-darkBlue-900/60 rounded-xl p-6 border border-gold/25 hover:border-gold/40 transition-colors duration-300">
              <p className="text-sm uppercase tracking-wider text-gray-400 mb-2">Total General Points</p>
              <p className="text-5xl font-bold text-gold">{member.general.total}</p>
            </div>
            <div className="bg-darkBlue-900/60 rounded-xl p-6 border border-blue-400/25 hover:border-blue-400/40 transition-colors duration-300">
              <p className="text-sm uppercase tracking-wider text-gray-400 mb-2">Total Committee Points</p>
              <p className="text-5xl font-bold text-blue-400">{member.committeePoints?.total ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="mb-12 opacity-0 animate-fadeInUp" style={{ animationDelay: '200ms' }}>
          <h2 className="text-4xl font-bold mb-6 text-center text-gold">General Events</h2>
          {renderEventsTable(member.general.events, 'No general events found', 'text-gold')}
        </div>

        <div className="mb-12 opacity-0 animate-fadeInUp" style={{ animationDelay: '300ms' }}>
          <h2 className="text-4xl font-bold mb-6 text-center text-blue-400">Committee Events</h2>
          {renderEventsTable(member.committeePoints?.events ?? [], 'No committee events found', 'text-blue-400')}
        </div>

        <div className="text-center">
          <Link href="/" className="text-gold hover:text-yellow-400 transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
