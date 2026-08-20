'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { apiClient, CandidateMatchItem, JobItem } from '@/lib/api-client';
import {
  ArrowLeft,
  Sparkles,
  Award,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
  Filter,
  Layers,
  HelpCircle,
  X,
  FileText,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';

export default function RecruiterJobMatchesPage() {
  const params = useParams();
  const jobId = params.id as string;

  const [job, setJob] = useState<JobItem | null>(null);
  const [matches, setMatches] = useState<CandidateMatchItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [minScoreFilter, setMinScoreFilter] = useState<number>(0);

  // Modals state
  const [selectedMatchForExplanation, setSelectedMatchForExplanation] = useState<CandidateMatchItem | null>(null);
  const [comparisonSelectedIds, setComparisonSelectedIds] = useState<string[]>([]);
  const [showComparisonModal, setShowComparisonModal] = useState(false);

  // Review Notes State
  const [editingNotesMatchId, setEditingNotesMatchId] = useState<string | null>(null);
  const [noteInputText, setNoteInputText] = useState('');

  const fetchJobAndMatches = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [jobRes, matchesRes] = await Promise.all([
        apiClient.getJobById(jobId),
        apiClient.getJobMatches(jobId),
      ]);
      setJob(jobRes.job);
      setMatches(matchesRes.matches);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to load candidate match intelligence.');
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    if (jobId) {
      fetchJobAndMatches();
    }
  }, [jobId, fetchJobAndMatches]);

  const handleRunAnalysis = async (forceRecalculate = false) => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const res = await apiClient.analyzeJobMatches(jobId, forceRecalculate);
      setMatches(res.matches);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to execute candidate matching analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleCompare = (matchId: string) => {
    setComparisonSelectedIds((prev) => {
      if (prev.includes(matchId)) {
        return prev.filter((id) => id !== matchId);
      }
      if (prev.length >= 3) {
        alert('You can select a maximum of 3 candidates for side-by-side comparison.');
        return prev;
      }
      return [...prev, matchId];
    });
  };

  const handleSaveNotes = async (match: CandidateMatchItem) => {
    const candidateId = typeof match.candidateId === 'object' ? match.candidateId._id : match.candidateId;
    try {
      await apiClient.updateCandidateMatchNotes(jobId, candidateId, noteInputText);
      setMatches((prev) =>
        prev.map((m) => (m.id === match.id ? { ...m, reviewNotes: noteInputText } : m))
      );
      setEditingNotesMatchId(null);
    } catch (err) {
      alert(`Failed to save review notes: ${(err as Error).message}`);
    }
  };

  // Filtered candidate matches
  const filteredMatches = matches.filter((m) => {
    const candObj = typeof m.candidateId === 'object' ? m.candidateId : null;
    const fullName = candObj ? `${candObj.firstName} ${candObj.lastName}`.toLowerCase() : '';
    const email = candObj ? candObj.email.toLowerCase() : '';
    const query = searchQuery.toLowerCase();

    const matchesSearch = fullName.includes(query) || email.includes(query);
    const matchesCategory = categoryFilter === 'all' || m.recommendations === categoryFilter;
    const matchesScore = m.overallScore >= minScoreFilter;

    return matchesSearch && matchesCategory && matchesScore;
  });

  // Aggregated Summary Stats
  const totalAnalyzed = matches.length;
  const avgScore = totalAnalyzed > 0 ? Math.round(matches.reduce((acc, curr) => acc + curr.overallScore, 0) / totalAnalyzed) : 0;
  const strongMatchesCount = matches.filter((m) => m.recommendations === 'Strong Match').length;
  const needsReviewCount = matches.filter((m) => m.recommendations === 'Needs Review').length;
  const lastCalculatedAt = matches.length > 0 ? new Date(matches[0].calculatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A';

  const comparedMatches = matches.filter((m) => comparisonSelectedIds.includes(m.id));

  return (
    <ProtectedRoute allowedRoles={['recruiter', 'hiring_manager', 'admin']}>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
        
        {/* Navigation Header */}
        <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <Link
              href={`/recruiter/jobs/${jobId}/applications`}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Applications Kanban
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-400" />
                <h1 className="font-extrabold text-base text-white tracking-tight">
                  Explainable AI Candidate Matching
                </h1>
              </div>
              <p className="text-xs text-slate-400">
                Job Requisition: <span className="text-slate-200 font-semibold">{job?.title || 'Loading...'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {comparisonSelectedIds.length > 0 && (
              <button
                onClick={() => setShowComparisonModal(true)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-all"
              >
                <Layers className="w-4 h-4" /> Compare ({comparisonSelectedIds.length}) Candidates
              </button>
            )}

            <button
              onClick={() => handleRunAnalysis(true)}
              disabled={isAnalyzing}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-cyan hover:from-brand-500 hover:to-cyan-400 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-all disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Analyzing Candidates...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" /> Analyze Candidates
                </>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto w-full p-6 space-y-6">
          
          {/* Executive Dashboard Summary Header */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-brand-500/10 text-brand-400 border border-brand-500/30">
                  RECRUITER MATCH INTELLIGENCE DASHBOARD
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Candidate Fit Analysis — {job?.title}
                </h2>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Last Calculated</span>
                <p className="text-xs text-slate-300 font-bold">{lastCalculatedAt}</p>
              </div>
            </div>

            {/* Aggregated KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">Total Analyzed</span>
                <div className="text-2xl font-black text-white">{totalAnalyzed}</div>
                <p className="text-[10px] text-slate-500">Applicants evaluated</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-brand-400">Average Fit Score</span>
                <div className="text-2xl font-black text-brand-400">{avgScore}%</div>
                <p className="text-[10px] text-slate-500">Weighted 6-dimension score</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-emerald-400">Strong Matches</span>
                <div className="text-2xl font-black text-emerald-400">{strongMatchesCount}</div>
                <p className="text-[10px] text-slate-500">Score &ge; 80%</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-amber-400">Needs Review</span>
                <div className="text-2xl font-black text-amber-400">{needsReviewCount}</div>
                <p className="text-[10px] text-slate-500">Gaps or low coverage</p>
              </div>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search candidate name or email..."
                className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Filter className="w-3.5 h-3.5" />
                <span>Recommendation:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-slate-950 text-slate-200 border border-slate-800 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                >
                  <option value="all">All Recommendations</option>
                  <option value="Strong Match">Strong Match</option>
                  <option value="Potential Match">Potential Match</option>
                  <option value="Needs Review">Needs Review</option>
                </select>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Min Score:</span>
                <select
                  value={minScoreFilter}
                  onChange={(e) => setMinScoreFilter(Number(e.target.value))}
                  className="bg-slate-950 text-slate-200 border border-slate-800 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                >
                  <option value={0}>All Scores (0%+)</option>
                  <option value={60}>60% +</option>
                  <option value={80}>80% +</option>
                </select>
              </div>
            </div>
          </div>

          {/* Candidate Match List */}
          {isLoading ? (
            <div className="py-24 text-center text-slate-400 flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
              <span className="text-sm font-semibold">Evaluating Candidate Intelligence & Matching Metrics...</span>
            </div>
          ) : errorMsg ? (
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
              <p className="text-sm text-slate-300">{errorMsg}</p>
            </div>
          ) : filteredMatches.length === 0 ? (
            <div className="p-16 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-4">
              <Sparkles className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-white">No Candidate Matches Found</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Click &quot;Analyze Candidates&quot; above to evaluate applicant resume intelligence against this job requisition.
              </p>
              <button
                onClick={() => handleRunAnalysis(true)}
                className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs"
              >
                Run Match Analysis
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMatches.map((match) => {
                const cand = typeof match.candidateId === 'object' ? match.candidateId : null;
                const candidateName = cand ? `${cand.firstName} ${cand.lastName}` : 'Candidate';
                const candidateEmail = cand ? cand.email : '';
                const isCompared = comparisonSelectedIds.includes(match.id);

                return (
                  <div
                    key={match.id}
                    className={`p-6 rounded-3xl bg-slate-900 border transition-all ${
                      isCompared ? 'border-purple-500/60 ring-1 ring-purple-500/30' : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
                      
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isCompared}
                          onChange={() => handleToggleCompare(match.id)}
                          className="w-4 h-4 rounded text-purple-600 bg-slate-950 border-slate-700 focus:ring-0 cursor-pointer"
                          title="Select candidate for comparison"
                        />

                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-white">{candidateName}</h3>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                                match.recommendations === 'Strong Match'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                  : match.recommendations === 'Potential Match'
                                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                                  : 'bg-slate-800 text-slate-300 border border-slate-700'
                              }`}
                            >
                              {match.recommendations}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">{candidateEmail}</p>
                        </div>
                      </div>

                      {/* Overall Score Circle & Confidence Badge */}
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">Data Confidence</span>
                          <span className="text-xs font-bold text-slate-300">{match.confidence}%</span>
                        </div>

                        <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-center min-w-[90px]">
                          <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Overall Fit</span>
                          <span
                            className={`text-2xl font-black ${
                              match.overallScore >= 80 ? 'text-emerald-400' : match.overallScore >= 60 ? 'text-amber-400' : 'text-slate-400'
                            }`}
                          >
                            {match.overallScore}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 6-Dimension Score Breakdown */}
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-3 py-4 border-b border-slate-800">
                      <div>
                        <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                          <span>Tech Skills</span>
                          <span className="text-white">{match.skillScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-500 rounded-full" style={{ width: `${match.skillScore}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                          <span>Experience</span>
                          <span className="text-white">{match.experienceScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-500 rounded-full" style={{ width: `${match.experienceScore}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                          <span>Required</span>
                          <span className="text-white">{match.requiredSkillScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${match.requiredSkillScore}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                          <span>Projects</span>
                          <span className="text-white">{match.projectEvidenceScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${match.projectEvidenceScore}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                          <span>Education</span>
                          <span className="text-white">{match.educationCertificationScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full" style={{ width: `${match.educationCertificationScore}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                          <span>Role Alignment</span>
                          <span className="text-white">{match.roleAlignmentScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${match.roleAlignmentScore}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Matched & Missing Skills Quick Badges */}
                    <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2 flex-wrap max-w-2xl">
                        {match.matchedSkills.slice(0, 4).map((s, idx) => (
                          <span key={idx} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {s.normalizedSkill}
                          </span>
                        ))}
                        {match.missingSkills.slice(0, 3).map((s, idx) => (
                          <span key={idx} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/20 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 text-rose-400" /> {s.normalizedSkill}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setEditingNotesMatchId(match.id);
                            setNoteInputText(match.reviewNotes || '');
                          }}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                          title="Add recruiter review notes"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          {match.reviewNotes ? 'Edit Notes' : 'Add Note'}
                        </button>

                        <button
                          onClick={() => setSelectedMatchForExplanation(match)}
                          className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                        >
                          <HelpCircle className="w-4 h-4" /> Why This Match?
                        </button>
                      </div>
                    </div>

                    {/* Review Notes Preview */}
                    {match.reviewNotes && editingNotesMatchId !== match.id && (
                      <div className="mt-3 p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs text-slate-300">
                        <span className="font-bold text-slate-400 uppercase text-[10px] block">Recruiter Review Note:</span>
                        {match.reviewNotes}
                      </div>
                    )}

                    {/* Review Notes Input Inline Box */}
                    {editingNotesMatchId === match.id && (
                      <div className="mt-3 p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                        <textarea
                          value={noteInputText}
                          onChange={(e) => setNoteInputText(e.target.value)}
                          placeholder="Enter internal recruiter notes for this candidate evaluation..."
                          className="w-full h-16 p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setEditingNotesMatchId(null)}
                            className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSaveNotes(match)}
                            className="px-3 py-1 rounded-lg bg-brand-600 text-white font-bold text-xs"
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}

        </main>

        {/* 1. EXPLANATION MODAL ("Why this match?") */}
        {selectedMatchForExplanation && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-brand-500/10 text-brand-400 border border-brand-500/30">
                    EXPLAINABLE AI CANDIDATE EVALUATION
                  </span>
                  <h3 className="text-xl font-black text-white mt-1">
                    Why This Candidate Matches — {selectedMatchForExplanation.overallScore}% Fit
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedMatchForExplanation(null)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Rationale Explanation */}
              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Evaluation Rationale</h4>
                <p className="text-xs text-slate-300 leading-relaxed p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  {selectedMatchForExplanation.explanation}
                </p>
              </div>

              {/* Verified Evidence */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Extracted Evidence
                </h4>
                <div className="space-y-2">
                  {selectedMatchForExplanation.experienceEvidence.map((ev, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                      <Briefcase className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                      <span>{ev}</span>
                    </div>
                  ))}
                  {selectedMatchForExplanation.projectEvidence.map((ev, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                      <FileText className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span>{ev}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skill Gaps & Concerns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-400" /> Skill Gaps
                  </h4>
                  <div className="space-y-2">
                    {selectedMatchForExplanation.skillGaps.map((gap, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                        {gap}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-rose-400" /> Potential Concerns
                  </h4>
                  <div className="space-y-2">
                    {selectedMatchForExplanation.concerns.length > 0 ? (
                      selectedMatchForExplanation.concerns.map((c, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                          {c}
                        </div>
                      ))
                    ) : (
                      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-500">
                        No critical evidence-backed concerns flagged.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 text-right">
                <button
                  onClick={() => setSelectedMatchForExplanation(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
                >
                  Close Explanation
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. CANDIDATE COMPARISON MODAL */}
        {showComparisonModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-400" />
                  <h3 className="text-xl font-black text-white">
                    Side-by-Side Candidate Comparison
                  </h3>
                </div>
                <button
                  onClick={() => setShowComparisonModal(false)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {comparedMatches.map((m) => {
                  const cand = typeof m.candidateId === 'object' ? m.candidateId : null;
                  const name = cand ? `${cand.firstName} ${cand.lastName}` : 'Candidate';

                  return (
                    <div key={m.id} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-purple-400 tracking-wider">Candidate</span>
                        <h4 className="text-base font-bold text-white">{name}</h4>
                        <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-brand-500/10 text-brand-400 border border-brand-500/30">
                          {m.recommendations}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900 text-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Overall Fit</span>
                        <div className="text-2xl font-black text-brand-400">{m.overallScore}%</div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between text-slate-400">
                          <span>Technical Skills:</span>
                          <span className="font-bold text-white">{m.skillScore}%</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Experience:</span>
                          <span className="font-bold text-white">{m.experienceScore}%</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Required Skills:</span>
                          <span className="font-bold text-white">{m.requiredSkillScore}%</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Projects:</span>
                          <span className="font-bold text-white">{m.projectEvidenceScore}%</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Confidence:</span>
                          <span className="font-bold text-white">{m.confidence}%</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-400">Top Strengths:</span>
                        <ul className="text-[11px] text-slate-300 space-y-1">
                          {m.strengths.slice(0, 2).map((str, idx) => (
                            <li key={idx}>• {str}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-800 text-right">
                <button
                  onClick={() => setShowComparisonModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
                >
                  Close Comparison
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}
