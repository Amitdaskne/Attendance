/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { LogOut, MapPin, Clock, Calendar, Check, ArrowRight, ClipboardList, ShieldAlert } from 'lucide-react';
import { User, AttendanceRecord } from '../types';

interface UserDashboardProps {
  currentUser: User;
  attendanceRecords: AttendanceRecord[];
  onTapIn: () => void;
  onTapOut: () => void;
  onLogout: () => void;
}

export default function UserDashboard({
  currentUser,
  attendanceRecords,
  onTapIn,
  onTapOut,
  onLogout,
}: UserDashboardProps) {
  const [time, setTime] = useState<string>('');
  const [date, setDate] = useState<string>('');

  // Update dynamic clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour12: true }));
      setDate(
        now.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Today's Date String: YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];

  // Find user's record for today
  const todayRecord = attendanceRecords.find(
    (r) => r.userId === currentUser.id && r.date === todayStr
  );

  // Status computation for UI helper
  const hasCheckedIn = !!todayRecord?.tapInTime;
  const hasCheckedOut = !!todayRecord?.tapOutTime;

  // Recent History for this user only
  const userHistory = attendanceRecords
    .filter((r) => r.userId === currentUser.id && r.date !== todayStr)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  return (
    <div id="user-dashboard-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col p-4 md:p-8 font-sans">
      {/* Top Premium Navbar */}
      <header id="dashboard-header" className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row justify-between items-center bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80 backdrop-blur-md mb-8 gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display tracking-tight text-white flex items-center gap-1.5">
              CHRONOSYNC <span className="text-xs bg-indigo-500/20 text-indigo-400 font-semibold px-2.5 py-0.5 rounded-full border border-indigo-500/30">PREMIUM</span>
            </h1>
            <p className="text-xs text-slate-400">High-fidelity corporate security checkin</p>
          </div>
        </div>

        {/* User Info & Out */}
        <div id="header-user-badge" className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-slate-800/40 p-1.5 pr-4 rounded-xl border border-slate-800">
            <img
              id="dashboard-avatar"
              src={currentUser.imageUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
              alt={currentUser.displayName}
              className="h-10 w-10 rounded-lg object-cover border border-slate-700 shadow-inner"
              referrerPolicy="no-referrer"
            />
            <div className="text-left">
              <div className="text-sm font-semibold text-slate-200 line-clamp-1">{currentUser.displayName}</div>
              <div className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">@{currentUser.username}</div>
            </div>
          </div>
          
          <button
            id="btn-logout"
            onClick={onLogout}
            className="p-3 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-500/30 rounded-xl transition-all duration-200 shadow-lg flex items-center gap-2"
            title="Secure Logout"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline text-xs font-medium">Exit Portal</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main id="dashboard-main" className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
        
        {/* Left Column: Timer & Verification Stamp */}
        <section id="terminal-section" className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-slate-900/30 rounded-3xl border border-slate-800/80 p-6 md:p-8 backdrop-blur-md shadow-2xl relative overflow-hidden flex flex-col justify-between flex-1 min-h-[460px]">
            {/* Top decorative gradient mesh */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
            <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>

            {/* Verification Terminal Title */}
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 pulsing-ring"></span>
                <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">TERMINAL SECURE-07</span>
              </div>
              <div className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                <MapPin className="h-3 w-3 text-indigo-400" /> HQ GUEST NETWORK
              </div>
            </div>

            {/* Luxury Interactive Clock */}
            <div className="text-center py-8">
              <div className="flex justify-center items-center gap-2 text-slate-500 mb-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span className="text-sm font-medium uppercase tracking-wide text-slate-400">{date || 'Loading...'}</span>
              </div>
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold font-mono tracking-tight text-white drop-shadow-[0_4px_12px_rgba(255,255,255,0.05)] select-none">
                {time || '00:00:00 AM'}
              </div>
              <p className="text-xs text-slate-500 mt-2">Time is synchronized with central atomic servers</p>
            </div>

            {/* Attendance Status Display Banner */}
            <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800/60 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-slate-400 text-xs uppercase tracking-wider block mb-1">CURRENT STATUS FOR TODAY</span>
                <div className="flex items-center gap-2">
                  {!hasCheckedIn && (
                    <span className="inline-flex items-center px-3 py-1 bg-amber-500/10 text-amber-400 rounded-full text-xs font-semibold border border-amber-500/20">
                      🟡 Pending Check-in
                    </span>
                  )}
                  {hasCheckedIn && !hasCheckedOut && (
                    <span className="inline-flex items-center px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-semibold border border-emerald-500/20">
                      🟢 Currently In Office
                    </span>
                  )}
                  {hasCheckedIn && hasCheckedOut && (
                    <span className="inline-flex items-center px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-semibold border border-blue-500/20">
                      🔵 Checked Out Successfully
                    </span>
                  )}
                </div>
              </div>

              {/* Show check-in and check-out logs */}
              <div className="flex gap-4 border-l-0 md:border-l border-slate-800 pl-0 md:pl-6 w-full md:w-auto justify-around">
                <div className="text-left">
                  <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono">In Stamp</span>
                  <span className="text-sm font-semibold font-mono text-emerald-400">
                    {todayRecord?.tapInTime ? `${todayRecord.tapInTime}` : '—'}
                  </span>
                </div>
                <div className="text-left">
                  <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-mono">Out Stamp</span>
                  <span className="text-sm font-semibold font-mono text-rose-400">
                    {todayRecord?.tapOutTime ? `${todayRecord.tapOutTime}` : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Tap Controls Engine */}
            <div id="tap-control-station" className="mt-6 flex flex-col sm:flex-row gap-4">
              
              {/* Tap In Button (Active only when they have not checked in at all) */}
              <button
                id="btn-tap-in"
                onClick={onTapIn}
                disabled={hasCheckedIn}
                className={`flex-1 py-4.5 px-6 rounded-2xl font-display font-bold tracking-wide transition-all duration-300 flex items-center justify-center gap-3 shadow-xl ${
                  !hasCheckedIn
                    ? 'bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white cursor-pointer hover:shadow-emerald-500/10 hover:scale-[1.01] active:scale-[0.99]'
                    : 'bg-emerald-950/20 text-emerald-600 border border-emerald-900/40 cursor-not-allowed opacity-50'
                }`}
              >
                {hasCheckedIn ? (
                  <>
                    <Check className="h-5 w-5" />
                    Tapped In Successfully
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 rounded-full bg-white animate-ping"></span>
                    TAP IN
                  </>
                )}
              </button>

              {/* Tap Out Button (Active only when checked-in but not checked out) */}
              <button
                id="btn-tap-out"
                onClick={onTapOut}
                disabled={!hasCheckedIn || hasCheckedOut}
                className={`flex-1 py-4.5 px-6 rounded-2xl font-display font-semibold tracking-wide transition-all duration-300 flex items-center justify-center gap-3 shadow-xl ${
                  hasCheckedIn && !hasCheckedOut
                    ? 'bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white cursor-pointer hover:shadow-rose-500/10 hover:scale-[1.01] active:scale-[0.99] pulsing-ring'
                    : 'bg-rose-950/10 text-rose-600/60 border border-rose-950/30 cursor-not-allowed'
                }`}
              >
                {hasCheckedOut ? (
                  <>
                    <Check className="h-5 w-5" />
                    Tapped Out Successfully
                  </>
                ) : (
                  <>
                    TAP OUT
                  </>
                )}
              </button>
            </div>

            {/* Locked Limits Warning Notification Panel */}
            {(hasCheckedIn && hasCheckedOut) && (
              <div className="mt-4 bg-indigo-500/10 border border-indigo-500/20 p-3.5 rounded-xl flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                <p className="text-xs text-indigo-300 leading-relaxed text-left">
                  <strong>Corporate Security Policy:</strong> One Tap-In and one Tap-Out transaction is authorized per calendar day. Your record lock is fully applied for today.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: User Profile Details & Past Verified Stamps */}
        <section id="system-details-section" className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Quick Profile Overview */}
          <div className="bg-gradient-to-b from-slate-900/60 to-slate-900/20 rounded-3xl border border-slate-800 p-6 backdrop-blur-md shadow-xl text-left">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest font-mono mb-4 flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-indigo-400" /> SYSTEM FILE CARD
            </h3>
            
            <div className="flex items-center gap-5">
              <img
                src={currentUser.imageUrl}
                alt={currentUser.displayName}
                className="h-20 w-20 rounded-2xl object-cover border-2 border-indigo-500/40 shadow-xl"
                referrerPolicy="no-referrer"
              />
              <div>
                <div className="text-indigo-400 font-mono text-xs font-semibold tracking-wide uppercase">Employee Profile</div>
                <h2 className="text-lg font-bold text-white leading-tight mt-0.5">{currentUser.displayName}</h2>
                <div className="text-xs text-slate-400 mt-1">Employee ID: <span className="font-mono text-indigo-300">USR-{currentUser.id.substring(2)}</span></div>
                <div className="text-xs text-slate-500 mt-1">Active Since: {new Date(currentUser.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
          </div>

          {/* Past Attendance Register */}
          <div className="bg-slate-900/30 rounded-3xl border border-slate-800 p-6 backdrop-blur-md shadow-xl text-left flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest font-mono mb-4 flex items-center gap-2 justify-between">
                <span>VERIFIED RECENT HISTORY</span>
                <span className="text-[10px] bg-slate-800 px-2 py-0.5 text-slate-400 rounded-md font-mono font-normal">LOCK SECURE</span>
              </h3>

              <div className="space-y-3">
                {userHistory.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <Clock className="mx-auto h-8 w-8 text-slate-600 mb-2" />
                    <p className="text-xs">No prior transaction history registered on this station.</p>
                  </div>
                ) : (
                  userHistory.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-xl flex justify-between items-center text-xs"
                    >
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-300">{item.date}</span>
                        <div className="flex items-center gap-2 mt-1 font-mono text-[10px]">
                          <span className="text-emerald-400">🟢 {item.tapInTime || '—'}</span>
                          <span className="text-slate-600 font-sans">|</span>
                          <span className="text-rose-400">🔴 {item.tapOutTime || '—'}</span>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <span className="inline-block px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                          {item.workedDuration || 'Active'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/60 mt-4 text-[11px] text-slate-500">
              For errors in records, please connect with Sophia Carter (Admin) immediately.
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
