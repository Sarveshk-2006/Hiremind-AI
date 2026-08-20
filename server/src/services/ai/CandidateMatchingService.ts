import { GeminiService } from './GeminiService';
import { CandidateMatchingAiSchema, CandidateMatchingAiResponse } from '../../validators/matchingValidators';
import { IJob } from '../../models/Job';
import { IResume } from '../../models/Resume';
import { ICandidateProfile } from '../../models/CandidateProfile';
import { DeterministicScoreResult } from '../matching/DeterministicScoringService';
import { RecommendationType } from '../../models/CandidateMatch';
import { logger } from '../../utils/logger';

export interface CandidateMatchingResult {
  roleAlignment: string;
  strengths: string[];
  skillGaps: string[];
  experienceEvidence: string[];
  projectEvidence: string[];
  recommendations: RecommendationType;
  concerns: string[];
  explanation: string;
}

export class CandidateMatchingService {
  private static SYSTEM_PROMPT = `
You are HireMind AI's Expert Candidate Evaluation Engine.
Your task is to analyze candidate fit for a job requisition based on deterministic match scores, resume intelligence, and candidate profile.

CRITICAL MANDATE - RESPONSIBLE AI CONSTRAINTS:
- Do NOT use or infer protected characteristics: race, religion, gender, sexual orientation, disability, health information, political affiliation, or age.
- Do NOT infer attributes from candidate names, photos, locations, or universities.
- Focus strictly on job-relevant skills, technical evidence, work experience, project outputs, and role alignment.
- DO NOT make automatic hiring decisions or use phrasing like "Automatically hire this person".
- Recommendation MUST be strictly one of: "Strong Match", "Potential Match", "Needs Review".

OUTPUT FORMAT:
Return a single JSON object with exact keys:
{
  "roleAlignment": "Detailed explanation of candidate's career level and domain alignment with job requirements",
  "strengths": ["Key technical strength 1", "Key technical strength 2"],
  "skillGaps": ["Skill gap or missing required skill 1"],
  "experienceEvidence": ["Fact-based evidence line 1", "Fact-based evidence line 2"],
  "projectEvidence": ["Project evidence line 1"],
  "concerns": ["Evidence-backed potential concern if any"],
  "recommendation": "Strong Match" | "Potential Match" | "Needs Review",
  "explanation": "Clear, transparent explanation of candidate evaluation for the recruiter"
}
`;

  static async analyzeCandidateMatch(
    job: IJob,
    deterministicResult: DeterministicScoreResult,
    resumeData?: Partial<IResume>,
    candidateProfile?: Partial<ICandidateProfile>
  ): Promise<CandidateMatchingResult> {
    const isGeminiAvailable = GeminiService.isConfigured();

    if (!isGeminiAvailable) {
      logger.info('[GEMINI MATCHING FALLBACK] Gemini API key not configured or in test mode. Generating deterministic fallback response.');
      return this.generateDeterministicFallback(job, deterministicResult);
    }

    const userPrompt = `
JOB REQUISITION:
Title: ${job.title}
Department: ${job.department}
Experience Level: ${job.experienceLevel}
Required Skills: ${job.requiredSkills.join(', ')}
Preferred Skills: ${job.preferredSkills.join(', ')}
Description: ${job.description}

DETERMINISTIC MATCH SCORES:
Overall Score: ${deterministicResult.overallScore}%
Technical Skills Score: ${deterministicResult.skillScore}%
Required Skills Score: ${deterministicResult.requiredSkillScore}%
Experience Score: ${deterministicResult.experienceScore}%
Project Evidence Score: ${deterministicResult.projectEvidenceScore}%
Education Score: ${deterministicResult.educationCertificationScore}%

CANDIDATE INTELLIGENCE:
Summary: ${resumeData?.parsedData?.summary || candidateProfile?.headline || 'N/A'}
Skills: ${(resumeData?.parsedData?.skills?.technical || []).join(', ')}
Years of Experience: ${resumeData?.aiAnalysis?.estimatedYearsOfExperience ?? candidateProfile?.yearsOfExperience ?? 0}
Matched Required Skills: ${deterministicResult.matchedSkills.map((m) => m.normalizedSkill).join(', ')}
Missing Required Skills: ${deterministicResult.missingSkills.map((m) => m.normalizedSkill).join(', ')}
`;

    try {
      const rawResponse = await GeminiService.generateJson(this.SYSTEM_PROMPT, userPrompt);
      const validated = CandidateMatchingAiSchema.parse(rawResponse) as CandidateMatchingAiResponse;

      return {
        roleAlignment: validated.roleAlignment,
        strengths: validated.strengths,
        skillGaps: validated.skillGaps,
        experienceEvidence: validated.experienceEvidence,
        projectEvidence: validated.projectEvidence,
        recommendations: validated.recommendation as RecommendationType,
        concerns: validated.concerns,
        explanation: validated.explanation,
      };
    } catch (error) {
      logger.warn(`[GEMINI MATCHING ERROR] ${(error as Error).message}. Falling back to deterministic analysis.`);
      return this.generateDeterministicFallback(job, deterministicResult);
    }
  }

  private static generateDeterministicFallback(
    job: IJob,
    deterministicResult: DeterministicScoreResult
  ): CandidateMatchingResult {
    let recommendation: RecommendationType = 'Needs Review';
    if (deterministicResult.overallScore >= 80) {
      recommendation = 'Strong Match';
    } else if (deterministicResult.overallScore >= 60) {
      recommendation = 'Potential Match';
    }

    const matchedNames = deterministicResult.matchedSkills.map((s) => s.normalizedSkill);
    const missingNames = deterministicResult.missingSkills.map((s) => s.normalizedSkill);

    const strengths: string[] = [];
    if (matchedNames.length > 0) {
      strengths.push(`Matches core required skills: ${matchedNames.slice(0, 3).join(', ')}.`);
    }
    if (deterministicResult.experienceScore >= 80) {
      strengths.push(`Solid experience alignment for target ${job.experienceLevel} role level.`);
    }
    if (strengths.length === 0) {
      strengths.push('Demonstrates relevant foundational software engineering background.');
    }

    const skillGaps: string[] = [];
    if (missingNames.length > 0) {
      skillGaps.push(`Missing explicit verification for required skills: ${missingNames.slice(0, 3).join(', ')}.`);
    } else {
      skillGaps.push('No critical required skill gaps identified.');
    }

    const concerns: string[] = [];
    if (deterministicResult.requiredSkillScore < 70) {
      concerns.push('Candidate satisfies less than 70% of mandatory job requirements.');
    }

    return {
      roleAlignment: `Candidate demonstrates ${deterministicResult.overallScore}% alignment with ${job.title} (${job.experienceLevel} level).`,
      strengths,
      skillGaps,
      experienceEvidence: deterministicResult.experienceEvidence,
      projectEvidence: deterministicResult.projectEvidence,
      recommendations: recommendation,
      concerns,
      explanation: `Candidate evaluated at ${deterministicResult.overallScore}% overall fit with ${matchedNames.length} matched skills and ${missingNames.length} missing required skills.`,
    };
  }
}
