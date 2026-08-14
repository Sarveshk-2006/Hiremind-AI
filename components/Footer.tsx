'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 py-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800/80">
          
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-accent-cyan p-0.5">
                <div className="w-full h-full bg-slate-950 rounded-[6px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-accent-cyan" />
                </div>
              </div>
              <span className="font-bold text-xl text-white tracking-tight">
                HireMind <span className="text-brand-400">AI</span>
              </span>
            </div>

            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              AI-powered recruitment intelligence platform.
            </p>
            <p className="text-xs text-slate-500">
              Transforming talent acquisition with explainable candidate scoring and intelligent workflow orchestration.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Platform Navigation
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#product" className="hover:text-white transition-colors">
                  Product Overview
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  AI Features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">
                  Hiring Pipeline
                </a>
              </li>
              <li>
                <Link href="/demo" className="hover:text-white transition-colors">
                  Recruiter Workspace Demo
                </Link>
              </li>
              <li>
                <Link href="/status" className="hover:text-white transition-colors text-emerald-400">
                  System Status Board
                </Link>
              </li>
            </ul>
          </div>

          {/* Hackathon Submission Meta */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Submission Metadata
            </h4>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
              <div className="font-semibold text-slate-300">Problem Statement: PS-2</div>
              <div className="text-slate-400">AI-Powered Recruitment & ATS</div>
              <div className="text-[11px] font-mono text-emerald-400 pt-1">
                • MVP Foundation Build v1.0
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} HireMind AI. All rights reserved.</p>
          <p className="font-mono text-[11px]">
            Clean Architecture • Deployable Next.js Foundation
          </p>
        </div>

      </div>
    </footer>
  );
}
