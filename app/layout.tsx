import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthProvider } from '@/context/AuthContext';

export const metadata: Metadata = {
  title: 'HireMind AI — Recruit Smarter. Hire Better.',
  description:
    'HireMind AI transforms recruitment with intelligent candidate matching, explainable AI and an AI-powered hiring workflow.',
  keywords: [
    'AI Recruitment',
    'Applicant Tracking System',
    'ATS',
    'Candidate Matching',
    'Explainable AI',
    'AI Hiring Agent',
    'Skill Gap Analysis'
  ],
  authors: [{ name: 'HireMind AI Team' }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange={false}
        >
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
