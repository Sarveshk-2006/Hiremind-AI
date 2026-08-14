import DemoDashboard from '@/components/DemoDashboard';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'HireMind AI — Interactive Demo Workspace',
  description: 'Interactive recruiter dashboard mockup demonstrating AI candidate matching, pipeline stage tracking, and explainable scoring.',
};

export default function DemoPage() {
  return <DemoDashboard />;
}
