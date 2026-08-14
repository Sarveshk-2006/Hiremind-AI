'use client';

import React from 'react';
import { FileUp, BrainCircuit, Target, Video, ClipboardCheck, UserCheck, ArrowRight } from 'lucide-react';

export default function LandingWorkflow() {
  const steps = [
    {
      num: '01',
      title: 'Resume',
      subtitle: 'Upload & Parse',
      description: 'PDF, Word, or LinkedIn profiles uploaded into system.',
      icon: FileUp,
      color: 'from-blue-500 to-indigo-600',
    },
    {
      num: '02',
      title: 'AI Analysis',
      subtitle: 'Semantic Extraction',
      description: 'LLM extracts skills, depth of experience, & achievements.',
      icon: BrainCircuit,
      color: 'from-brand-500 to-accent-cyan',
    },
    {
      num: '03',
      title: 'Candidate Matching',
      subtitle: 'Vector Scoring',
      description: 'Explainable AI ranks candidates against job requirements.',
      icon: Target,
      color: 'from-accent-cyan to-accent-violet',
    },
    {
      num: '04',
      title: 'Interview',
      subtitle: 'Copilot Guided',
      description: 'Tailored interview questions & live technical guides.',
      icon: Video,
      color: 'from-accent-violet to-purple-600',
    },
    {
      num: '05',
      title: 'Assessment',
      subtitle: 'Skill Gap Review',
      description: 'Objective candidate scorecards & gap analysis.',
      icon: ClipboardCheck,
      color: 'from-amber-500 to-emerald-500',
    },
    {
      num: '06',
      title: 'Hire',
      subtitle: 'Data-Driven Decision',
      description: 'Confident data-backed offer extension.',
      icon: UserCheck,
      color: 'from-emerald-500 to-teal-600',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-violet/10 text-accent-violet text-xs font-bold uppercase tracking-wider">
            Automated Hiring Pipeline
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How HireMind AI Works
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">
            From raw resume ingestion to final candidate offer, experience a streamlined, intelligent hiring workflow.
          </p>
        </div>

        {/* Desktop Pipeline Visual */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 relative">
          {steps.map((step, idx) => {
            const IconComp = step.icon;
            return (
              <div key={idx} className="relative flex flex-col group">
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/70 dark:border-slate-800/80 hover:border-brand-500/50 transition-all duration-300 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 font-mono">
                        {step.num}
                      </span>
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${step.color} flex items-center justify-center text-white shadow-sm`}>
                        <IconComp className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 mb-2">
                      {step.subtitle}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* Arrow connector for large screens */}
                {idx < steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-3 -translate-y-1/2 z-20 text-slate-300 dark:text-slate-700">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
