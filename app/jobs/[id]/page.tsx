'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { apiClient, JobItem } from '@/lib/api-client';
import { MapPin, Briefcase, Clock, ArrowLeft, Send, CheckCircle2, AlertCircle, Loader2, Sparkles, DollarSign, Calendar, FileText } from 'lucide-react';

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { currentUser, isAuthenticated } = useAuth();

  const [job, setJob] = useState<JobItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Application Modal state
  const [isApplying, setIsApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);
  const [appSuccess, setAppSuccess] = useState(false);
  const [appError, setAppError] = useState<string | null>(null);

  const fetchJobDetails = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiClient.getJobById(id);
      setJob(res.job);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to load job posting details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJobDetails();
  }, [fetchJobDetails]);

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    setAppError(null);
    setIsSubmittingApp(true);

    try {
      await apiClient.applyToJob(id, {
        coverLetter,
        resumeUrl,
      });
      setAppSuccess(true);
    } catch (err: unknown) {
      setAppError((err as Error).message || 'Failed to submit application.');
    } finally {
      setIsSubmittingApp(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-8">
        
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Jobs
        </Link>

        {isLoading ? (
          <div className="py-20 text-center text-slate-400 flex items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
            <span className="text-sm font-semibold">Loading job details...</span>
          </div>
        ) : errorMsg || !job ? (
          <div className="p-8 rounded-3xl bg-slate-900 border border-rose-500/30 text-rose-400 text-center space-y-3">
            <AlertCircle className="w-8 h-8 mx-auto" />
            <h3 className="text-lg font-bold text-white">Job Posting Not Found</h3>
            <p className="text-xs text-slate-400">{errorMsg || 'This posting may have been closed or unlisted.'}</p>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* Header Box */}
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
                      {job.department}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                      {job.status}
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    {job.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300 pt-1">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-accent-cyan" /> {job.location} ({job.workplaceType})
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4 text-accent-emerald" /> {job.employmentType.replace('_', ' ')}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-amber-400" /> {job.experienceLevel} level
                    </span>
                    {job.applicationDeadline && (
                      <span className="flex items-center gap-1.5 text-rose-400 font-semibold">
                        <Calendar className="w-4 h-4" /> Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex-shrink-0">
                  <button
                    onClick={() => setIsApplying(true)}
                    className="w-full md:w-auto px-8 py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-xl shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" /> Apply for this Role
                  </button>
                </div>
              </div>

              {job.salaryRange && (job.salaryRange.min || job.salaryRange.max) && (
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Target Compensation Range
                    </span>
                    <p className="text-sm font-bold text-emerald-400">
                      {job.salaryRange.currency || 'USD'} {job.salaryRange.min?.toLocaleString()} - {job.salaryRange.max?.toLocaleString()} / year
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              <div className="lg:col-span-2 space-y-8">
                {/* Description */}
                <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-brand-400" /> About the Position
                  </h3>
                  <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {job.description}
                  </div>
                </div>

                {/* Responsibilities */}
                {job.responsibilities && job.responsibilities.length > 0 && (
                  <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                    <h3 className="text-xl font-bold text-white">Key Responsibilities</h3>
                    <ul className="space-y-2.5 text-sm text-slate-300">
                      {job.responsibilities.map((resp, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="w-2 h-2 rounded-full bg-brand-500 mt-2 flex-shrink-0" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Requirements */}
                {job.requirements && job.requirements.length > 0 && (
                  <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                    <h3 className="text-xl font-bold text-white">Qualifications & Requirements</h3>
                    <ul className="space-y-2.5 text-sm text-slate-300">
                      {job.requirements.map((req, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="w-2 h-2 rounded-full bg-accent-cyan mt-2 flex-shrink-0" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                
                {/* Skills */}
                <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Required Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Benefits */}
                {job.benefits && job.benefits.length > 0 && (
                  <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Benefits & Perks
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-300">
                      {job.benefits.map((b, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              </div>
            </div>

          </div>
        )}

        {/* Application Modal */}
        {isApplying && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="max-w-lg w-full p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Apply to {job?.title}</h3>
                <button
                  onClick={() => { setIsApplying(false); setAppSuccess(false); setAppError(null); }}
                  className="text-slate-400 hover:text-white text-sm"
                >
                  ✕
                </button>
              </div>

              {!isAuthenticated ? (
                <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center space-y-4">
                  <p className="text-xs text-amber-300 font-semibold">
                    Please sign in or register a candidate account to submit your application.
                  </p>
                  <div className="flex gap-3">
                    <Link
                      href="/login"
                      className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs"
                    >
                      Register
                    </Link>
                  </div>
                </div>
              ) : appSuccess ? (
                <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                  <h4 className="text-lg font-bold text-white">Application Submitted!</h4>
                  <p className="text-xs text-slate-300">
                    Your application for <span className="font-semibold text-white">{job?.title}</span> has been received successfully.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/candidate/applications"
                      className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs"
                    >
                      View My Applications
                    </Link>
                  </div>
                </div>
              ) : (
                <form className="space-y-4" onSubmit={handleApplySubmit}>
                  
                  {appError && (
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{appError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                      Cover Letter / Note to Recruiter
                    </label>
                    <textarea
                      rows={4}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Introduce yourself and explain why you're a great fit for this position..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                      Resume Link / File URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={resumeUrl}
                      onChange={(e) => setResumeUrl(e.target.value)}
                      placeholder="https://drive.google.com/your-resume.pdf"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Direct file upload storage infrastructure will be expanded in Phase 4.
                    </p>
                  </div>

                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsApplying(false)}
                      className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingApp}
                      className="flex-1 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isSubmittingApp ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" /> Submit Application
                        </>
                      )}
                    </button>
                  </div>

                </form>
              )}

            </div>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
