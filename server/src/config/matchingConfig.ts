export interface MatchingWeights {
  technicalSkills: number;
  relevantExperience: number;
  requiredSkills: number;
  projectsEvidence: number;
  educationCertifications: number;
  roleAlignment: number;
}

export interface MatchingConfig {
  modelVersion: string;
  weights: MatchingWeights;
  thresholds: {
    strongMatch: number;
    potentialMatch: number;
  };
  concurrencyLimit: number;
}

export const matchingConfig: MatchingConfig = {
  modelVersion: 'v1.0.0',
  weights: {
    technicalSkills: 0.35,
    relevantExperience: 0.25,
    requiredSkills: 0.20,
    projectsEvidence: 0.10,
    educationCertifications: 0.05,
    roleAlignment: 0.05,
  },
  thresholds: {
    strongMatch: 80,
    potentialMatch: 60,
  },
  concurrencyLimit: 3,
};
