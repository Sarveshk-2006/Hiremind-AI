'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { useAuth } from '@/context/AuthContext';
import NotificationBell from './NotificationBell';
import { Sparkles, Sun, Moon, Menu, X, ArrowRight, ShieldCheck, LogOut, User, Briefcase, FileText, Cpu } from 'lucide-react';

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  const { currentUser, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getDashboardRoute = () => {
    if (!currentUser) return '/login';
    if (currentUser.role === 'candidate') return '/candidate';
    if (currentUser.role === 'admin') return '/admin';
    return `/${currentUser.role.replace('_', '-')}`;
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 shadow-sm'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-cyan p-0.5 shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-accent-cyan animate-pulse-subtle" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              HireMind <span className="text-brand-600 dark:text-brand-400 font-extrabold">AI</span>
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium -mt-1 tracking-wider uppercase">
              Recruitment Intelligence
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-7">
          <Link
            href="/jobs"
            className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 transition-colors flex items-center gap-1.5"
          >
            <Briefcase className="w-4 h-4 text-brand-500" />
            Job Openings
          </Link>
          
          {isAuthenticated && currentUser?.role === 'candidate' && (
            <>
              <Link
                href="/candidate/resume"
                className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 transition-colors flex items-center gap-1.5"
              >
                <Cpu className="w-4 h-4 text-brand-400" />
                AI Resume Hub
              </Link>

              <Link
                href="/candidate/applications"
                className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors flex items-center gap-1.5"
              >
                <FileText className="w-4 h-4 text-accent-cyan" />
                My Applications
              </Link>
            </>
          )}

          {(currentUser?.role === 'recruiter' || currentUser?.role === 'hiring_manager' || currentUser?.role === 'admin') && (
            <Link
              href="/recruiter/jobs"
              className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors flex items-center gap-1.5"
            >
              <Briefcase className="w-4 h-4 text-accent-emerald" />
              Recruiter Hub
            </Link>
          )}

          <Link
            href="/demo"
            className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
          >
            Demo Workspace
          </Link>

          <Link
            href="/status"
            className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            Status
          </Link>
        </nav>

        {/* Desktop Action Buttons & Theme Switcher */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && <NotificationBell />}

          {mounted && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>
          )}

          {isAuthenticated && currentUser ? (
            <div className="flex items-center gap-3">
              <Link
                href={getDashboardRoute()}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 border border-slate-200 dark:border-slate-700"
              >
                <User className="w-3.5 h-3.5 text-brand-500" />
                {currentUser.firstName} ({currentUser.role})
              </Link>
              <button
                onClick={() => logout()}
                className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="text-sm font-medium px-4 py-2 text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="text-sm font-medium px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white shadow-sm shadow-brand-500/30 transition-all flex items-center gap-1.5 group"
              >
                Register
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          {isAuthenticated && <NotificationBell />}
          {mounted && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Open navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 pt-2 pb-6 space-y-4">
          <nav className="flex flex-col space-y-3">
            <Link
              href="/jobs"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-semibold text-slate-800 dark:text-slate-100 py-1"
            >
              Browse Jobs
            </Link>
            {isAuthenticated && currentUser?.role === 'candidate' && (
              <Link
                href="/candidate/resume"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-brand-500 py-1"
              >
                AI Resume Hub
              </Link>
            )}
            <Link
              href="/demo"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-slate-700 dark:text-slate-200 py-1"
            >
              Demo Workspace
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
