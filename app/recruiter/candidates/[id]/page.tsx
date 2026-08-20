'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { apiClient, ResumeItem } from '@/lib/api-client';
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
} from 'lucide-react';

export default function RecruiterCandidateIntelligencePage() {
  const params = useParams();
  const candidateId = params.id as string;

  const [resume, setResume] = useState<ResumeItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isForbidden, setIsForbidden] = useState(false);

  const fetchCandidateResume = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setIsForbidden(false);
    try {
      // In a real application, candidate ID or resume ID is passed
      const res = await apiClient.getResumeById(candidateId);
      setResume(res.resume);
    } catch (err: unknown) {
      const msg = (err as Error).message || 'Failed to fetch candidate resume intelligence.';
      setErrorMsg(msg);
      if (msg.includes('Access denied') || msg.includes('403') || msg.includes('permission')) {
        setIsForbidden(true);
      }
    } finally {
      setIsLoading(false);
    }
  }, [candidateId]);

  useEffect(() => {
    if (candidateId) {
      fetchCandidateResume();
    }
  }, [candidateId, fetchCandidateResume]);

  return (
    <ProtectedRoute allowedRoles={['recruiter', 'hiring_manager', 'interviewer', 'admin']}>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
        
        {/* Header */}
        <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/recruiter"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Recruiter Hub
            </Link>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent-cyan" />
              <h1 className="font-extrabold text-base text-white tracking-tight">
                Candidate Resume Intelligence
              </h1>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-5xl mx-auto w-full p-6 space-y-6">
          
          {isLoading ? (
            <div className="py-24 text-center text-slate-400 flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
              <span className="text-sm font-semibold">Loading Candidate Intelligence Profile...</span>
            </div>
          ) : isForbidden ? (
            <div className="p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 space-y-4 max-w-xl mx-auto mt-12">
              <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">Access Restricted</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Candidate privacy enforcement active: Recruiters can only access resume intelligence for candidates who have submitted applications to job requisitions managed by your account.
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
          ) : errorMsg || !resume ? (
            <div className="p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <AlertCircle className="w-12 h-12 text-amber-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">Resume Document Not Found</h3>
              <p className="text-xs text-slate-400">{errorMsg || 'The requested resume document is not available.'}</p>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Executive Header Card */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-brand-500/10 text-brand-400 border border-brand-500/30">
                      RECRUITER CANDIDATE INTELLIGENCE
                    </span>
                    <h2 className="text-2xl font-black text-white mt-1">
                      {resume.parsedData?.personal.name || 'Candidate Profile'}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {resume.parsedData?.personal.email || ''} • {resume.parsedData?.personal.phone || ''} • {resume.parsedData?.personal.location || ''}
                    </p>
                  </div>

                  <div className="text-right space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Evaluated Level</span>
                    <span className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wide bg-gradient-to-r from-brand-600 to-accent-cyan text-white inline-block shadow-md">
                      {resume.aiAnalysis?.careerLevel} ({resume.aiAnalysis?.estimatedYearsOfExperience} yrs exp)
                    </span>
                  </div>
                </div>

                {resume.parsedData?.summary && (
                  <div className="space-y-1">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Professional Overview</h4>
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                      {resume.parsedData.summary}
                    </p>
                  </div>
                )}

                {/* Quality Signals */}
                {resume.aiAnalysis?.resumeQualitySignals && (
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Clarity Score</span>
                      <div className="text-lg font-black text-brand-400">
                        {resume.aiAnalysis.resumeQualitySignals.clarityScore}%
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Quantified Metrics</span>
                      <div className="text-xs font-bold text-white flex items-center justify-center gap-1 mt-1">
                        {resume.aiAnalysis.resumeQualitySignals.quantifiedImpact ? (
                          <span className="text-emerald-400 flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Verified</span>
                        ) : (
                          <span className="text-slate-500">Not Detected</span>
                        )}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Formatting Quality</span>
                      <div className="text-xs font-bold text-accent-cyan mt-1">
                        {resume.aiAnalysis.resumeQualitySignals.formattingQuality}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Categorized Skills */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  Verified Skills Matrix
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {resume.parsedData?.skills.technical && resume.parsedData.skills.technical.length > 0 && (
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                      <span className="text-[10px] font-extrabold uppercase text-brand-400 tracking-wider">Technical Skills</span>
                      <div className="flex flex-wrap gap-1.5">
                        {resume.parsedData.skills.technical.map((s, idx) => (
                          <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-500/10 text-brand-300 border border-brand-500/30">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {resume.parsedData?.skills.frameworks && resume.parsedData.skills.frameworks.length > 0 && (
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                      <span className="text-[10px] font-extrabold uppercase text-purple-400 tracking-wider">Frameworks & Libraries</span>
                      <div className="flex flex-wrap gap-1.5">
                        {resume.parsedData.skills.frameworks.map((s, idx) => (
                          <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/30">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Strategic Insights */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400" />
                  Recruiter Intelligence Assessment
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <span className="text-[10px] font-extrabold uppercase text-emerald-400 tracking-wider">Key Strengths</span>
                    <ul className="space-y-1.5">
                      {resume.aiAnalysis?.technicalStrengths.map((str, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <span className="text-[10px] font-extrabold uppercase text-amber-400 tracking-wider">Potential Growth Areas</span>
                    <ul className="space-y-1.5">
                      {resume.aiAnalysis?.potentialSkillGaps.map((gap, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                          <span>{gap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Work Experience */}
              {resume.parsedData?.experience && resume.parsedData.experience.length > 0 && (
                <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-brand-400" />
                    Verified Work Experience
                  </h3>

                  <div className="space-y-4">
                    {resume.parsedData.experience.map((exp, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold text-white">{exp.title}</h4>
                            <p className="text-xs font-semibold text-brand-400">{exp.company}</p>
                          </div>
                          <span className="text-[11px] text-slate-400 font-medium bg-slate-900 px-3.5 py-1 rounded-xl border border-slate-800">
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
                {resume.parsedData?.education && resume.parsedData.education.length > 0 && (
                  <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-purple-400" />
                      Education History
                    </h3>
                    <div className="space-y-3">
                      {resume.parsedData.education.map((edu, idx) => (
                        <div key={idx} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                          <h4 className="text-xs font-bold text-white">{edu.degree}</h4>
                          <p className="text-xs text-slate-400">{edu.institution} • {edu.field || ''}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {resume.parsedData?.projects && resume.parsedData.projects.length > 0 && (
                  <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-accent-cyan" />
                      Project History
                    </h3>
                    <div className="space-y-3">
                      {resume.parsedData.projects.map((proj, idx) => (
                        <div key={idx} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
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

        </main>
      </div>
    </ProtectedRoute>
  );
}
