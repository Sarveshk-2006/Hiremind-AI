import mongoose, { Schema, Document, Model } from 'mongoose';

export type EmploymentType =
  | 'full_time'
  | 'part_time'
  | 'contract'
  | 'internship'
  | 'freelance';

export type WorkplaceType = 'onsite' | 'hybrid' | 'remote';

export type ExperienceLevel = 'entry' | 'junior' | 'mid' | 'senior' | 'lead';

export type JobStatus = 'draft' | 'published' | 'paused' | 'closed';

export interface ISalaryRange {
  min?: number;
  max?: number;
  currency?: string;
}

export interface IJob extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  workplaceType: WorkplaceType;
  experienceLevel: ExperienceLevel;
  salaryRange?: ISalaryRange;
  skills: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  requirements: string[];
  responsibilities: string[];
  benefits: string[];
  status: JobStatus;
  createdBy: mongoose.Types.ObjectId;
  hiringManagerId?: mongoose.Types.ObjectId;
  applicationDeadline?: Date;
  publishedAt?: Date;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema: Schema<IJob> = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      index: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      index: true,
    },
    employmentType: {
      type: String,
      enum: ['full_time', 'part_time', 'contract', 'internship', 'freelance'],
      default: 'full_time',
      required: true,
    },
    workplaceType: {
      type: String,
      enum: ['onsite', 'hybrid', 'remote'],
      default: 'remote',
      required: true,
    },
    experienceLevel: {
      type: String,
      enum: ['entry', 'junior', 'mid', 'senior', 'lead'],
      default: 'mid',
      required: true,
    },
    salaryRange: {
      min: { type: Number },
      max: { type: Number },
      currency: { type: String, default: 'USD' },
    },
    skills: {
      type: [String],
      default: [],
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    preferredSkills: {
      type: [String],
      default: [],
    },
    requirements: {
      type: [String],
      default: [],
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'paused', 'closed'],
      default: 'draft',
      required: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    hiringManagerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    applicationDeadline: {
      type: Date,
    },
    publishedAt: {
      type: Date,
    },
    closedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

JobSchema.index({ createdAt: -1 });

export const Job: Model<IJob> =
  mongoose.models.Job || mongoose.model<IJob>('Job', JobSchema);
