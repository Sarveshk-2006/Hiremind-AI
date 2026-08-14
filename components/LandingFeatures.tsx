'use client';

import React from 'react';
import { FileText, Cpu, Bot, Mic, BarChart3, PieChart, CheckCircle2 } from 'lucide-react';

export default function LandingFeatures() {
  const features = [
    {
      icon: FileText,
      title: 'AI Resume Intelligence',
      description: 'Extracts technical competencies, experience depth, and career progression with contextual semantic parsing.',
      badge: 'Parsing Engine',
      points: ['Multi-format PDF/Docx support', 'Skill entity extraction', 'Work history validation']
    },
    {
      icon: Cpu,
      title: 'Explainable Candidate Matching',
      description: 'Provides transparent rationale and clear percentage breakdown behind every candidate recommendation.',
      badge: 'Reasoning Engine',
      points: ['Transparent match scoring', 'Evidence-backed evaluation', 'Role criteria alignment']
    },
    {
      icon: Bot,
      title: 'AI Hiring Agent',
      description: 'Autonomous assistant responding to natural language queries to discover and rank top talent instantly.',
      badge: 'Autonomous Agent',
      points: ['Natural language queries', 'Instant candidate filtering', 'Custom talent recommendations']
    },
    {
      icon: Mic,
      title: 'Interview Copilot',
      description: 'Generates tailored candidate interview questions, scorecards, and live assessment guides.',
      badge: 'Copilot',
      points: ['Role-specific question sets', 'Technical evaluation guides', 'Real-time scorecard logging']
    },
    {
      icon: BarChart3,
      title: 'Skill Gap Analysis',
      description: 'Highlights exact skill matches alongside missing competencies to guide upskilling and interview focus.',
      badge: 'Skill Analytics',
      points: ['Required vs actual skills', 'Up-skilling recommendations', 'Team gap coverage']
    },
    {
      icon: PieChart,
      title: 'Hiring Analytics',
      description: 'Comprehensive operational reporting on pipeline velocity, candidate quality, and stage conversion.',
      badge: 'Metrics Engine',
      points: ['Pipeline velocity metrics', 'Stage bottleneck detection', 'Data-driven hiring reports']
    }
  ];

  return (
    <section id="features" className="py-24 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider">
            Enterprise Feature Suite
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Intelligent Tools for High-Velocity Recruiting
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">
            HireMind AI combines advanced LLM reasoning, vector matching, and structured workflows into one seamless recruiting suite.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div
                key={idx}
                className="group relative p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-brand-500/50 dark:hover:border-brand-500/50 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-600/10 to-accent-cyan/10 border border-brand-500/20 flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700/60">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                  {item.points.map((pt, pIdx) => (
                    <div key={pIdx} className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
