import Navbar from '@/components/Navbar';
import LandingHero from '@/components/LandingHero';
import LandingStats from '@/components/LandingStats';
import LandingFeatures from '@/components/LandingFeatures';
import LandingWorkflow from '@/components/LandingWorkflow';
import AgentShowcase from '@/components/AgentShowcase';
import CandidateIntel from '@/components/CandidateIntel';
import LandingCTA from '@/components/LandingCTA';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Navbar />
      <main className="flex-1">
        <LandingHero />
        <LandingStats />
        <section id="product">
          <LandingFeatures />
        </section>
        <LandingWorkflow />
        <AgentShowcase />
        <CandidateIntel />
        <section id="about">
          <LandingCTA />
        </section>
      </main>
      <Footer />
    </div>
  );
}
