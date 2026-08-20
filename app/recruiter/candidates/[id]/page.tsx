'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import {
  apiClient,
  ApplicationItem,
  JobItem,
  UserProfile,
  CandidateProfileData,
  ResumeItem,
  CandidateMatchItem,
  ScreeningBrief,
  AuditLogItem,
} from '@/lib/api-client';
import {
  ArrowLeft,
  Sparkles,
  Award,
  Briefcase,
  GraduationCap,
  FolderGit2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Loader2,
  Check,
  User,
  Clock,
  MessageSquare,
  History,
  Target,
  HelpCircle,
  XCircle,
  Send,
  Building,
} from 'lucide-react';

const PIPELINE_STAGES: Array<{ id: ApplicationItem['status']; label: string; color: string }> = [
  { id: 'applied', label: 'Applied', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  { id: 'screening', label: 'Screening', color: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
  { id: 'shortlisted', label: 'Shortlisted', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' },
  { id: 'interview', label: 'Interview', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  { id: 'assessment', label: 'Assessment', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' },
  { id: 'offer', label: 'Offer', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
  { id: 'hired', label: 'Hired', color: 'bg-emerald-600 text-white font-bold' },
];

export default function RecruiterCandidateWorkspacePage() {
  const params = useParams();
  const appId = params.id as string;

  const [workspaceData, setWorkspaceData] = useState<{
    application: ApplicationItem;
    job: JobItem;
    candidate: UserProfile;
    candidateProfile: CandidateProfileData | null;
    resume: ResumeItem | null;
    match: CandidateMatchItem | null;
    screeningBrief: ScreeningBrief;
    auditLogs: AuditLogItem[];
  } | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isForbidden, setIsForbidden] = useState(false);

  const [recruiterNotes, setRecruiterNotes] = useState('');
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [updatingStage, setUpdatingStage] = useState<string | null>(null);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);

  const fetchWorkspace = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setIsForbidden(false);
    try {
      const res = await apiClient.getApplicationWorkspace(appId);
      setWorkspaceData(res);
      setRecruiterNotes(res.application.recruiterNotes || '');
    } catch (err: unknown) {
      const msg = (err as Error).message || 'Failed to fetch candidate workspace.';
      setErrorMsg(msg);
      if (msg.includes('Access denied') || msg.includes('403') || msg.includes('Unauthorized')) {
        setIsForbidden(true);
      }
    } finally {
      setIsLoading(false);
    }
  }, [appId]);

  useEffect(() => {
    if (appId) {
      fetchWorkspace();
    }
  }, [appId, fetchWorkspace]);

  const handleStageTransition = async (newStatus: ApplicationItem['status']) => {
    if (!workspaceData) return;
    setUpdatingStage(newStatus);
    setErrorMsg(null);
    try {
      await apiClient.updateApplicationStatus(workspaceData.application.id, newStatus);
      await fetchWorkspace();
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to update application pipeline stage.');
    } finally {
      setUpdatingStage(null);
      setShowRejectConfirm(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!workspaceData) return;
    setIsSavingNotes(true);
    try {
      await apiClient.updateApplicationNotes(workspaceData.application.id, recruiterNotes);
      await fetchWorkspace();
    } catch (err: unknown) {
      alert((err as Error).message || 'Failed to save recruiter notes.');
    } finally {
      setIsSavingNotes(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['recruiter', 'hiring_manager', 'interviewer', 'admin']}>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
        
        {/* Top Navigation */}
        <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href={workspaceData?.job?.id ? `/recruiter/jobs/${workspaceData.job.id}/applications` : '/recruiter/jobs'}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Application Pipeline
            </Link>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent-cyan" />
              <h1 className="font-extrabold text-base text-white tracking-tight">
                Candidate Intelligence Workspace
              </h1>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto w-full p-6 space-y-6">
          
          {isLoading ? (
            <div className="py-24 text-center text-slate-400 flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
              <span className="text-sm font-semibold">Loading Candidate Workspace Data...</span>
            </div>
          ) : isForbidden ? (
            <div className="p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 space-y-4 max-w-xl mx-auto mt-12">
              <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">Access Restricted</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Candidate privacy enforcement active: You can only access workspace intelligence for candidates who have applied to your active job requisitions.
              </p>
              <div className="pt-2">
                <Link
                  href="/recruiter/jobs"
                  className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs"
                >
                  Return to Recruiter Requisitions
                </Link>
              </div>
            </div>
          ) : errorMsg || !workspaceData ? (
            <div className="p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <AlertCircle className="w-12 h-12 text-amber-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">Application Record Not Found</h3>
              <p className="text-xs text-slate-400">{errorMsg || 'The requested application record could not be located.'}</p>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* AI Responsible Governance Banner */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300 shadow-md">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span><strong>AI Governance:</strong> AI assists recruiter evaluation. It does not make hiring decisions.</span>
                </div>
                <span className="text-[10px] font-mono uppercase bg-slate-950 px-2.5 py-1 rounded border border-slate-800 text-emerald-400 font-bold">
                  Grounding: Document Facts & Text Only
                </span>
              </div>

              {/* Top Header Card */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-600 to-accent-cyan flex items-center justify-center text-white font-black text-2xl shadow-lg">
                      {workspaceData.candidate.firstName?.[0] || 'C'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-brand-500/10 text-brand-400 border border-brand-500/30">
                          {workspaceData.job.title}
                        </span>
                        <span className="text-xs text-slate-400">
                          Applied {new Date(workspaceData.application.appliedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h2 className="text-2xl font-black text-white mt-0.5">
                        {workspaceData.candidate.firstName} {workspaceData.candidate.lastName}
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {workspaceData.candidate.email} • {workspaceData.candidate.phone || 'No phone'} • {workspaceData.candidateProfile?.location || 'Location unstated'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-extrabold tracking-wider block">AI Fit Recommendation</span>
                      <span className={`px-3 py-1 rounded-xl text-xs font-black uppercase inline-block shadow-md ${
                        workspaceData.screeningBrief.recommendation === 'Strong Match'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : workspaceData.screeningBrief.recommendation === 'Potential Match'
                          ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}>
                        {workspaceData.screeningBrief.recommendation} ({workspaceData.screeningBrief.overallScore}%)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pipeline Stage Movement Bar */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span>Recruiter Pipeline Stage</span>
                    <span className="text-slate-400">Current: <strong className="text-white uppercase">{workspaceData.application.status}</strong></span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {PIPELINE_STAGES.map((st) => {
                      const isCurrent = workspaceData.application.status === st.id;
                      return (
                        <button
                          key={st.id}
                          disabled={updatingStage !== null || workspaceData.application.status === 'rejected' || workspaceData.application.status === 'withdrawn'}
                          onClick={() => handleStageTransition(st.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                            isCurrent
                              ? 'bg-brand-600 text-white border-brand-500 shadow-md ring-2 ring-brand-500/30'
                              : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          {updatingStage === st.id && <Loader2 className="w-3 h-3 animate-spin" />}
                          {st.label}
                        </button>
                      );
                    })}

                    {workspaceData.application.status !== 'rejected' && workspaceData.application.status !== 'withdrawn' && (
                      <button
                        onClick={() => setShowRejectConfirm(true)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 transition-all flex items-center gap-1 ml-auto"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject Candidate
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Destructive Action Confirm Modal */}
              {showRejectConfirm && (
                <div className="p-6 rounded-3xl bg-rose-500/10 border border-rose-500/30 space-y-3">
                  <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                    <AlertCircle className="w-5 h-5" />
                    <span>Confirm Rejection</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Are you sure you want to mark this candidate application as Rejected? This will update the pipeline status and log an audit event.
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      onClick={() => handleStageTransition('rejected')}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                    >
                      Confirm Reject
                    </button>
                    <button
                      onClick={() => setShowRejectConfirm(false)}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Main Content Grid: Screening Brief (Left) + Detailed Intel (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Column: AI Screening Brief & Recruiter Notes */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Evidence-Grounded AI Screening Brief */}
                  <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                      <Target className="w-4 h-4 text-accent-cyan" />
                      AI Evidence-Grounded Screening Brief
                    </h3>

                    {/* Dimension Breakdown */}
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1">
                          <span>Technical Skill Match</span>
                          <span>{workspaceData.screeningBrief.dimensionScores.skillScore}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                          <div className="h-full bg-brand-500 rounded-full" style={{ width: `${workspaceData.screeningBrief.dimensionScores.skillScore}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1">
                          <span>Required Skills Score</span>
                          <span>{workspaceData.screeningBrief.dimensionScores.requiredSkillScore}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                          <div className="h-full bg-accent-cyan rounded-full" style={{ width: `${workspaceData.screeningBrief.dimensionScores.requiredSkillScore}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1">
                          <span>Work Experience Level</span>
                          <span>{workspaceData.screeningBrief.dimensionScores.experienceScore}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                          <div className="h-full bg-purple-500 rounded-full" style={{ width: `${workspaceData.screeningBrief.dimensionScores.experienceScore}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Strong Matches */}
                    {workspaceData.screeningBrief.strongMatches.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-extrabold uppercase text-emerald-400 tracking-wider">Verified Required Skills</span>
                        <div className="flex flex-wrap gap-1.5">
                          {workspaceData.screeningBrief.strongMatches.map((s, idx) => (
                            <span key={`strong-${s}-${idx}`} className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Missing Skills */}
                    {workspaceData.screeningBrief.missingOrUnclear.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-extrabold uppercase text-amber-400 tracking-wider">Unverified / Missing Required Skills</span>
                        <div className="flex flex-wrap gap-1.5">
                          {workspaceData.screeningBrief.missingOrUnclear.map((s, idx) => (
                            <span key={`missing-${s}-${idx}`} className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Key Evidence Lines */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Resume Evidence</span>
                      <ul className="space-y-1.5">
                        {workspaceData.screeningBrief.evidence.map((ev, idx) => (
                          <li key={`ev-${idx}`} className="text-xs text-slate-300 flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                            <span>{ev}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Suggested Interview Focus Areas */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-extrabold uppercase text-accent-cyan tracking-wider">Suggested Interview Focus</span>
                      <ul className="space-y-1.5">
                        {workspaceData.screeningBrief.interviewFocus.map((focus, idx) => (
                          <li key={`focus-${idx}`} className="text-xs text-slate-300 flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                            <HelpCircle className="w-3.5 h-3.5 text-accent-cyan flex-shrink-0 mt-0.5" />
                            <span>{focus}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Recruiter Notes Editor */}
                  <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                      <MessageSquare className="w-4 h-4 text-amber-400" />
                      Confidential Recruiter & Team Notes
                    </h3>

                    <textarea
                      rows={4}
                      value={recruiterNotes}
                      onChange={(e) => setRecruiterNotes(e.target.value)}
                      placeholder="Add team feedback, interview evaluation scores, or hiring recommendations..."
                      className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />

                    <button
                      onClick={handleSaveNotes}
                      disabled={isSavingNotes}
                      className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg"
                    >
                      {isSavingNotes ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      Save Recruiter Notes
                    </button>
                  </div>

                  {/* Audit History Timeline */}
                  {workspaceData.auditLogs.length > 0 && (
                    <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                        <History className="w-4 h-4 text-brand-400" />
                        Application Audit History
                      </h3>

                      <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                        {workspaceData.auditLogs.map((log) => (
                          <div key={log.id} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-bold uppercase text-brand-400">{log.action.replace(/_/g, ' ')}</span>
                              <span className="text-slate-500">{new Date(log.createdAt).toLocaleString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>

                {/* Right Column: Full Candidate Resume Intelligence Profile */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {!workspaceData.resume ? (
                    <div className="p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
                      <User className="w-12 h-12 text-slate-700 mx-auto" />
                      <h3 className="text-lg font-bold text-white">No Structured Resume Uploaded</h3>
                      <p className="text-xs text-slate-400">Candidate applied without a structured AI resume profile.</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      
                      {/* Summary & Experience Card */}
                      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                          <User className="w-4 h-4 text-brand-400" />
                          Parsed Candidate Overview
                        </h3>

                        {workspaceData.resume.parsedData?.summary && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-extrabold uppercase text-slate-400">Professional Summary</span>
                            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-2xl border border-slate-800">
                              {workspaceData.resume.parsedData.summary}
                            </p>
                          </div>
                        )}

                        {/* Verified Technical Skills Matrix */}
                        {workspaceData.resume.parsedData?.skills && (
                          <div className="space-y-3">
                            <span className="text-[10px] font-extrabold uppercase text-brand-400">Skill Matrix Breakdown</span>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {workspaceData.resume.parsedData.skills.technical?.length > 0 && (
                                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
                                  <span className="text-[10px] font-bold text-brand-400 uppercase">Languages & Tech</span>
                                  <div className="flex flex-wrap gap-1">
                                    {workspaceData.resume.parsedData.skills.technical.map((s, idx) => (
                                      <span key={`t-${s}-${idx}`} className="px-2 py-0.5 rounded text-[10px] bg-brand-500/10 text-brand-300 border border-brand-500/30">
                                        {s}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {workspaceData.resume.parsedData.skills.frameworks?.length > 0 && (
                                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5">
                                  <span className="text-[10px] font-bold text-purple-400 uppercase">Frameworks</span>
                                  <div className="flex flex-wrap gap-1">
                                    {workspaceData.resume.parsedData.skills.frameworks.map((s, idx) => (
                                      <span key={`fw-${s}-${idx}`} className="px-2 py-0.5 rounded text-[10px] bg-purple-500/10 text-purple-300 border border-purple-500/30">
                                        {s}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Work History */}
                      {workspaceData.resume.parsedData?.experience && workspaceData.resume.parsedData.experience.length > 0 && (
                        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
                          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                            <Briefcase className="w-4 h-4 text-brand-400" />
                            Work Experience History
                          </h3>

                          <div className="space-y-4">
                            {workspaceData.resume.parsedData.experience.map((exp, idx) => (
                              <div key={`work-${exp.company}-${idx}`} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <h4 className="text-sm font-bold text-white">{exp.title}</h4>
                                    <p className="text-xs font-semibold text-brand-400 flex items-center gap-1">
                                      <Building className="w-3 h-3" /> {exp.company}
                                    </p>
                                  </div>
                                  <span className="text-[10px] text-slate-400 font-mono bg-slate-900 px-3 py-1 rounded-xl border border-slate-800">
                                    {exp.startDate || 'N/A'} — {exp.current ? 'Present' : exp.endDate || 'N/A'}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed">{exp.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Education & Projects */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {workspaceData.resume.parsedData?.education && workspaceData.resume.parsedData.education.length > 0 && (
                          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                              <GraduationCap className="w-4 h-4 text-purple-400" />
                              Education
                            </h3>
                            <div className="space-y-3">
                              {workspaceData.resume.parsedData.education.map((edu, idx) => (
                                <div key={`edu-${edu.institution}-${idx}`} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                                  <h4 className="text-xs font-bold text-white">{edu.degree}</h4>
                                  <p className="text-xs text-slate-400">{edu.institution} • {edu.field || ''}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {workspaceData.resume.parsedData?.projects && workspaceData.resume.parsedData.projects.length > 0 && (
                          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                              <FolderGit2 className="w-4 h-4 text-accent-cyan" />
                              Projects
                            </h3>
                            <div className="space-y-3">
                              {workspaceData.resume.parsedData.projects.map((proj, idx) => (
                                <div key={`proj-${proj.name}-${idx}`} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                                  <h4 className="text-xs font-bold text-white">{proj.name}</h4>
                                  <p className="text-[11px] text-slate-400">{proj.description}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                </div>

              </div>

            </div>
          )}

        </main>
      </div>
    </ProtectedRoute>
  );
}
