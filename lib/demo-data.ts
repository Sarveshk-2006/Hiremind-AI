export interface Candidate {
  id: string;
  name: string;
  avatar: string;
  title: string;
  location: string;
  experienceYears: number;
  matchScore: number;
  roleTag: string;
  stage: 'Sourced' | 'AI Screened' | 'Interviewing' | 'Assessment' | 'Hired';
  skills: string[];
  strengths: string[];
  skillGaps: string[];
  aiReasoning: string;
  isDemoData: true;
  summary: string;
}

export const DEMO_CANDIDATES: Candidate[] = [
  {
    id: 'cand-001',
    name: 'Sarah Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    title: 'Senior Full-Stack Engineer',
    location: 'San Francisco, CA (Remote)',
    experienceYears: 7,
    matchScore: 96,
    roleTag: 'Senior Full Stack',
    stage: 'Interviewing',
    skills: ['React', 'TypeScript', 'Node.js', 'Next.js', 'PostgreSQL', 'GraphQL', 'TailwindCSS'],
    strengths: ['Frontend Architecture', 'System Scalability', 'Performance Optimization', 'AI Integration'],
    skillGaps: ['Rust', 'Mobile Development (React Native)'],
    aiReasoning: 'Sarah demonstrates exceptional alignment with the Senior Full-Stack requirement. 7+ years of expertise in React & Next.js, proven lead experience scaling apps to 1M+ MAU, and clear strengths in AI integration.',
    isDemoData: true,
    summary: 'Lead Full-Stack Engineer with 7 years experience building distributed web apps. Built AI-assisted search tools at TechCorp.'
  },
  {
    id: 'cand-002',
    name: 'Marcus Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    title: 'AI / Machine Learning Engineer',
    location: 'Austin, TX',
    experienceYears: 5,
    matchScore: 92,
    roleTag: 'AI Engineer',
    stage: 'AI Screened',
    skills: ['Python', 'PyTorch', 'LangChain', 'FastAPI', 'Vector Databases', 'Transformers', 'Docker'],
    strengths: ['LLM Orchestration', 'RAG Pipeline Architecture', 'Fine-Tuning', 'Vector Indexing'],
    skillGaps: ['Frontend Frameworks (React)', 'Kubernetes'],
    aiReasoning: 'Strong technical profile for AI/ML focus. Built production RAG pipelines using LangChain & Qdrant. Slight gap in frontend UI development, but top-tier backend AI skills.',
    isDemoData: true,
    summary: 'Machine Learning Specialist focusing on LLM fine-tuning, retrieval-augmented generation (RAG), and high-throughput API design.'
  },
  {
    id: 'cand-003',
    name: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    title: 'Lead Product Designer',
    location: 'New York, NY (Hybrid)',
    experienceYears: 8,
    matchScore: 89,
    roleTag: 'Product Designer',
    stage: 'Assessment',
    skills: ['Figma', 'Design Systems', 'User Research', 'Prototyping', 'UX Writing', 'Accessibility (WCAG)'],
    strengths: ['Design System Leadership', 'Complex B2B SaaS UX', 'User Testing', 'Micro-interactions'],
    skillGaps: ['Production Code (HTML/CSS)', '3D Modeling'],
    aiReasoning: 'Elena ranks highly for Design Leadership. Outstanding portfolio demonstrating B2B SaaS system overhauls, high accessibility standards, and intuitive data visualizations.',
    isDemoData: true,
    summary: 'Senior Product Designer specialized in complex SaaS interfaces, design tokens, and user-centric recruiter workflows.'
  },
  {
    id: 'cand-004',
    name: 'David Kim',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    title: 'Backend Systems Architect',
    location: 'Seattle, WA',
    experienceYears: 9,
    matchScore: 94,
    roleTag: 'Senior Full Stack',
    stage: 'Interviewing',
    skills: ['Go', 'Node.js', 'PostgreSQL', 'Redis', 'AWS', 'Kubernetes', 'gRPC', 'Distributed Systems'],
    strengths: ['High-Concurrency Systems', 'Database Optimization', 'Cloud Architecture', 'Security'],
    skillGaps: ['TailwindCSS', 'UI Animation'],
    aiReasoning: 'David brings 9 years of robust backend distributed systems engineering. Outstanding record in optimizing DB queries and maintaining 99.99% uptime for cloud services.',
    isDemoData: true,
    summary: 'Principal Backend Engineer experienced in Go microservices, database sharding, and high-concurrency event pipelines.'
  },
  {
    id: 'cand-005',
    name: 'Priya Sharma',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    title: 'Frontend React / Next.js Specialist',
    location: 'Boston, MA (Remote)',
    experienceYears: 4,
    matchScore: 91,
    roleTag: 'Senior Full Stack',
    stage: 'Sourced',
    skills: ['React', 'TypeScript', 'Next.js', 'Redux Toolkit', 'TailwindCSS', 'Jest', 'Cypress'],
    strengths: ['Pixel-Perfect UI', 'Web Vitals Optimization', 'Component Libraries', 'Automated Testing'],
    skillGaps: ['Graph Databases', 'DevOps Infrastructure'],
    aiReasoning: 'Priya shows rapid growth and mastery over modern frontend frameworks. Strong focus on web performance, accessibility, and component modularity.',
    isDemoData: true,
    summary: 'Frontend Engineer with a passion for sleek user experiences, design system execution, and comprehensive unit testing.'
  },
  {
    id: 'cand-006',
    name: 'Alex Rivera',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    title: 'AI Application Engineer',
    location: 'Chicago, IL',
    experienceYears: 6,
    matchScore: 95,
    roleTag: 'AI Engineer',
    stage: 'Hired',
    skills: ['Python', 'TypeScript', 'LangChain', 'OpenAI API', 'Next.js', 'Vector DB', 'Docker'],
    strengths: ['AI Agent Workflows', 'Prompt Engineering', 'Full Stack AI Apps', 'Product Delivery'],
    skillGaps: ['Low-level C++', 'Embedded Systems'],
    aiReasoning: 'Alex bridges full-stack application development with modern AI agent orchestration. Ideal profile for building autonomous recruitment tools.',
    isDemoData: true,
    summary: 'Full-stack AI developer who successfully shipped 3 LLM-powered enterprise SaaS tools in the past 2 years.'
  }
];

export const DEMO_PRESET_PROMPTS = [
  { label: 'Top React candidates', prompt: 'Find my top React candidates.' },
  { label: 'AI & LangChain specialists', prompt: 'Show candidates with AI and LangChain experience.' },
  { label: 'Senior Backend Engineers (>7 yrs)', prompt: 'Filter senior backend architects with 7+ years experience.' },
  { label: 'Interview Stage candidates', prompt: 'Show candidates currently in the Interviewing stage.' },
];
