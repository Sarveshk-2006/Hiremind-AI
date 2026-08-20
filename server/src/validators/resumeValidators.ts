import { z } from 'zod';

export const PersonalInfoZodSchema = z.object({
  name: z.string().nullable().default(null),
  email: z.string().nullable().default(null),
  phone: z.string().nullable().default(null),
  location: z.string().nullable().default(null),
});

export const SkillsCategoryZodSchema = z.object({
  technical: z.array(z.string()).default([]),
  tools: z.array(z.string()).default([]),
  frameworks: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  databases: z.array(z.string()).default([]),
  cloud: z.array(z.string()).default([]),
});

export const WorkExperienceItemZodSchema = z.object({
  company: z.string().default('Unknown Company'),
  title: z.string().default('Position'),
  startDate: z.string().nullable().default(null),
  endDate: z.string().nullable().default(null),
  current: z.boolean().default(false),
  description: z.string().default(''),
  skills: z.array(z.string()).default([]),
});

export const EducationItemZodSchema = z.object({
  institution: z.string().default('Institution'),
  degree: z.string().default('Degree'),
  field: z.string().nullable().default(null),
  startDate: z.string().nullable().default(null),
  endDate: z.string().nullable().default(null),
});

export const ProjectItemZodSchema = z.object({
  name: z.string().default('Project'),
  description: z.string().default(''),
  technologies: z.array(z.string()).default([]),
  url: z.string().nullable().default(null),
});

export const CertificationItemZodSchema = z.object({
  name: z.string().default('Certification'),
  issuer: z.string().nullable().default(null),
  date: z.string().nullable().default(null),
});

export const AchievementItemZodSchema = z.object({
  title: z.string().default('Achievement'),
  description: z.string().default(''),
});

export const ParsedResumeDataZodSchema = z.object({
  personal: PersonalInfoZodSchema,
  summary: z.string().nullable().default(null),
  skills: SkillsCategoryZodSchema,
  experience: z.array(WorkExperienceItemZodSchema).default([]),
  education: z.array(EducationItemZodSchema).default([]),
  projects: z.array(ProjectItemZodSchema).default([]),
  certifications: z.array(CertificationItemZodSchema).default([]),
  achievements: z.array(AchievementItemZodSchema).default([]),
});

export const AiAnalysisZodSchema = z.object({
  careerLevel: z.enum(['entry', 'mid', 'senior', 'lead', 'executive', 'unknown']).default('unknown'),
  estimatedYearsOfExperience: z.number().nonnegative().default(0),
  technicalStrengths: z.array(z.string()).default([]),
  domains: z.array(z.string()).default([]),
  notableTechnologies: z.array(z.string()).default([]),
  potentialSkillGaps: z.array(z.string()).default([]),
  resumeQualitySignals: z.object({
    clarityScore: z.number().min(0).max(100).default(80),
    quantifiedImpact: z.boolean().default(false),
    formattingQuality: z.string().default('Standard'),
    suggestions: z.array(z.string()).default([]),
  }),
});

export const ResumeAiResponseZodSchema = z.object({
  parsedData: ParsedResumeDataZodSchema,
  aiAnalysis: AiAnalysisZodSchema,
});

export type ResumeAiResponse = z.infer<typeof ResumeAiResponseZodSchema>;
