'use client';

import React from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { User, LogOut, ArrowLeft, ShieldCheck, Mail, Phone, Calendar } from 'lucide-react';

export default function CandidateDashboardPage() {
  const { currentUser, logout } = useAuth();

  return (
    <ProtectedRoute allowedRoles={['candidate', 'recruiter', 'hiring_manager', 'interviewer', 'admin']}>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        
        {/* Header */}
        <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" /> Home
            </Link>
            <h1 className="font-extrabold text-base text-white tracking-tight flex items-center gap-2">
              Candidate Portal
              <span className="text-[10px] font-mono uppercase bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded border border-brand-500/30">
                ROLE: {currentUser?.role}
              </span>
            </h1>
          </div>

          <button
            onClick={() => logout()}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-300 text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 max-w-4xl mx-auto w-full p-6 space-y-8">
          
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-accent-cyan flex items-center justify-center text-white text-2xl font-bold">
                {currentUser?.firstName?.[0]}
                {currentUser?.lastName?.[0]}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Welcome, {currentUser?.firstName} {currentUser?.lastName}
                </h2>
                <p className="text-xs font-semibold text-brand-400 flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Authenticated Candidate Account
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-brand-400" /> Email
                </span>
                <p className="text-xs font-mono font-semibold text-white truncate">{currentUser?.email}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-accent-cyan" /> Phone
                </span>
                <p className="text-xs font-mono font-semibold text-white">{currentUser?.phone || 'Not configured'}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-accent-emerald" /> Joined
                </span>
                <p className="text-xs font-mono font-semibold text-white">
                  {currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString() : 'Active'}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-brand-950/40 border border-brand-900/60 text-xs text-slate-300 space-y-1">
              <span className="font-bold text-brand-300">Phase 2 Role Verification Architecture</span>
              <p>
                You are securely logged into the Candidate portal. Next phase will introduce interactive resume ingestion and application status tracking.
              </p>
            </div>

          </div>

        </main>
      </div>
    </ProtectedRoute>
  );
}
