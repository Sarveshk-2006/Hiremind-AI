'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { apiClient, ApplicationItem, JobItem } from '@/lib/api-client';
import { Search, ArrowLeft, Loader2, AlertCircle, Sparkles, FileText, CheckCircle2, RefreshCw, MessageSquare } from 'lucide-react';

const PIPELINE_STAGES: Array<{ id: ApplicationItem['status']; label: string; color: string }> = [
  { id: 'applied', label: 'Applied', color: 'border-blue-500/40 text-blue-400 bg-blue-500/10' },
  { id: 'screening', label: 'Screening', color: 'border-purple-500/40 text-purple-400 bg-purple-500/10' },
  { id: 'shortlisted', label: 'Shortlisted', color: 'border-cyan-500/40 text-cyan-400 bg-cyan-500/10' },
  { id: 'interview', label: 'Interview', color: 'border-amber-500/40 text-amber-400 bg-amber-500/10' },
  { id: 'assessment', label: 'Assessment', color: 'border-indigo-500/40 text-indigo-400 bg-indigo-500/10' },
  { id: 'offer', label: 'Offer', color: 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10' },
  { id: 'hired', label: 'Hired', color: 'border-emerald-600 text-white bg-emerald-600' },
  { id: 'rejected', label: 'Rejected', color: 'border-rose-500/40 text-rose-400 bg-rose-500/10' },
];

export default function RecruiterPipelinePage() {
  const params = useParams();
  const jobId = params?.id as string;

  const [job, setJob] = useState<JobItem | null>(null);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [recruiterNotes, setRecruiterNotes] = useState('');
  const [isUpdatingNotes, setIsUpdatingNotes] = useState(false);
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null);

  const fetchPipelineData = useCallback(async () => {
    if (!jobId) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [jobRes, appsRes] = await Promise.all([
        apiClient.getJobById(jobId),
        apiClient.getJobApplications(jobId, 'limit=200'),
      ]);
      setJob(jobRes.job);
      setApplications(appsRes.applications);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to fetch candidate applications');
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    fetchPipelineData();
  }, [fetchPipelineData]);

  const handleStageMove = async (appId: string, newStatus: ApplicationItem['status']) => {
    setUpdatingAppId(appId);
    setErrorMsg(null);
    try {
      const res = await apiClient.updateApplicationStatus(appId, newStatus);
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: res.application.status } : a))
      );
      if (selectedApp && selectedApp.id === appId) {
        setSelectedApp({ ...selectedApp, status: res.application.status });
      }
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Invalid status transition');
    } finally {
      setUpdatingAppId(null);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedApp) return;
    setIsUpdatingNotes(true);
    try {
      const res = await apiClient.updateApplicationNotes(selectedApp.id, recruiterNotes);
      setApplications((prev) =>
        prev.map((a) => (a.id === selectedApp.id ? { ...a, recruiterNotes: res.application.recruiterNotes } : a))
      );
      setSelectedApp({ ...selectedApp, recruiterNotes: res.application.recruiterNotes });
    } catch (err: unknown) {
      alert((err as Error).message || 'Failed to save notes');
    } finally {
      setIsUpdatingNotes(false);
    }
  };

  const filteredApps = applications.filter((app) => {
    if (!search.trim()) return true;
    const s = search.toLowerCase();
    const cand = app.candidateId as unknown as { firstName?: string; lastName?: string; email?: string };
    const candName = `${cand?.firstName || ''} ${cand?.lastName || ''}`.toLowerCase();
    const candEmail = (cand?.email || '').toLowerCase();
    const headline = (app.candidateProfile?.headline || '').toLowerCase();
    const skills = (app.candidateProfile?.skills || []).join(' ').toLowerCase();
    return candName.includes(s) || candEmail.includes(s) || headline.includes(s) || skills.includes(s);
  });

  return (
    <ProtectedRoute allowedRoles={['recruiter', 'hiring_manager', 'admin']}>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        
        {/* Header */}
        <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/recruiter/jobs"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" /> Requisitions
            </Link>
            <h1 className="font-extrabold text-base text-white tracking-tight flex items-center gap-2">
              Applicant Pipeline Kanban
              <span className="text-[10px] font-mono text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded border border-brand-500/20">
                {job?.title || 'Job Requisition'}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={`/recruiter/jobs/${jobId}/matches`}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-cyan hover:from-brand-500 hover:to-cyan-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              <Sparkles className="w-4 h-4" /> AI Candidate Matching
            </Link>

            <button
              onClick={() => fetchPipelineData()}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Refresh Pipeline"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6 flex flex-col">
          
          {/* Top Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-white">Candidate Applications ({filteredApps.length})</h2>
              <span className="text-xs font-semibold text-slate-400">
                Kanban Stage Board
              </span>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search applicants, skills..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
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
              <span className="text-sm font-semibold">Loading applicant pipeline...</span>
            </div>
          ) : (
            <div className="flex-1 overflow-x-auto pb-6">
              <div className="flex items-start gap-4 min-w-[1400px]">
                {PIPELINE_STAGES.map((stage) => {
                  const stageApps = filteredApps.filter((a) => a.status === stage.id);

                  return (
                    <div
                      key={stage.id}
                      className="w-72 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col max-h-[75vh] shadow-xl"
                    >
                      {/* Column Header */}
                      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                        <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${stage.color}`}>
                          {stage.label}
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800">
                          {stageApps.length}
                        </span>
                      </div>

                      {/* Cards Container */}
                      <div className="p-3 space-y-3 overflow-y-auto flex-1 custom-scrollbar">
                        {stageApps.length === 0 ? (
                          <div className="p-6 text-center text-slate-600 text-xs italic">
                            No candidates in {stage.label}
                          </div>
                        ) : (
                          stageApps.map((app) => {
                            const cand = app.candidateId as unknown as { firstName?: string; lastName?: string; email?: string };
                            const prof = app.candidateProfile;

                            return (
                              <div
                                key={app.id}
                                onClick={() => {
                                  setSelectedApp(app);
                                  setRecruiterNotes(app.recruiterNotes || '');
                                }}
                                className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-brand-500/50 cursor-pointer transition-all space-y-3 shadow-md hover:shadow-brand-500/5 group"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <h4 className="text-sm font-bold text-white group-hover:text-brand-400 transition-colors">
                                      {cand?.firstName} {cand?.lastName}
                                    </h4>
                                    <p className="text-[11px] font-mono text-slate-400 truncate max-w-[180px]">
                                      {cand?.email}
                                    </p>
                                  </div>

                                  <span className="text-[10px] font-mono text-slate-500">
                                    {new Date(app.appliedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                  </span>
                                </div>

                                {prof?.headline && (
                                  <p className="text-xs text-slate-300 line-clamp-1">
                                    {prof.headline}
                                  </p>
                                )}

                                {prof && (
                                  <div className="text-[11px] text-slate-400 flex items-center gap-2 font-mono">
                                    <span>{prof.yearsOfExperience || 0} yrs exp</span>
                                  </div>
                                )}

                                {prof?.skills && prof.skills.length > 0 && (
                                  <div className="flex flex-wrap gap-1">
                                    {prof.skills.slice(0, 3).map((sk, idx) => (
                                      <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-900 text-[9px] font-mono text-slate-300 border border-slate-800">
                                        {sk}
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {/* Move Controls */}
                                <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-[11px] font-bold text-slate-400">
                                  <span>Move Stage</span>
                                  <select
                                    disabled={updatingAppId === app.id}
                                    value={app.status}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={(e) => handleStageMove(app.id, e.target.value as ApplicationItem['status'])}
                                    className="bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-[10px] text-slate-200 focus:outline-none"
                                  >
                                    {PIPELINE_STAGES.map((st) => (
                                      <option key={st.id} value={st.id}>
                                        {st.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </main>

        {/* Candidate Detail Inspection Modal */}
        {selectedApp && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand-600/20 border border-brand-500/30 flex items-center justify-center text-brand-400 font-extrabold text-xl">
                    {(selectedApp.candidateId as unknown as { firstName?: string })?.firstName?.[0]}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {(selectedApp.candidateId as unknown as { firstName?: string; lastName?: string })?.firstName}{' '}
                      {(selectedApp.candidateId as unknown as { firstName?: string; lastName?: string })?.lastName}
                    </h3>
                    <p className="text-xs font-mono text-slate-400">
                      {(selectedApp.candidateId as unknown as { email?: string })?.email}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedApp(null)}
                  className="text-slate-400 hover:text-white text-sm"
                >
                  ✕
                </button>
              </div>

              {/* Status Selector in Modal */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Pipeline Stage</span>
                <select
                  value={selectedApp.status}
                  onChange={(e) => handleStageMove(selectedApp.id, e.target.value as ApplicationItem['status'])}
                  className="bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 rounded-xl px-3 py-2"
                >
                  {PIPELINE_STAGES.map((st) => (
                    <option key={st.id} value={st.id}>{st.label}</option>
                  ))}
                </select>
              </div>

              {/* Candidate Headline & Bio */}
              {selectedApp.candidateProfile?.headline && (
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Headline</span>
                  <p className="text-sm font-semibold text-white">{selectedApp.candidateProfile.headline}</p>
                </div>
              )}

              {/* Cover Letter */}
              {selectedApp.coverLetter && (
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-brand-400" /> Cover Letter
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                    {selectedApp.coverLetter}
                  </p>
                </div>
              )}

              {/* Resume Link */}
              {selectedApp.resumeUrl && (
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">Resume Link</span>
                  <a
                    href={selectedApp.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-brand-400 hover:underline flex items-center gap-1"
                  >
                    Open Resume Document &rarr;
                  </a>
                </div>
              )}

              {/* Recruiter Notes */}
              <div className="space-y-3 pt-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-amber-400" /> Internal Recruiter Notes
                </label>
                <textarea
                  rows={3}
                  value={recruiterNotes}
                  onChange={(e) => setRecruiterNotes(e.target.value)}
                  placeholder="Add confidential notes for hiring managers and team..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  onClick={handleSaveNotes}
                  disabled={isUpdatingNotes}
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  {isUpdatingNotes ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  Save Notes
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}
