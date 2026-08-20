import mongoose, { Schema, Document, Types } from 'mongoose';

export type ResumeStatus = 'uploaded' | 'extracting' | 'analyzing' | 'completed' | 'failed';

export interface IPersonalInfo {
  name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
}

export interface ISkillsCategory {
  technical: string[];
  tools: string[];
  frameworks: string[];
  languages: string[];
  databases: string[];
  cloud: string[];
  soft?: string[];
}

export interface IWorkExperienceItem {
  company: string;
  title: string;
  startDate: string | null;
  endDate: string | null;
  current: boolean;
  description: string;
  skills: string[];
}

export interface IEducationItem {
  institution: string;
  degree: string;
  field: string | null;
  startDate: string | null;
  endDate: string | null;
}

export interface IProjectItem {
  name: string;
  description: string;
  technologies: string[];
  url: string | null;
}

export interface ICertificationItem {
  name: string;
  issuer: string | null;
  date: string | null;
}

export interface IAchievementItem {
  title: string;
  description: string;
}

export interface IParsedResumeData {
  personal: IPersonalInfo;
  summary: string | null;
  skills: ISkillsCategory;
  experience: IWorkExperienceItem[];
  education: IEducationItem[];
  projects: IProjectItem[];
  certifications: ICertificationItem[];
  achievements: IAchievementItem[];
}

export interface IAiAnalysis {
  careerLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'executive' | 'unknown';
  estimatedYearsOfExperience: number;
  technicalStrengths: string[];
  domains: string[];
  notableTechnologies: string[];
  potentialSkillGaps: string[];
  resumeQualitySignals: {
    clarityScore: number;
    quantifiedImpact: boolean;
    formattingQuality: string;
    suggestions: string[];
  };
}

export interface IResume extends Document {
  _id: Types.ObjectId;
  candidateId: Types.ObjectId;
  fileName: string;
  storedFileName: string;
  mimeType: string;
  fileSize: number;
  storageKey: string;
  storageUrl: string;
  isActive: boolean;
  status: ResumeStatus;
  extractedText?: string;
  parsedData?: IParsedResumeData;
  aiAnalysis?: IAiAnalysis;
  uploadedAt: Date;
  processedAt?: Date;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PersonalInfoSchema = new Schema<IPersonalInfo>(
  {
    name: { type: String, default: null },
    email: { type: String, default: null },
    phone: { type: String, default: null },
    location: { type: String, default: null },
  },
  { _id: false }
);

const SkillsCategorySchema = new Schema<ISkillsCategory>(
  {
    technical: { type: [String], default: [] },
    tools: { type: [String], default: [] },
    frameworks: { type: [String], default: [] },
    languages: { type: [String], default: [] },
    databases: { type: [String], default: [] },
    cloud: { type: [String], default: [] },
    soft: { type: [String], default: [] },
  },
  { _id: false }
);

const WorkExperienceItemSchema = new Schema<IWorkExperienceItem>(
  {
    company: { type: String, required: true },
    title: { type: String, required: true },
    startDate: { type: String, default: null },
    endDate: { type: String, default: null },
    current: { type: Boolean, default: false },
    description: { type: String, default: '' },
    skills: { type: [String], default: [] },
  },
  { _id: false }
);

const EducationItemSchema = new Schema<IEducationItem>(
  {
    institution: { type: String, required: true },
    degree: { type: String, required: true },
    field: { type: String, default: null },
    startDate: { type: String, default: null },
    endDate: { type: String, default: null },
  },
  { _id: false }
);

const ProjectItemSchema = new Schema<IProjectItem>(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    technologies: { type: [String], default: [] },
    url: { type: String, default: null },
  },
  { _id: false }
);

const CertificationItemSchema = new Schema<ICertificationItem>(
  {
    name: { type: String, required: true },
    issuer: { type: String, default: null },
    date: { type: String, default: null },
  },
  { _id: false }
);

const AchievementItemSchema = new Schema<IAchievementItem>(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const ParsedResumeDataSchema = new Schema<IParsedResumeData>(
  {
    personal: { type: PersonalInfoSchema, required: true },
    summary: { type: String, default: null },
    skills: { type: SkillsCategorySchema, required: true },
    experience: { type: [WorkExperienceItemSchema], default: [] },
    education: { type: [EducationItemSchema], default: [] },
    projects: { type: [ProjectItemSchema], default: [] },
    certifications: { type: [CertificationItemSchema], default: [] },
    achievements: { type: [AchievementItemSchema], default: [] },
  },
  { _id: false }
);

const AiAnalysisSchema = new Schema<IAiAnalysis>(
  {
    careerLevel: {
      type: String,
      enum: ['entry', 'mid', 'senior', 'lead', 'executive', 'unknown'],
      default: 'unknown',
    },
    estimatedYearsOfExperience: { type: Number, default: 0 },
    technicalStrengths: { type: [String], default: [] },
    domains: { type: [String], default: [] },
    notableTechnologies: { type: [String], default: [] },
    potentialSkillGaps: { type: [String], default: [] },
    resumeQualitySignals: {
      clarityScore: { type: Number, default: 0 },
      quantifiedImpact: { type: Boolean, default: false },
      formattingQuality: { type: String, default: 'Standard' },
      suggestions: { type: [String], default: [] },
    },
  },
  { _id: false }
);

const ResumeSchema = new Schema<IResume>(
  {
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fileName: { type: String, required: true },
    storedFileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    storageKey: { type: String, required: true },
    storageUrl: { type: String, required: true },
    isActive: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ['uploaded', 'extracting', 'analyzing', 'completed', 'failed'],
      default: 'uploaded',
      index: true,
    },
    extractedText: { type: String, default: undefined },
    parsedData: { type: ParsedResumeDataSchema, default: undefined },
    aiAnalysis: { type: AiAnalysisSchema, default: undefined },
    uploadedAt: { type: Date, default: Date.now },
    processedAt: { type: Date, default: undefined },
    errorMessage: { type: String, default: undefined },
  },
  {
    timestamps: true,
  }
);

ResumeSchema.index({ candidateId: 1, isActive: 1 });
ResumeSchema.index({ candidateId: 1, createdAt: -1 });

export const Resume = mongoose.model<IResume>('Resume', ResumeSchema);
