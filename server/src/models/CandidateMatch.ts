import mongoose, { Schema, Document, Model } from 'mongoose';

export type RecommendationType = 'Strong Match' | 'Potential Match' | 'Needs Review';

export interface ISkillMatchDetail {
  skill: string;
  normalizedSkill: string;
  matched: boolean;
  isRequired: boolean;
  candidateEvidence?: string;
}

export interface ICandidateMatch extends Document {
  _id: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  candidateId: mongoose.Types.ObjectId;
  applicationId: mongoose.Types.ObjectId;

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

  strengths: string[];
  skillGaps: string[];
  experienceEvidence: string[];
  projectEvidence: string[];

  recommendations: RecommendationType;
  concerns: string[];
  explanation: string;
  confidence: number;
  modelVersion: string;

  reviewNotes?: string;
  calculatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SkillMatchDetailSchema = new Schema(
  {
    skill: { type: String, required: true },
    normalizedSkill: { type: String, required: true },
    matched: { type: Boolean, required: true },
    isRequired: { type: Boolean, default: false },
    candidateEvidence: { type: String },
  },
  { _id: false }
);

const CandidateMatchSchema: Schema<ICandidateMatch> = new Schema(
  {
    jobId: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    skillScore: { type: Number, required: true, default: 0 },
    experienceScore: { type: Number, required: true, default: 0 },
    requiredSkillScore: { type: Number, required: true, default: 0 },
    projectEvidenceScore: { type: Number, required: true, default: 0 },
    educationCertificationScore: { type: Number, required: true, default: 0 },
    roleAlignmentScore: { type: Number, required: true, default: 0 },

    matchedSkills: [SkillMatchDetailSchema],
    missingSkills: [SkillMatchDetailSchema],
    partialSkills: [SkillMatchDetailSchema],

    strengths: { type: [String], default: [] },
    skillGaps: { type: [String], default: [] },
    experienceEvidence: { type: [String], default: [] },
    projectEvidence: { type: [String], default: [] },

    recommendations: {
      type: String,
      enum: ['Strong Match', 'Potential Match', 'Needs Review'],
      default: 'Needs Review',
      required: true,
    },
    concerns: { type: [String], default: [] },
    explanation: { type: String, default: '' },
    confidence: { type: Number, required: true, min: 0, max: 100, default: 80 },
    modelVersion: { type: String, required: true, default: 'v1.0.0' },

    reviewNotes: { type: String },
    calculatedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

// Compound Unique Index: One match report per job-candidate combination
CandidateMatchSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
CandidateMatchSchema.index({ jobId: 1, overallScore: -1 });

export const CandidateMatch: Model<ICandidateMatch> =
  mongoose.models.CandidateMatch || mongoose.model<ICandidateMatch>('CandidateMatch', CandidateMatchSchema);
