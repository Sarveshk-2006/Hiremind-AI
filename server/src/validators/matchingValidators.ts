import { z } from 'zod';

export const CandidateMatchingAiSchema = z.object({
  roleAlignment: z.string().min(5),
  strengths: z.array(z.string()).min(1),
  skillGaps: z.array(z.string()),
  experienceEvidence: z.array(z.string()),
  projectEvidence: z.array(z.string()),
  concerns: z.array(z.string()),
  recommendation: z.enum(['Strong Match', 'Potential Match', 'Needs Review']),
  explanation: z.string().min(10),
});

export type CandidateMatchingAiResponse = z.infer<typeof CandidateMatchingAiSchema>;
