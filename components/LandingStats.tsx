'use client';

import React from 'react';
import { Target, SearchCheck, GitMerge, LineChart } from 'lucide-react';

export default function LandingStats() {
  const stats = [
    {
      icon: Target,
      title: 'AI-Powered Matching',
      metric: 'Vector Search',
      description: 'Contextual candidate capability scoring beyond simple keywords',
      color: 'text-brand-500',
      bgColor: 'bg-brand-500/10',
      borderColor: 'border-brand-500/20'
    },
    {
      icon: SearchCheck,
      title: 'Intelligent Screening',
      metric: 'Automated Parsing',
      description: 'Deep resume skill extractions with explainable evidence snippets',
      color: 'text-accent-cyan',
      bgColor: 'bg-accent-cyan/10',
      borderColor: 'border-accent-cyan/20'
    },
    {
      icon: GitMerge,
      title: 'Structured Hiring Workflow',
      metric: 'End-to-End Pipeline',
      description: 'Standardized candidate evaluation stages from sourcing to offer',
      color: 'text-accent-violet',
      bgColor: 'bg-accent-violet/10',
      borderColor: 'border-accent-violet/20'
    },
    {
      icon: LineChart,
      title: 'Data-Driven Decisions',
      metric: 'Objective Analytics',
      description: 'Unbiased talent evaluation metrics backed by skill gap insights',
      color: 'text-accent-emerald',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20'
    }
  ];

  return (
    <section className="py-12 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-xs uppercase tracking-widest font-bold text-brand-600 dark:text-brand-400">
            Platform Capabilities
          </h2>
          <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">
            Engineered for Modern Talent Acquisition
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div
                key={idx}
                className={`p-6 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border ${item.borderColor} hover:border-brand-500/40 transition-all hover:shadow-lg hover:-translate-y-0.5 group`}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-xl ${item.bgColor} flex items-center justify-center`}>
                    <IconComponent className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Feature
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <div className="mt-2">
                  <div className="text-sm font-extrabold text-brand-600 dark:text-brand-400 font-mono mb-1">
                    {item.metric}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
