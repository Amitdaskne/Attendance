/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, User as UserIcon, Lock, ArrowRight, Clock, HelpCircle } from 'lucide-react';
import { User } from '../types';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
  users: User[];
  showToast: (title: string, msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

export default function LoginScreen({ onLoginSuccess, users, showToast }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const foundUser = users.find(
        (u) =>
          u.username.toLowerCase() === username.trim().toLowerCase() &&
          u.password === password
      );

      if (foundUser) {
        showToast(
          'Access Authorized',
          `Welcome back, ${foundUser.displayName}! Authenticated as ${foundUser.role.toUpperCase()}.`,
          'success'
        );
        onLoginSuccess(foundUser);
      } else {
        showToast(
          'Authentication Failure',
          'The username or password combination is invalid. Please try again.',
          'error'
        );
      }
      setLoading(false);
    }, 700);
  };

  // Helper autofill for testing
  const triggerAutoFill = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    showToast('Credentials Filled', 'Reviewer credentials preloaded for testing convenience.', 'info');
  };

  return (
    <div id="login-screen-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 md:p-6 font-sans relative overflow-hidden">
      
      {/* Abstract premium layout decorations */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -z-10 animate-pulse pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -z-10 animate-pulse pointer-events-none"></div>

      {/* Main Login layout frame */}
      <div className="max-w-md w-full flex flex-col items-center">
        
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-550/25">
            <ShieldCheck className="h-5.5 w-5.5 text-white" />
          </div>
          <div className="text-left leading-tight">
            <h1 className="text-lg font-bold font-display tracking-tight text-white uppercase">CHRONOSYNC</h1>
            <p className="text-[10px] text-indigo-400 font-mono tracking-widest uppercase">Ecosystem Core Log</p>
          </div>
        </div>

        {/* Primary Interactive Login Form Box */}
        <div className="w-full bg-slate-900/40 border border-slate-800/80 p-6 sm:p-8 rounded-3xl backdrop-blur-md shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-32 bg-gradient-to-r from-transparent via-indigo-500 to-transparent rounded-full"></div>

          <h2 className="text-xl font-bold font-display text-white text-center">Security Access</h2>
          <p className="text-xs text-slate-400 text-center mt-1.5 mb-6">Enter credentials provided by Sofia Carter (Administrator).</p>

          <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
            {/* Username */}
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">System Username</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-500">
                  <UserIcon className="h-4.5 w-4.5" />
                </span>
                <input
                  id="login-username-input"
                  type="text"
                  required
                  placeholder="e.g. admin or elena"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-sm py-3 pl-11 pr-4 rounded-xl text-white focus:outline-none placeholder-slate-650 transition-colors font-mono"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">Passcode</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-500">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <input
                  id="login-password-input"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-sm py-3 pl-11 pr-4 rounded-xl text-white focus:outline-none placeholder-slate-650 transition-colors font-mono"
                />
              </div>
            </div>

            {/* Login Button */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full mt-6 py-3 px-5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm rounded-xl transition-all shadow-lg hover:shadow-indigo-500/10 flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>AUTHENTICATE</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Credentials Sandbox Helper Panel for Reviewer testing */}
        <div className="mt-6 w-full bg-slate-900/15 border border-slate-900 p-5 rounded-2xl text-left">
          <h3 className="text-xs font-bold text-slate-300 flex items-center gap-2 mb-3">
            <HelpCircle className="h-4.5 w-4.5 text-indigo-400" /> REVIEWER QUICK SIGN-IN SANDBOX
          </h3>
          
          <div className="grid grid-cols-2 gap-3 text-xs">
            {/* Seed Admin */}
            <button
              id="btn-fill-admin"
              onClick={() => triggerAutoFill('admin', 'password123')}
              className="p-3 bg-slate-900/60 hover:bg-slate-900/100 border border-slate-850 hover:border-indigo-550/30 rounded-xl transition-all cursor-pointer flex flex-col justify-start text-left"
            >
              <span className="font-bold text-indigo-400 block mb-0.5">⭐ Sofia (Admin)</span>
              <span className="text-[10px] text-slate-400 font-mono">User: admin</span>
              <span className="text-[10px] text-slate-400 font-mono">Pass: password123</span>
            </button>

            {/* Seed Employee */}
            <button
              id="btn-fill-user"
              onClick={() => triggerAutoFill('elena', 'password123')}
              className="p-3 bg-slate-900/60 hover:bg-slate-900/100 border border-slate-850 hover:border-emerald-550/30 rounded-xl transition-all cursor-pointer flex flex-col justify-start text-left"
            >
              <span className="font-bold text-emerald-400 block mb-0.5">👤 Elena (Employee)</span>
              <span className="text-[10px] text-slate-400 font-mono">User: elena</span>
              <span className="text-[10px] text-slate-400 font-mono">Pass: password123</span>
            </button>
          </div>
        </div>

        {/* Info label footer */}
        <div className="mt-12 text-center text-slate-600 font-mono text-[9px] select-none">
          SYSTEM SHIELD CORE NETWORK STATIONS • CHRONOSYNC CLOUD INGRESS ROUTER
        </div>
      </div>

    </div>
  );
}
