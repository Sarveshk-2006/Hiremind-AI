'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { apiClient, JobItem, ApplicationItem } from '@/lib/api-client';
import { Briefcase, Users, UserCheck, CheckCircle2, Plus, ArrowLeft, LogOut, Loader2, Sparkles, AlertCircle, Eye, Calendar, Clock, ChevronRight } from 'lucide-react';

export default function RecruiterDashboardPage() {
  const { currentUser, logout } = useAuth();
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      // Fetch recruiter jobs
      const jobRes = await apiClient.getJobs('mine=true&limit=100');
      setJobs(jobRes.items);

      // Fetch applications across all recruiter jobs
      const appPromises = jobRes.items.map((j) =>
        apiClient.getJobApplications(j.id, 'limit=100').catch(() => ({ applications: [] }))
      );
      const appResults = await Promise.all(appPromises);
      const allApps = appResults.flatMap((r) => r.applications);
      setApplications(allApps);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to fetch recruiter workspace metrics');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Compute real metrics from API data (NO fabricated stats)
  const activeJobsCount = jobs.filter((j) => j.status === 'published').length;
  const totalApplicantsCount = applications.length;
  const screeningCount = applications.filter((a) => a.status === 'screening').length;
  const interviewCount = applications.filter((a) => a.status === 'interview').length;
  const offerCount = applications.filter((a) => a.status === 'offer').length;
  const hiredCount = applications.filter((a) => a.status === 'hired').length;

  // Applications Needing Attention (Applied or Screening)
  const needsAttentionApps = applications
    .filter((a) => a.status === 'applied' || a.status === 'screening')
    .slice(0, 5);

  return (
    <ProtectedRoute allowedRoles={['recruiter', 'hiring_manager', 'admin']}>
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
              Recruiter Command Center
              <span className="text-[10px] font-mono uppercase bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded border border-brand-500/30">
                ROLE: {currentUser?.role}
              </span>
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

        <main className="flex-1 max-w-7xl mx-auto w-full p-6 space-y-8">
          
          {/* Welcome Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">
                Welcome back, {currentUser?.firstName}
              </h2>
              <p className="text-xs text-slate-400">
                Manage your job requisitions and review incoming applicant pipelines.
              </p>
            </div>

            <div className="flex gap-3">
              <Link
                href="/recruiter/jobs"
                className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-bold hover:bg-slate-800"
              >
                All Requisitions ({jobs.length})
              </Link>
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Real Metrics Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-brand-400" /> Active Jobs
              </span>
              <p className="text-2xl font-extrabold text-white">
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : activeJobsCount}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-accent-cyan" /> Total Applicants
              </span>
              <p className="text-2xl font-extrabold text-white">
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : totalApplicantsCount}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Screening
              </span>
              <p className="text-2xl font-extrabold text-white">
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : screeningCount}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-amber-400" /> Interviews
              </span>
              <p className="text-2xl font-extrabold text-white">
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : interviewCount}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Offers
              </span>
              <p className="text-2xl font-extrabold text-white">
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : offerCount}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Hires
              </span>
              <p className="text-2xl font-extrabold text-emerald-400">
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : hiredCount}
              </p>
            </div>

          </div>

          {/* Section: Needs Recruiter Attention */}
          {needsAttentionApps.length > 0 && (
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  Candidates Needing Attention ({needsAttentionApps.length})
                </h3>
                <span className="text-[10px] text-slate-400">Applications in Applied or Screening stage</span>
              </div>

              <div className="space-y-3">
                {needsAttentionApps.map((app) => {
                  const cand = app.candidateId;
                  const candName = typeof cand === 'object' && cand ? `${cand.firstName} ${cand.lastName}` : 'Candidate';
                  return (
                    <div
                      key={`attn-${app.id}`}
                      className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{candName}</span>
                          <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30">
                            {app.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          Applied: {new Date(app.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <Link
                        href={`/recruiter/candidates/${app.id}`}
                        className="px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center gap-1"
                      >
                        Inspect Workspace <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Job Requisitions List */}
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">My Requisitions</h3>
                <p className="text-xs text-slate-400">Manage job postings and open pipeline boards.</p>
              </div>

              <Link
                href="/recruiter/jobs"
                className="text-xs font-bold text-brand-400 hover:underline"
              >
                View All Requisitions &rarr;
              </Link>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-slate-400 flex items-center justify-center gap-3">
                <Loader2 className="w-5 h-5 text-brand-500 animate-spin" />
                <span className="text-xs font-semibold">Loading job requisitions...</span>
              </div>
            ) : jobs.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <Briefcase className="w-8 h-8 text-slate-600 mx-auto" />
                <h4 className="text-base font-bold text-white">No jobs created yet</h4>
                <p className="text-xs text-slate-400">Create your first job requisition to start receiving candidate applications.</p>
                <div className="pt-2">
                  <Link
                    href="/recruiter/jobs/new"
                    className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs"
                  >
                    Create Job Post
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {jobs.slice(0, 5).map((job) => (
                  <div
                    key={job.id}
                    className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20">
                          {job.department}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          job.status === 'published' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {job.status}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-white">{job.title}</h4>

                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span>{job.location} ({job.workplaceType})</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" /> Created: {new Date(job.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Link
                        href={`/recruiter/jobs/${job.id}`}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </Link>
                      <Link
                        href={`/recruiter/jobs/${job.id}/applications`}
                        className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center gap-1.5"
                      >
                        <Users className="w-3.5 h-3.5" /> Pipeline Board
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

        </main>
      </div>
    </ProtectedRoute>
  );
}
