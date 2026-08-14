'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import { DEMO_CANDIDATES, Candidate } from '@/lib/demo-data';
import { Award, CheckCircle2, AlertTriangle, Cpu, Sparkles, MapPin, Briefcase } from 'lucide-react';

export default function CandidateIntel() {
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate>(DEMO_CANDIDATES[0]);

  return (
    <section className="py-24 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-cyan/10 text-accent-cyan text-xs font-bold uppercase tracking-wider">
            Explainable AI Scoring
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Candidate Intelligence Deep Dive
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">
            No black-box scores. HireMind AI breaks down match scores into verifiable strengths, technical skills, and skill gap analysis.
          </p>
        </div>

        {/* Candidate Selector Tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {DEMO_CANDIDATES.slice(0, 4).map((cand) => (
            <button
              key={cand.id}
              onClick={() => setSelectedCandidate(cand)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 ${
                selectedCandidate.id === cand.id
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20 scale-105'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <img src={cand.avatar} alt={cand.name} className="w-5 h-5 rounded-full object-cover" />
              {cand.name}
              <span className="px-1.5 py-0.5 rounded bg-white/20 text-[10px] font-mono">
                {cand.matchScore}%
              </span>
            </button>
          ))}
        </div>

        {/* Main Intel Showcase Card */}
        <div className="max-w-4xl mx-auto rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-8 shadow-xl relative overflow-hidden">
          
          {/* DEMO DATA Banner */}
          <div className="absolute top-4 right-4 text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
            DEMONSTRATION DATA
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Candidate Profile & Match Score */}
            <div className="space-y-6 lg:border-r lg:border-slate-200 dark:lg:border-slate-800 lg:pr-6">
              <div className="flex items-center gap-4">
                <img
                  src={selectedCandidate.avatar}
                  alt={selectedCandidate.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-500/30 shadow-md"
                />
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {selectedCandidate.name}
                  </h3>
                  <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 flex items-center gap-1 mt-0.5">
                    <Briefcase className="w-3.5 h-3.5" />
                    {selectedCandidate.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {selectedCandidate.location}
                  </p>
                </div>
              </div>

              {/* Match Score Display */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  AI Match Score
                </span>
                <div className="text-4xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight flex items-center justify-center gap-2">
                  <Sparkles className="w-6 h-6 text-emerald-500" />
                  {selectedCandidate.matchScore}%
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${selectedCandidate.matchScore}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {selectedCandidate.experienceYears} Years Experience • {selectedCandidate.roleTag}
                </p>
              </div>

              {/* Explainable Reasoning */}
              <div className="p-4 rounded-xl bg-brand-50/50 dark:bg-brand-950/30 border border-brand-200/50 dark:border-brand-900/50 space-y-1.5">
                <span className="text-xs font-bold text-brand-700 dark:text-brand-300 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" /> Explainable AI Rationale
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic">
                  &quot;{selectedCandidate.aiReasoning}&quot;
                </p>
              </div>
            </div>

            {/* Right Columns: Skills, Strengths, Skill Gaps */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Skills */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-brand-500" /> Verified Technical Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedCandidate.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 shadow-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* Strengths */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/20 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Core Strengths
                  </h4>
                  <ul className="space-y-2">
                    {selectedCandidate.strengths.map((str, idx) => (
                      <li key={idx} className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {str}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Skill Gaps */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-500/20 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> Skill Gap Analysis
                  </h4>
                  <ul className="space-y-2">
                    {selectedCandidate.skillGaps.map((gap, idx) => (
                      <li key={idx} className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        {gap}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
