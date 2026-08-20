'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { apiClient, JobItem } from '@/lib/api-client';
import { Plus, Users, ArrowLeft, LogOut, Loader2, AlertCircle, Eye, Play, Pause, XCircle } from 'lucide-react';

export default function RecruiterJobsListPage() {
  const { logout } = useAuth();
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [actionId, setActionId] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const query = statusFilter !== 'all' ? `mine=true&status=${statusFilter}` : 'mine=true';
      const res = await apiClient.getJobs(query);
      setJobs(res.items);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to fetch job requisitions');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handlePublish = async (id: string) => {
    setActionId(id);
    try {
      const res = await apiClient.publishJob(id);
      setJobs((prev) => prev.map((j) => (j.id === id ? res.job : j)));
    } catch (err: unknown) {
      alert((err as Error).message || 'Failed to publish job');
    } finally {
      setActionId(null);
    }
  };

  const handlePause = async (id: string) => {
    setActionId(id);
    try {
      const res = await apiClient.pauseJob(id);
      setJobs((prev) => prev.map((j) => (j.id === id ? res.job : j)));
    } catch (err: unknown) {
      alert((err as Error).message || 'Failed to pause job');
    } finally {
      setActionId(null);
    }
  };

  const handleClose = async (id: string) => {
    setActionId(id);
    try {
      const res = await apiClient.closeJob(id);
      setJobs((prev) => prev.map((j) => (j.id === id ? res.job : j)));
    } catch (err: unknown) {
      alert((err as Error).message || 'Failed to close job');
    } finally {
      setActionId(null);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['recruiter', 'hiring_manager', 'admin']}>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        
        {/* Header */}
        <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/recruiter"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </Link>
            <h1 className="font-extrabold text-base text-white tracking-tight">
              Job Requisitions Directory
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/recruiter/jobs/new"
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/20 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create New Job
            </Link>
            <button
              onClick={() => logout()}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-300 text-xs font-semibold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl mx-auto w-full p-6 space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">All Requisitions ({jobs.length})</h2>
              <p className="text-xs text-slate-400">View and manage posting statuses across active and archived requisitions.</p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800 text-xs font-semibold">
              {['all', 'published', 'draft', 'paused', 'closed'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${
                    statusFilter === st ? 'bg-brand-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isLoading ? (
            <div className="py-20 text-center text-slate-400 flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
              <span className="text-sm font-semibold">Loading job requisitions...</span>
            </div>
          ) : jobs.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
              <h3 className="text-lg font-bold text-white">No job requisitions found</h3>
              <p className="text-xs text-slate-400">No job postings match the selected status filter.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-700 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
                        {job.department}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                          job.status === 'published'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : job.status === 'draft'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-white">{job.title}</h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <span>{job.location} ({job.workplaceType})</span>
                      <span>{job.employmentType.replace('_', ' ')}</span>
                      <span>Created: {new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {job.status === 'draft' && (
                      <button
                        disabled={actionId === job.id}
                        onClick={() => handlePublish(job.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5" /> Publish
                      </button>
                    )}

                    {job.status === 'published' && (
                      <button
                        disabled={actionId === job.id}
                        onClick={() => handlePause(job.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1"
                      >
                        <Pause className="w-3.5 h-3.5" /> Pause
                      </button>
                    )}

                    {job.status !== 'closed' && (
                      <button
                        disabled={actionId === job.id}
                        onClick={() => handleClose(job.id)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 border border-slate-700 text-xs font-bold flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Close
                      </button>
                    )}

                    <Link
                      href={`/recruiter/jobs/${job.id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-bold hover:bg-slate-800 flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </Link>

                    <Link
                      href={`/recruiter/jobs/${job.id}/applications`}
                      className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-brand-500/20"
                    >
                      <Users className="w-4 h-4" /> Pipeline Board
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

        </main>
      </div>
    </ProtectedRoute>
  );
}
