'use client';

import React from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { Briefcase, LogOut, ArrowLeft } from 'lucide-react';

export default function HiringManagerDashboardPage() {
  const { currentUser, logout } = useAuth();

  return (
    <ProtectedRoute allowedRoles={['hiring_manager', 'admin']}>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-xs font-semibold">
              <ArrowLeft className="w-4 h-4" /> Home
            </Link>
            <h1 className="font-extrabold text-base text-white tracking-tight flex items-center gap-2">
              Hiring Manager Workspace
              <span className="text-[10px] font-mono uppercase bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded border border-brand-500/30">
                ROLE: {currentUser?.role}
              </span>
            </h1>
          </div>
          <button onClick={() => logout()} className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-300 text-xs font-semibold flex items-center gap-1.5">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </header>

        <main className="flex-1 max-w-4xl mx-auto w-full p-6">
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-brand-400 font-bold">
              <Briefcase className="w-6 h-6 text-accent-cyan" />
              <h2 className="text-2xl font-bold text-white">Hiring Manager Portal</h2>
            </div>
            <p className="text-sm text-slate-300">
              Welcome back, <span className="font-bold text-white">{currentUser?.firstName}</span>. Protected hiring manager requisition area.
            </p>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
