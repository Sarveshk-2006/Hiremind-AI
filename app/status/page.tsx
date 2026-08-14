import StatusBoard from '@/components/StatusBoard';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'HireMind AI — Platform Operational Status',
  description: 'Transparent platform deployment status and architectural phase roadmap for HireMind AI.',
};

export default function StatusPage() {
  return <StatusBoard />;
}
