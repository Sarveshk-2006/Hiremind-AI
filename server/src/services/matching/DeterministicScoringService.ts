import { IJob } from '../../models/Job';
import { IResume } from '../../models/Resume';
import { ICandidateProfile } from '../../models/CandidateProfile';
import { SkillNormalizationService } from './SkillNormalizationService';
import { matchingConfig, MatchingWeights } from '../../config/matchingConfig';
import { ISkillMatchDetail } from '../../models/CandidateMatch';

export interface DeterministicScoreResult {
  overallScore: number;

  skillScore: number;
  experienceScore: number;
  requiredSkillScore: number;
  projectEvidenceScore: number;
  educationCertificationScore: number;
  roleAlignmentScore: number;

  matchedSkills: ISkillMatchDetail[];
  missingSkills: ISkillMatchDetail[];
  partialSkills: ISkillMatchDetail[];

  experienceEvidence: string[];
  projectEvidence: string[];
  confidence: number;
}

export class DeterministicScoringService {
  /**
   * Calculates deterministic scores across 6 dimensions with customizable weights.
   */
  static calculateScore(
    job: IJob,
    resumeData?: Partial<IResume>,
    candidateProfile?: Partial<ICandidateProfile>,
    customWeights?: Partial<MatchingWeights>
  ): DeterministicScoreResult {
    const weights: MatchingWeights = {
      ...matchingConfig.weights,
      ...(customWeights || {}),
    };

    // 1. Gather Candidate Skills
    const resumeSkills = resumeData?.parsedData?.skills
      ? [
          ...(resumeData.parsedData.skills.technical || []),
          ...(resumeData.parsedData.skills.frameworks || []),
          ...(resumeData.parsedData.skills.tools || []),
          ...(resumeData.parsedData.skills.languages || []),
          ...(resumeData.parsedData.skills.soft || []),
        ]
      : [];

    const profileSkills = candidateProfile?.skills || [];
    const allCandidateSkills = SkillNormalizationService.normalizeArray([...resumeSkills, ...profileSkills]);

    // 2. Identify Job Required & Preferred Skills
    const rawRequired =
      job.requiredSkills && job.requiredSkills.length > 0
        ? job.requiredSkills
        : job.skills && job.skills.length > 0
        ? job.skills
        : [];

    const rawPreferred = job.preferredSkills || [];

    const requiredSkillsList = SkillNormalizationService.normalizeArray(rawRequired);
    const preferredSkillsList = SkillNormalizationService.normalizeArray(rawPreferred);

    // 3. Calculate Required Skills Score
    const matchedSkillsDetails: ISkillMatchDetail[] = [];
    const missingSkillsDetails: ISkillMatchDetail[] = [];
    const partialSkillsDetails: ISkillMatchDetail[] = [];

    let matchedRequiredCount = 0;
    for (const reqSkill of requiredSkillsList) {
      const match = SkillNormalizationService.isMatch(reqSkill, allCandidateSkills);
      if (match.matched) {
        matchedRequiredCount++;
        matchedSkillsDetails.push({
          skill: reqSkill,
          normalizedSkill: match.normalizedJobSkill,
          matched: true,
          isRequired: true,
          candidateEvidence: `Demonstrated ${match.normalizedJobSkill} in technical experience profile.`,
        });
      } else {
        missingSkillsDetails.push({
          skill: reqSkill,
          normalizedSkill: match.normalizedJobSkill,
          matched: false,
          isRequired: true,
        });
      }
    }

    const requiredSkillScore =
      requiredSkillsList.length > 0
        ? Math.round((matchedRequiredCount / requiredSkillsList.length) * 100)
        : 100;

    // 4. Calculate General Technical Skills Score (Required + Preferred + General overlap)
    let matchedPreferredCount = 0;
    for (const prefSkill of preferredSkillsList) {
      const match = SkillNormalizationService.isMatch(prefSkill, allCandidateSkills);
      if (match.matched) {
        matchedPreferredCount++;
        matchedSkillsDetails.push({
          skill: prefSkill,
          normalizedSkill: match.normalizedJobSkill,
          matched: true,
          isRequired: false,
          candidateEvidence: `Preferred skill ${match.normalizedJobSkill} matched in candidate skillset.`,
        });
      } else {
        missingSkillsDetails.push({
          skill: prefSkill,
          normalizedSkill: match.normalizedJobSkill,
          matched: false,
          isRequired: false,
        });
      }
    }

    const totalJobSkillsCount = requiredSkillsList.length + preferredSkillsList.length;
    const totalMatchedSkillsCount = matchedRequiredCount + matchedPreferredCount;
    const skillScore =
      totalJobSkillsCount > 0
        ? Math.round((totalMatchedSkillsCount / totalJobSkillsCount) * 100)
        : 85;

    // 5. Calculate Relevant Experience Score
    const experienceEvidence: string[] = [];
    const reqExpLevel = job.experienceLevel || 'mid';
    const targetYearsMap: Record<string, number> = {
      entry: 0,
      junior: 1,
      mid: 3,
      senior: 5,
      lead: 8,
    };
    const targetYears = targetYearsMap[reqExpLevel] || 3;

    const candExpYears =
      resumeData?.aiAnalysis?.estimatedYearsOfExperience ??
      candidateProfile?.yearsOfExperience ??
      0;

    let experienceScore = 70;
    if (candExpYears >= targetYears) {
      const bonus = Math.min(20, (candExpYears - targetYears) * 5);
      experienceScore = Math.min(100, 80 + bonus);
      experienceEvidence.push(
        `Candidate possesses ${candExpYears} years of total experience, satisfying the target ${targetYears}+ years requirement for ${reqExpLevel} level roles.`
      );
    } else {
      const shortfall = targetYears - candExpYears;
      experienceScore = Math.max(20, 100 - shortfall * 25);
      experienceEvidence.push(
        `Candidate has ${candExpYears} years of experience vs. target ${targetYears}+ years for ${reqExpLevel} level.`
      );
    }

    // Check relevant role title alignment in past work experience
    if (resumeData?.parsedData?.experience && resumeData.parsedData.experience.length > 0) {
      const jobTitleWords = job.title.toLowerCase().split(/\s+/);
      let relevantRoleFound = false;

      for (const exp of resumeData.parsedData.experience) {
        const titleLower = exp.title.toLowerCase();
        const hasMatchingWord = jobTitleWords.some((w) => w.length > 3 && titleLower.includes(w));
        if (hasMatchingWord) {
          relevantRoleFound = true;
          experienceEvidence.push(`Direct relevant role experience found: "${exp.title}" at ${exp.company}.`);
          break;
        }
      }

      if (!relevantRoleFound) {
        experienceScore = Math.max(30, experienceScore - 15);
        experienceEvidence.push('Past role titles show partial domain divergence from job title.');
      }
    }

    // 6. Project Evidence Score
    const projectEvidence: string[] = [];
    let projectEvidenceScore = 50;

    if (resumeData?.parsedData?.projects && resumeData.parsedData.projects.length > 0) {
      const projectCount = resumeData.parsedData.projects.length;
      projectEvidenceScore = Math.min(100, 70 + projectCount * 10);

      resumeData.parsedData.projects.slice(0, 3).forEach((p) => {
        projectEvidence.push(`Project "${p.name}": ${p.description || 'Demonstrates applied domain engineering.'}`);
      });
    } else {
      projectEvidence.push('No specific standalone project entries detailed on resume.');
    }

    // 7. Education & Certifications Score
    let educationCertificationScore = 75;
    if (resumeData?.parsedData?.education && resumeData.parsedData.education.length > 0) {
      educationCertificationScore += 15;
    }
    if (resumeData?.parsedData?.certifications && resumeData.parsedData.certifications.length > 0) {
      educationCertificationScore += 10;
    }
    educationCertificationScore = Math.min(100, educationCertificationScore);

    // 8. Role Alignment Score
    let roleAlignmentScore = 70;
    if (resumeData?.aiAnalysis?.careerLevel) {
      const candLevel = resumeData.aiAnalysis.careerLevel;
      if (candLevel === reqExpLevel) {
        roleAlignmentScore = 95;
      } else {
        roleAlignmentScore = 80;
      }
    }

    // 9. Weighted Overall Score Computation
    const rawOverall =
      skillScore * weights.technicalSkills +
      experienceScore * weights.relevantExperience +
      requiredSkillScore * weights.requiredSkills +
      projectEvidenceScore * weights.projectsEvidence +
      educationCertificationScore * weights.educationCertifications +
      roleAlignmentScore * weights.roleAlignment;

    const overallScore = Math.round(Math.min(100, Math.max(0, rawOverall)));

    // 10. Data Completeness & Confidence Score
    let confidence = 100;
    if (!resumeData?.extractedText) confidence -= 30;
    if (!candidateProfile?.skills || candidateProfile.skills.length === 0) confidence -= 10;
    if (requiredSkillsList.length === 0) confidence -= 10;
    confidence = Math.max(40, confidence);

    return {
      overallScore,
      skillScore,
      experienceScore,
      requiredSkillScore,
      projectEvidenceScore,
      educationCertificationScore,
      roleAlignmentScore,
      matchedSkills: matchedSkillsDetails,
      missingSkills: missingSkillsDetails,
      partialSkills: partialSkillsDetails,
      experienceEvidence,
      projectEvidence,
      confidence,
    };
  }
}
