'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { apiClient, ApplicationItem, JobItem } from '@/lib/api-client';
import { Briefcase, MapPin, Calendar, Clock, LogOut, ArrowLeft, Loader2, AlertCircle, XCircle, RefreshCw, CheckCircle2 } from 'lucide-react';

const STEPPER_STAGES = [
  { id: 'applied', label: 'Applied' },
  { id: 'screening', label: 'Screening' },
  { id: 'shortlisted', label: 'Shortlisted' },
  { id: 'interview', label: 'Interview' },
  { id: 'assessment', label: 'Assessment' },
  { id: 'offer', label: 'Offer' },
  { id: 'hired', label: 'Hired' },
];

export default function CandidateApplicationsPage() {
  const { logout } = useAuth();
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiClient.getMyApplications();
      setApplications(res.applications);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to fetch application records');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleWithdraw = async (appId: string) => {
    if (!confirm('Are you sure you want to withdraw your application for this position?')) return;
    setWithdrawingId(appId);
    try {
      const res = await apiClient.withdrawApplication(appId);
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? res.application : a))
      );
    } catch (err: unknown) {
      alert((err as Error).message || 'Failed to withdraw application');
    } finally {
      setWithdrawingId(null);
    }
  };

  const getStageIndex = (status: string) => {
    return STEPPER_STAGES.findIndex((s) => s.id === status);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'applied':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'screening':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'shortlisted':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
      case 'interview':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'assessment':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'offer':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'hired':
        return 'bg-emerald-600 text-white font-bold';
      case 'rejected':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'withdrawn':
        return 'bg-slate-800 text-slate-400 border-slate-700';
      default:
        return 'bg-slate-800 text-slate-300';
    }
  };

  return (
    <ProtectedRoute allowedRoles={['candidate', 'recruiter', 'hiring_manager', 'interviewer', 'admin']}>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        
        {/* Header */}
        <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/candidate"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" /> Portal
            </Link>
            <h1 className="font-extrabold text-base text-white tracking-tight flex items-center gap-2">
              My Job Applications ({applications.length})
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchApplications()}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => logout()}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-300 text-xs font-semibold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-5xl mx-auto w-full p-6 space-y-6">
          
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Application Pipeline Status Tracker</h2>
              <p className="text-xs text-slate-400">Track your progress across active job applications in real time.</p>
            </div>
            <Link
              href="/jobs"
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md"
            >
              Browse Open Positions
            </Link>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isLoading ? (
            <div className="py-20 text-center text-slate-400 flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
              <span className="text-sm font-semibold">Loading applications...</span>
            </div>
          ) : applications.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <Briefcase className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">No active applications submitted yet</h3>
              <p className="text-xs text-slate-400">
                You have not submitted any job applications yet. Browse active openings to apply.
              </p>
              <div className="pt-2">
                <Link
                  href="/jobs"
                  className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs"
                >
                  Explore Available Roles
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {applications.map((app) => {
                const job = app.jobId as unknown as JobItem;
                const isTerminal = app.status === 'withdrawn' || app.status === 'rejected' || app.status === 'hired';
                const currentStageIdx = getStageIndex(app.status);

                return (
                  <div
                    key={app.id}
                    className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${getStatusBadgeClass(app.status)}`}>
                            {app.status}
                          </span>
                          {job?.department && (
                            <span className="text-[10px] font-bold uppercase text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                              {job.department}
                            </span>
                          )}
                        </div>

                        <h3 className="text-lg font-bold text-white mt-1">
                          {job?.title || 'Job Posting'}
                        </h3>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                          {job?.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-accent-cyan" /> {job.location} ({job.workplaceType})
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" /> Applied: {new Date(app.appliedAt).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-500" /> Updated: {new Date(app.lastStatusChangedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {job?.id && (
                          <Link
                            href={`/jobs/${job.id}`}
                            className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors"
                          >
                            View Job Detail
                          </Link>
                        )}

                        {!isTerminal && (
                          <button
                            disabled={withdrawingId === app.id}
                            onClick={() => handleWithdraw(app.id)}
                            className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-colors flex items-center gap-1.5 disabled:opacity-50"
                          >
                            {withdrawingId === app.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <XCircle className="w-3.5 h-3.5" />
                            )}
                            Withdraw
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Interactive 7-Stage Pipeline Visual Stepper */}
                    {app.status !== 'rejected' && app.status !== 'withdrawn' ? (
                      <div className="space-y-2">
                        <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Hiring Pipeline Progress</span>
                        <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
                          {STEPPER_STAGES.map((step, idx) => {
                            const isPassed = currentStageIdx >= idx;
                            const isCurrent = currentStageIdx === idx;

                            return (
                              <div
                                key={`step-${step.id}-${idx}`}
                                className={`p-2.5 rounded-xl border text-center space-y-1 transition-all ${
                                  isCurrent
                                    ? 'bg-brand-600/20 border-brand-500 text-brand-300 ring-1 ring-brand-500/40'
                                    : isPassed
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                    : 'bg-slate-950 border-slate-800/80 text-slate-600'
                                }`}
                              >
                                <div className="text-[9px] font-extrabold uppercase flex items-center justify-center gap-1">
                                  {isPassed ? <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" /> : null}
                                  Step {idx + 1}
                                </div>
                                <div className="text-[11px] font-bold truncate">{step.label}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                        <span>Application Status: <strong className="text-white uppercase">{app.status}</strong></span>
                        <span className="text-[11px] text-slate-500 font-mono">Terminal Application State</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </main>
      </div>
    </ProtectedRoute>
  );
}
