'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, Shield, FileText, Cpu, CheckCircle2, UserCheck, Layers } from 'lucide-react';

export default function LandingHero() {
  return (
    <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors">
      {/* Background Gradients & Glow Effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-brand-600/20 via-indigo-500/20 to-cyan-500/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-brand-500/10 blur-[90px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/5 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 shadow-sm text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
            </span>
            <span className="text-brand-600 dark:text-brand-400 font-bold">HireMind AI</span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span>Evidence-backed recruiting intelligence.</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Evidence-Backed Recruiting Intelligence for{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-600 via-indigo-500 to-cyan-500">
              Modern Hiring Teams
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal">
            HireMind AI transforms candidate evaluation with real resume parsing, transparent Gemini match scores, and a complete recruiter intelligence workspace.
          </p>

          {/* Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 text-white font-semibold text-base shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 transition-all flex items-center justify-center gap-2.5 group"
            >
              <Sparkles className="w-5 h-5 text-cyan-300" />
              Get Started Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/demo"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-base border border-slate-200 dark:border-slate-800 shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Cpu className="w-4 h-4 text-brand-500" />
              View Interactive Demo
            </Link>
          </div>

          {/* Visual Workflow Stepper */}
          <div className="pt-10 max-w-4xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">
              Visual Intelligence Pipeline
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xl">
              
              <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                <FileText className="w-5 h-5 text-brand-500 mb-1.5" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">1. Resume</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">PDF/DOCX Upload</span>
              </div>

              <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                <Cpu className="w-5 h-5 text-indigo-500 mb-1.5" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">2. AI Intelligence</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Gemini Extraction</span>
              </div>

              <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                <Shield className="w-5 h-5 text-cyan-500 mb-1.5" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">3. Explainable Match</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Grounded Scoring</span>
              </div>

              <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                <UserCheck className="w-5 h-5 text-emerald-500 mb-1.5" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">4. Candidate Workspace</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Evidence Review</span>
              </div>

              <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 col-span-2 sm:col-span-1">
                <Layers className="w-5 h-5 text-amber-500 mb-1.5" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">5. Hiring Pipeline</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">7-Stage ATS</span>
              </div>

            </div>
          </div>

          {/* AI Transparency Callout */}
          <div className="pt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>AI assists recruiter evaluation. It does not make hiring decisions.</span>
          </div>

        </div>
      </div>
    </section>
  );
}
