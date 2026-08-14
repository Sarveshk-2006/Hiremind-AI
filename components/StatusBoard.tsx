'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, CheckCircle2, Clock, Cpu, Server, Layout, ArrowLeft, ExternalLink, Sparkles } from 'lucide-react';

export default function StatusBoard() {
  const services = [
    {
      name: 'Frontend Core Application',
      category: 'User Interface & Routing',
      status: 'Operational',
      statusColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      icon: Layout,
      note: 'Next.js App Router, Tailwind CSS, Responsive Design System operational.'
    },
    {
      name: 'Backend ATS Services',
      category: 'API & Storage Layer',
      status: 'Coming in next development phase',
      statusColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      icon: Server,
      note: 'FastAPI / Python backend integration scheduled for Phase 2.'
    },
    {
      name: 'AI Intelligence Services',
      category: 'Vector Search & LLM Reasoning',
      status: 'Coming in next development phase',
      statusColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      icon: Cpu,
      note: 'Vector embeddings, LLM agent pipelines scheduled for Phase 2.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      
      {/* Top Bar */}
      <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Return to HireMind AI Home
        </Link>
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent-cyan" />
          <span className="font-bold text-sm text-white">HireMind AI System Monitor</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-16 space-y-10">
        
        {/* Banner */}
        <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden space-y-4">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" /> Transparency Report
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            HireMind AI Platform Status
          </h1>

          <p className="text-xl font-semibold text-emerald-400 font-mono">
            &quot;Platform foundation deployed successfully.&quot;
          </p>

          <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
            This status page provides an unvarnished operational overview of the HireMind AI hackathon submission build.
          </p>
        </div>

        {/* Operational Status Grid */}
        <div className="space-y-4">
          <h2 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 px-1">
            System Component Status
          </h2>

          <div className="space-y-4">
            {services.map((svc, idx) => {
              const IconComp = svc.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-brand-400 flex-shrink-0">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{svc.name}</h3>
                      <p className="text-xs text-slate-400 mb-1">{svc.category}</p>
                      <p className="text-xs text-slate-500 italic">{svc.note}</p>
                    </div>
                  </div>

                  <div className={`px-4 py-2 rounded-xl text-xs font-extrabold border ${svc.statusColor} flex items-center gap-2 self-start sm:self-center flex-shrink-0`}>
                    {svc.status === 'Operational' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-400" />
                    )}
                    {svc.status}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Architectural Context */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 space-y-3">
          <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
            Engineering Philosophy
          </h3>
          <p className="leading-relaxed">
            In accordance with hackathon submission guidelines, HireMind AI provides a functional Next.js MVP foundation. Fake backend API endpoints, hardcoded mock authentication servers, and fabricated production metrics are intentionally omitted.
          </p>
          <div className="pt-2 flex items-center gap-4 text-[11px] text-brand-400 font-mono">
            <Link href="/demo" className="hover:underline flex items-center gap-1">
              Explore /demo workspace <ExternalLink className="w-3 h-3" />
            </Link>
            <Link href="/" className="hover:underline flex items-center gap-1">
              Visit Landing Page <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        HireMind AI Status Dashboard • Hackathon MVP Foundation Build
      </footer>
    </div>
  );
}
