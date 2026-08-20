'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { apiClient, JobItem } from '@/lib/api-client';
import { MapPin, Briefcase, Clock, ArrowLeft, Users, Play, Pause, XCircle, Loader2, AlertCircle, Calendar, DollarSign, Sparkles } from 'lucide-react';

export default function RecruiterJobDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [job, setJob] = useState<JobItem | null>(null);
  const [applicantCount, setApplicantCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionId, setActionId] = useState<boolean>(false);

  const fetchJobDetails = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiClient.getJobById(id);
      setJob(res.job);
      setApplicantCount(res.applicantCount || 0);
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to fetch job requisition details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJobDetails();
  }, [fetchJobDetails]);

  const handlePublish = async () => {
    if (!id) return;
    setActionId(true);
    try {
      const res = await apiClient.publishJob(id);
      setJob(res.job);
    } catch (err: unknown) {
      alert((err as Error).message || 'Failed to publish job');
    } finally {
      setActionId(false);
    }
  };

  const handlePause = async () => {
    if (!id) return;
    setActionId(true);
    try {
      const res = await apiClient.pauseJob(id);
      setJob(res.job);
    } catch (err: unknown) {
      alert((err as Error).message || 'Failed to pause job');
    } finally {
      setActionId(false);
    }
  };

  const handleClose = async () => {
    if (!id) return;
    setActionId(true);
    try {
      const res = await apiClient.closeJob(id);
      setJob(res.job);
    } catch (err: unknown) {
      alert((err as Error).message || 'Failed to close job');
    } finally {
      setActionId(false);
    }
  };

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
              <ArrowLeft className="w-4 h-4" /> All Jobs
            </Link>
            <h1 className="font-extrabold text-base text-white tracking-tight">
              Requisition Specifications
            </h1>
          </div>

          {id && (
            <Link
              href={`/recruiter/jobs/${id}/applications`}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/20 flex items-center gap-1.5"
            >
              <Users className="w-4 h-4" /> Open Pipeline Board ({applicantCount})
            </Link>
          )}
        </header>

        <main className="flex-1 max-w-5xl mx-auto w-full p-6 space-y-8">
          
          {isLoading ? (
            <div className="py-20 text-center text-slate-400 flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
              <span className="text-sm font-semibold">Loading job details...</span>
            </div>
          ) : errorMsg || !job ? (
            <div className="p-8 rounded-3xl bg-slate-900 border border-rose-500/30 text-rose-400 text-center space-y-3">
              <AlertCircle className="w-8 h-8 mx-auto" />
              <h3 className="text-lg font-bold text-white">Requisition Not Found</h3>
              <p className="text-xs text-slate-400">{errorMsg || 'The requested job posting record could not be loaded.'}</p>
            </div>
          ) : (
            <div className="space-y-8">
              
              {/* Top Banner */}
              <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
                        {job.department}
                      </span>
                      <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        STATUS: {job.status}
                      </span>
                    </div>

                    <h1 className="text-3xl font-extrabold text-white tracking-tight">{job.title}</h1>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300 pt-1">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-accent-cyan" /> {job.location} ({job.workplaceType})
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Briefcase className="w-4 h-4 text-accent-emerald" /> {job.employmentType.replace('_', ' ')}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-amber-400" /> {job.experienceLevel}
                      </span>
                      {job.applicationDeadline && (
                        <span className="flex items-center gap-1.5 text-rose-400 font-semibold">
                          <Calendar className="w-4 h-4" /> Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {job.status === 'draft' && (
                      <button
                        disabled={actionId}
                        onClick={handlePublish}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5"
                      >
                        <Play className="w-4 h-4" /> Publish Job
                      </button>
                    )}

                    {job.status === 'published' && (
                      <button
                        disabled={actionId}
                        onClick={handlePause}
                        className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5"
                      >
                        <Pause className="w-4 h-4" /> Pause Job
                      </button>
                    )}

                    {job.status !== 'closed' && (
                      <button
                        disabled={actionId}
                        onClick={handleClose}
                        className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-400 border border-slate-700 text-xs font-bold flex items-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" /> Close Job
                      </button>
                    )}
                  </div>
                </div>

                {job.salaryRange && (job.salaryRange.min || job.salaryRange.max) && (
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Target Salary Range
                      </span>
                      <p className="text-sm font-bold text-emerald-400">
                        {job.salaryRange.currency || 'USD'} {job.salaryRange.min?.toLocaleString()} - {job.salaryRange.max?.toLocaleString()} / year
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Description & Details */}
              <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
                <h3 className="text-xl font-bold text-white">Position Description</h3>
                <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {job.description}
                </div>

                <div className="pt-4 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Required Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

        </main>
      </div>
    </ProtectedRoute>
  );
}
