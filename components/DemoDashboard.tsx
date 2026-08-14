'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import {
  Sparkles,
  Search,
  Filter,
  Users,
  Bot,
  ArrowLeft,
  Sun,
  Moon,
  ShieldAlert,
  X,
  Briefcase,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Award
} from 'lucide-react';
import { DEMO_CANDIDATES, DEMO_PRESET_PROMPTS, Candidate } from '@/lib/demo-data';

export default function DemoDashboard() {
  const { theme, setTheme } = useTheme();
  const [candidates, setCandidates] = useState<Candidate[]>(DEMO_CANDIDATES);
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiSearching, setIsAiSearching] = useState(false);

  const stages: Candidate['stage'][] = [
    'Sourced',
    'AI Screened',
    'Interviewing',
    'Assessment',
    'Hired'
  ];

  // Filtering candidates by role & search
  const filteredCandidates = candidates.filter((c) => {
    const matchesRole = selectedRole === 'All' || c.roleTag === selectedRole;
    const matchesQuery =
      searchQuery === '' ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesRole && matchesQuery;
  });

  const handleAiSearch = (query: string) => {
    setAiPrompt(query);
    setIsAiSearching(true);
    setTimeout(() => {
      const q = query.toLowerCase();
      if (q.includes('react')) {
        setCandidates(DEMO_CANDIDATES.filter((c) => c.skills.includes('React')));
        setAiResponse('Found 3 candidate profiles with senior React experience.');
      } else if (q.includes('ai') || q.includes('langchain')) {
        setCandidates(DEMO_CANDIDATES.filter((c) => c.skills.includes('LangChain') || c.roleTag === 'AI Engineer'));
        setAiResponse('Filtered top AI & Machine Learning specialists.');
      } else if (q.includes('backend') || q.includes('architect') || q.includes('7+')) {
        setCandidates(DEMO_CANDIDATES.filter((c) => c.experienceYears >= 7));
        setAiResponse('Retrieved senior backend architects with 7+ years experience.');
      } else {
        setCandidates(DEMO_CANDIDATES);
        setAiResponse(`Retrieved ${DEMO_CANDIDATES.length} candidate profiles matching prompt criteria.`);
      }
      setIsAiSearching(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      
      {/* Top Warning Banner for Demo Compliance */}
      <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-white px-4 py-2 text-center text-xs font-bold flex items-center justify-center gap-2 shadow-inner">
        <ShieldAlert className="w-4 h-4" />
        <span>
          DEMONSTRATION WORKSPACE — ALL CANDIDATE PROFILES & SCORES ARE STATIC MOCK DATA FOR MVP EVALUATION
        </span>
      </div>

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>

          <div className="h-6 w-[1px] bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-accent-cyan p-0.5">
              <div className="w-full h-full bg-slate-950 rounded-[6px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-accent-cyan" />
              </div>
            </div>
            <div>
              <h1 className="font-extrabold text-base text-white tracking-tight flex items-center gap-2">
                Recruiter Dashboard Mockup
                <span className="text-[10px] font-mono uppercase bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded border border-brand-500/30">
                  DEMO MODE
                </span>
              </h1>
              <p className="text-xs text-slate-400">HireMind AI Candidate Matching & Pipeline</p>
            </div>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          
          <div className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Active Job Requisition: Senior Full-Stack Lead
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
        
        {/* AI Hiring Agent Interaction Panel */}
        <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-brand-400 font-bold text-sm">
              <Bot className="w-5 h-5 text-accent-cyan" />
              AI Hiring Agent Console
            </div>
            <span className="text-xs text-slate-500 font-mono">Query Engine Status: Ready</span>
          </div>

          {/* Prompt Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (aiPrompt) handleAiSearch(aiPrompt);
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Ask the AI agent (e.g. Find top React candidates with Next.js)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <button
              type="submit"
              disabled={isAiSearching}
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-accent-cyan" /> Ask Agent
            </button>
          </form>

          {/* Quick Filter Buttons */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-semibold flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter presets:
            </span>
            {DEMO_PRESET_PROMPTS.map((pr, idx) => (
              <button
                key={idx}
                onClick={() => handleAiSearch(pr.prompt)}
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-brand-500 text-slate-300 hover:text-white transition-colors"
              >
                {pr.label}
              </button>
            ))}
            <button
              onClick={() => {
                setCandidates(DEMO_CANDIDATES);
                setAiResponse(null);
                setAiPrompt('');
                setSelectedRole('All');
                setSearchQuery('');
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              Reset Filters
            </button>
          </div>

          {/* AI Response Output */}
          {aiResponse && (
            <div className="p-3 rounded-xl bg-brand-950/60 border border-brand-900 text-xs font-semibold text-brand-300 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {aiResponse}
              </span>
              <span className="text-[10px] font-mono uppercase bg-brand-900 px-2 py-0.5 rounded text-brand-200">
                Local Match Engine
              </span>
            </div>
          )}
        </div>

        {/* Candidate Pipeline Kanban / Stage Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-brand-400" />
              Candidate Pipeline ({filteredCandidates.length} Candidates)
            </h2>

            {/* Role Filter Tabs */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              {['All', 'Senior Full Stack', 'AI Engineer', 'Product Designer'].map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                    selectedRole === role
                      ? 'bg-brand-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Pipeline Stage Columns */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {stages.map((stage) => {
              const stageCandidates = filteredCandidates.filter((c) => c.stage === stage);
              return (
                <div
                  key={stage}
                  className="rounded-2xl bg-slate-950 border border-slate-800 p-4 flex flex-col min-h-[450px]"
                >
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                      {stage}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[11px] font-mono text-slate-400">
                      {stageCandidates.length}
                    </span>
                  </div>

                  <div className="flex-1 space-y-3">
                    {stageCandidates.length === 0 ? (
                      <div className="h-32 flex items-center justify-center text-xs text-slate-600 italic">
                        No candidates in {stage}
                      </div>
                    ) : (
                      stageCandidates.map((candidate) => (
                        <div
                          key={candidate.id}
                          onClick={() => setSelectedCandidate(candidate)}
                          className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500 cursor-pointer transition-all hover:shadow-lg space-y-2 group relative"
                        >
                          {/* DEMO Tag */}
                          <span className="absolute top-2 right-2 text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                            DEMO
                          </span>

                          <div className="flex items-center gap-2.5">
                            <img
                              src={candidate.avatar}
                              alt={candidate.name}
                              className="w-8 h-8 rounded-full object-cover border border-brand-500/30"
                            />
                            <div className="overflow-hidden">
                              <h4 className="text-xs font-bold text-white group-hover:text-brand-400 transition-colors truncate">
                                {candidate.name}
                              </h4>
                              <p className="text-[10px] text-slate-400 truncate">
                                {candidate.title}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800/80">
                            <span className="text-slate-500 font-medium">Match</span>
                            <span className="font-extrabold text-emerald-400 font-mono">
                              {candidate.matchScore}%
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {candidate.skills.slice(0, 2).map((sk, idx) => (
                              <span
                                key={idx}
                                className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Candidate Detail Modal / Drawer */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            <button
              onClick={() => setSelectedCandidate(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full w-fit border border-amber-500/20">
              <ShieldAlert className="w-4 h-4" /> DEMONSTRATION DATA RECORD
            </div>

            <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
              <img
                src={selectedCandidate.avatar}
                alt={selectedCandidate.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-500/50"
              />
              <div>
                <h3 className="text-xl font-extrabold text-white">{selectedCandidate.name}</h3>
                <p className="text-xs font-semibold text-brand-400 flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5" /> {selectedCandidate.title}
                </p>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" /> {selectedCandidate.location}
                </p>
              </div>
            </div>

            {/* Candidate Stats Grid */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold">AI Match</span>
                <div className="text-xl font-extrabold text-emerald-400 font-mono">
                  {selectedCandidate.matchScore}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Experience</span>
                <div className="text-xl font-extrabold text-white font-mono">
                  {selectedCandidate.experienceYears} Yrs
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Current Stage</span>
                <div className="text-xs font-extrabold text-brand-400 mt-1">
                  {selectedCandidate.stage}
                </div>
              </div>
            </div>

            {/* AI Reasoning */}
            <div className="p-4 rounded-xl bg-brand-950/40 border border-brand-900/60 space-y-1">
              <span className="text-xs font-bold text-brand-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-accent-cyan" /> AI Candidate Evaluation Rationale
              </span>
              <p className="text-xs text-slate-300 leading-relaxed italic">
                &quot;{selectedCandidate.aiReasoning}&quot;
              </p>
            </div>

            {/* Skills & Gap Analysis */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-brand-500" /> Extracted Competencies
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedCandidate.skills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 text-xs font-medium text-slate-200 border border-slate-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/20 space-y-2">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Core Strengths
                </span>
                <ul className="text-xs space-y-1 text-slate-300">
                  {selectedCandidate.strengths.map((st, idx) => (
                    <li key={idx}>• {st}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/20 space-y-2">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Skill Gap Analysis
                </span>
                <ul className="text-xs space-y-1 text-slate-300">
                  {selectedCandidate.skillGaps.map((sg, idx) => (
                    <li key={idx}>• {sg}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">ID: {selectedCandidate.id}</span>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="px-5 py-2 rounded-xl bg-brand-600 text-white font-semibold text-xs"
              >
                Close View
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
