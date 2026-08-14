'use client';

/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import { Bot, User, Sparkles, Send, ArrowUpRight, Search, ShieldAlert } from 'lucide-react';
import { DEMO_CANDIDATES, DEMO_PRESET_PROMPTS, Candidate } from '@/lib/demo-data';

export default function AgentShowcase() {
  const [activePrompt, setActivePrompt] = useState('Find my top React candidates.');
  const [isProcessing, setIsProcessing] = useState(false);
  const [filteredCandidates, setFilteredCandidates] = useState<Candidate[]>(
    DEMO_CANDIDATES.filter((c) => c.skills.includes('React')).slice(0, 3)
  );
  const [aiMessage, setAiMessage] = useState('3 strong matches found based on React experience and system architecture skills.');

  const handleSendPrompt = (promptText: string) => {
    setActivePrompt(promptText);
    setIsProcessing(true);

    setTimeout(() => {
      const lower = promptText.toLowerCase();
      let results = DEMO_CANDIDATES;

      if (lower.includes('react')) {
        results = DEMO_CANDIDATES.filter((c) => c.skills.includes('React'));
        setAiMessage(`${results.length} strong matches found with deep React expertise.`);
      } else if (lower.includes('ai') || lower.includes('langchain')) {
        results = DEMO_CANDIDATES.filter((c) => c.skills.includes('LangChain') || c.roleTag === 'AI Engineer');
        setAiMessage(`${results.length} AI & ML specialists identified.`);
      } else if (lower.includes('backend') || lower.includes('architect') || lower.includes('7+')) {
        results = DEMO_CANDIDATES.filter((c) => c.experienceYears >= 7);
        setAiMessage(`Found ${results.length} senior architects with 7+ years of experience.`);
      } else if (lower.includes('interview')) {
        results = DEMO_CANDIDATES.filter((c) => c.stage === 'Interviewing');
        setAiMessage(`Retrieved ${results.length} candidates currently in the Interviewing stage.`);
      } else {
        results = DEMO_CANDIDATES.slice(0, 3);
        setAiMessage(`Found ${results.length} top overall candidate matches.`);
      }

      setFilteredCandidates(results.slice(0, 3));
      setIsProcessing(false);
    }, 400);
  };

  return (
    <section className="py-24 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider">
            Interactive Showcase
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Autonomous AI Hiring Agent
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">
            Ask questions in plain English. The AI agent searches candidate profiles, evaluates skill depth, and ranks matches instantaneously.
          </p>
        </div>

        {/* Interactive Chat & Mockup Window */}
        <div className="max-w-5xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden">
          
          {/* Header Bar */}
          <div className="px-6 py-4 bg-slate-100/80 dark:bg-slate-950/80 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-rose-500" />
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="ml-2 text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
                HireMind AI Agent Console v1.0
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
              <ShieldAlert className="w-3.5 h-3.5" />
              Demonstration Environment
            </div>
          </div>

          {/* Chat Body */}
          <div className="p-6 space-y-6">
            
            {/* Recruiter Input Message */}
            <div className="flex gap-4 items-start justify-end">
              <div className="max-w-xl p-4 rounded-2xl bg-brand-600 text-white shadow-md rounded-tr-none space-y-1">
                <div className="flex items-center gap-2 text-xs font-medium text-brand-200">
                  <User className="w-3.5 h-3.5" />
                  Recruiter Query
                </div>
                <p className="text-sm font-semibold">{activePrompt}</p>
              </div>
            </div>

            {/* AI Agent Response */}
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-cyan p-0.5 flex-shrink-0">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Bot className="w-5 h-5 text-accent-cyan" />
                </div>
              </div>
              <div className="flex-1 space-y-4">
                <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-tl-none space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      HireMind Agent Response
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Response time: 0.18s
                    </span>
                  </div>
                  {isProcessing ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse font-medium">
                      Parsing query & scoring vector matches...
                    </p>
                  ) : (
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {aiMessage}
                    </p>
                  )}
                </div>

                {/* Candidate Results Grid */}
                {!isProcessing && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    {filteredCandidates.map((candidate) => (
                      <div
                        key={candidate.id}
                        className="relative p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition-all shadow-sm flex flex-col justify-between"
                      >
                        {/* DEMO Tag */}
                        <div className="absolute top-3 right-3 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          DEMO DATA
                        </div>

                        <div>
                          <div className="flex items-center gap-3 mb-3">
                            <img
                              src={candidate.avatar}
                              alt={candidate.name}
                              className="w-10 h-10 rounded-full object-cover border border-brand-500/30"
                            />
                            <div>
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                                {candidate.name}
                              </h4>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[130px]">
                                {candidate.title}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between py-2 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 mb-3 border border-slate-100 dark:border-slate-800/60">
                            <span className="text-[11px] text-slate-500">AI Match Score</span>
                            <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 font-mono">
                              {candidate.matchScore}%
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1 mb-3">
                            {candidate.skills.slice(0, 3).map((sk, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] font-medium px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border border-brand-200/50 dark:border-brand-800/50"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>

                        <button className="w-full text-center py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-600 hover:text-white transition-colors flex items-center justify-center gap-1">
                          View Intel <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Presets & Input Bar */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                  <Search className="w-3 h-3" /> Try Presets:
                </span>
                {DEMO_PRESET_PROMPTS.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendPrompt(preset.prompt)}
                    className="text-xs font-medium px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-brand-500 hover:text-white transition-colors border border-slate-200 dark:border-slate-700"
                  >
                    &quot;{preset.label}&quot;
                  </button>
                ))}
              </div>

              {/* Custom Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (activePrompt) handleSendPrompt(activePrompt);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={activePrompt}
                  onChange={(e) => setActivePrompt(e.target.value)}
                  placeholder="Type an AI recruiter query (e.g. Find candidates with Go & Docker)..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-md transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" /> Run Query
                </button>
              </form>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
