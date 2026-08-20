/**
 * HireMind AI Frontend API Client Abstraction
 * Configured via NEXT_PUBLIC_API_URL environment variable.
 */

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  role: 'candidate' | 'recruiter' | 'hiring_manager' | 'interviewer' | 'admin';
  avatarUrl?: string;
  phone?: string;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  department: string;
  location: string;
  employmentType: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
  workplaceType: 'onsite' | 'hybrid' | 'remote';
  experienceLevel: 'entry' | 'junior' | 'mid' | 'senior' | 'lead';
  salaryRange?: { min?: number; max?: number; currency?: string };
  skills: string[];
  requiredSkills?: string[];
  preferredSkills?: string[];
  requirements: string[];
  responsibilities: string[];
  benefits: string[];
  status: 'draft' | 'published' | 'paused' | 'closed';
  createdBy: string | { _id: string; firstName: string; lastName: string; email: string };
  hiringManagerId?: string;
  applicationDeadline?: string;
  publishedAt?: string;
  closedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationItem {
  id: string;
  jobId: string | JobItem;
  candidateId: string | { _id: string; firstName: string; lastName: string; email: string; avatarUrl?: string; phone?: string };
  status: 'applied' | 'screening' | 'shortlisted' | 'interview' | 'assessment' | 'offer' | 'hired' | 'rejected' | 'withdrawn';
  coverLetter?: string;
  resumeUrl?: string;
  resumeFileName?: string;
  appliedAt: string;
  lastStatusChangedAt: string;
  withdrawnAt?: string;
  recruiterNotes?: string;
  candidateProfile?: CandidateProfileData | null;
  match?: CandidateMatchItem | null;
  createdAt: string;
  updatedAt: string;
}

export interface CandidateProfileData {
  id?: string;
  userId?: string;
  headline?: string;
  bio?: string;
  location?: string;
  phone?: string;
  skills: string[];
  yearsOfExperience: number;
  education: Array<{ institution: string; degree: string; fieldOfStudy?: string; startDate?: string; endDate?: string }>;
  experience: Array<{ company: string; jobTitle: string; startDate?: string; endDate?: string; current?: boolean; description?: string; skills?: string[] }>;
  projects: Array<{ name: string; description?: string; url?: string }>;
  certifications: Array<{ name: string; issuer?: string; issueDate?: string }>;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  resumeUrl?: string;
  resumeFileName?: string;
}

export interface ResumeParsedData {
  personal: {
    name: string | null;
    email: string | null;
    phone: string | null;
    location: string | null;
  };
  summary: string | null;
  skills: {
    technical: string[];
    tools: string[];
    frameworks: string[];
    languages: string[];
    databases: string[];
    cloud: string[];
    soft?: string[];
  };
  experience: Array<{
    company: string;
    title: string;
    startDate: string | null;
    endDate: string | null;
    current: boolean;
    description: string;
    skills: string[];
  }>;
  education: Array<{
    institution: string;
    degree: string;
    field: string | null;
    startDate: string | null;
    endDate: string | null;
  }>;
  projects: Array<{
    name: string;
    description: string;
    technologies: string[];
    url: string | null;
  }>;
  certifications: Array<{
    name: string;
    issuer: string | null;
    date: string | null;
  }>;
  achievements: Array<{
    title: string;
    description: string;
  }>;
}

export interface ResumeAiAnalysis {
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

export interface ResumeItem {
  id: string;
  _id?: string;
  candidateId: string;
  fileName: string;
  storedFileName: string;
  mimeType: string;
  fileSize: number;
  storageKey: string;
  storageUrl: string;
  isActive: boolean;
  status: 'uploaded' | 'extracting' | 'analyzing' | 'completed' | 'failed';
  extractedText?: string;
  parsedData?: ResumeParsedData;
  aiAnalysis?: ResumeAiAnalysis;
  uploadedAt: string;
  processedAt?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SkillMatchDetail {
  skill: string;
  normalizedSkill: string;
  matched: boolean;
  isRequired: boolean;
  candidateEvidence?: string;
}

export interface CandidateMatchItem {
  id: string;
  jobId: string;
  candidateId: string | { _id: string; firstName: string; lastName: string; email: string; avatarUrl?: string };
  applicationId: string | { _id: string; status: string; appliedAt: string };
  overallScore: number;
  skillScore: number;
  experienceScore: number;
  requiredSkillScore: number;
  projectEvidenceScore: number;
  educationCertificationScore: number;
  roleAlignmentScore: number;
  matchedSkills: SkillMatchDetail[];
  missingSkills: SkillMatchDetail[];
  partialSkills: SkillMatchDetail[];
  strengths: string[];
  skillGaps: string[];
  experienceEvidence: string[];
  projectEvidence: string[];
  recommendations: 'Strong Match' | 'Potential Match' | 'Needs Review';
  concerns: string[];
  explanation: string;
  confidence: number;
  modelVersion: string;
  reviewNotes?: string;
  calculatedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ScreeningBrief {
  overallScore: number;
  recommendation: 'Strong Match' | 'Potential Match' | 'Needs Review';
  dimensionScores: {
    skillScore: number;
    experienceScore: number;
    requiredSkillScore: number;
    projectEvidenceScore: number;
    educationCertificationScore: number;
    roleAlignmentScore: number;
  };
  strongMatches: string[];
  partialMatches: string[];
  missingOrUnclear: string[];
  evidence: string[];
  concerns: string[];
  interviewFocus: string[];
  confidence: 'high' | 'medium' | 'low';
}

export interface AuditLogItem {
  id: string;
  actorUserId?: string;
  action: string;
  targetUserId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export class ApiClientError extends Error {
  public code: string;
  public statusCode?: number;

  constructor(message: string, code: string = 'UNKNOWN_ERROR', statusCode?: number) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

let accessTokenMemory: string | null = null;

export function setMemoryAccessToken(token: string | null) {
  accessTokenMemory = token;
}

export function getMemoryAccessToken(): string | null {
  return accessTokenMemory;
}

export function normalizeResume(raw: unknown): ResumeItem {
  if (!raw || typeof raw !== 'object') return raw as ResumeItem;
  const obj = raw as Record<string, unknown>;
  const id = String(obj.id || obj._id || '');
  return {
    ...(obj as unknown as ResumeItem),
    id,
    _id: id,
  };
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {}),
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (accessTokenMemory && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${accessTokenMemory}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });

    const body = await response.json();

    if (!response.ok || body.success === false) {
      const errObj = body.error || {};
      throw new ApiClientError(
        errObj.message || body.message || `HTTP Error ${response.status}`,
        errObj.code || 'API_ERROR',
        response.status
      );
    }

    return body.data as T;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    throw new ApiClientError(
      (error as Error).message || 'Failed to communicate with HireMind AI server',
      'NETWORK_ERROR'
    );
  }
}

export const apiClient = {
  getHealth: () => request<unknown>('/health'),

  // Auth endpoints
  register: (payload: unknown) => request<{ user: UserProfile; accessToken: string }>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: unknown) => request<{ user: UserProfile; accessToken: string }>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  refresh: () => request<{ user: UserProfile; accessToken: string }>('/auth/refresh', { method: 'POST' }),
  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),
  getMe: () => request<{ user: UserProfile }>('/auth/me'),
  forgotPassword: (email: string) => request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (payload: unknown) => request<{ message: string }>('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  verifyEmail: (token: string) => request<{ message: string }>('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) }),

  // User endpoints
  updateProfile: (payload: unknown) => request<{ user: UserProfile }>('/users/me', { method: 'PATCH', body: JSON.stringify(payload) }),

  // Admin endpoints
  adminGetUsers: (params?: string) => request<{ users: UserProfile[]; pagination: { total: number; page: number; limit: number; totalPages: number } }>(`/admin/users${params ? `?${params}` : ''}`),
  adminUpdateRole: (userId: string, role: string) => request<{ user: UserProfile }>(`/admin/users/${userId}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  adminUpdateStatus: (userId: string, isActive: boolean) => request<{ user: UserProfile }>(`/admin/users/${userId}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),

  // Job endpoints
  getJobs: (params?: string) => request<{ items: JobItem[]; page: number; limit: number; total: number; totalPages: number }>(`/jobs${params ? `?${params}` : ''}`),
  getJobById: (id: string) => request<{ job: JobItem; applicantCount?: number }>(`/jobs/${id}`),
  createJob: (payload: unknown) => request<{ job: JobItem }>('/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  updateJob: (id: string, payload: unknown) => request<{ job: JobItem }>(`/jobs/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteJob: (id: string) => request<{ message: string }>(`/jobs/${id}`, { method: 'DELETE' }),
  publishJob: (id: string) => request<{ job: JobItem }>(`/jobs/${id}/publish`, { method: 'POST' }),
  pauseJob: (id: string) => request<{ job: JobItem }>(`/jobs/${id}/pause`, { method: 'POST' }),
  closeJob: (id: string) => request<{ job: JobItem }>(`/jobs/${id}/close`, { method: 'POST' }),

  // Application endpoints
  applyToJob: (jobId: string, payload: unknown) => request<{ application: ApplicationItem }>(`/jobs/${jobId}/apply`, { method: 'POST', body: JSON.stringify(payload) }),
  getMyApplications: () => request<{ applications: ApplicationItem[] }>('/applications/me'),
  getApplicationById: (id: string) => request<{ application: ApplicationItem; candidateProfile: CandidateProfileData | null }>(`/applications/${id}`),
  getApplicationWorkspace: (id: string) =>
    request<{
      application: ApplicationItem;
      job: JobItem;
      candidate: UserProfile;
      candidateProfile: CandidateProfileData | null;
      resume: ResumeItem | null;
      match: CandidateMatchItem | null;
      screeningBrief: ScreeningBrief;
      auditLogs: AuditLogItem[];
    }>(`/applications/${id}/workspace`),
  withdrawApplication: (id: string) => request<{ application: ApplicationItem }>(`/applications/${id}/withdraw`, { method: 'POST' }),
  getJobApplications: (jobId: string, params?: string) => request<{ applications: ApplicationItem[]; page: number; limit: number; total: number; totalPages: number }>(`/jobs/${jobId}/applications${params ? `?${params}` : ''}`),
  updateApplicationStatus: (id: string, status: string) => request<{ application: ApplicationItem }>(`/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  updateApplicationNotes: (id: string, recruiterNotes: string) => request<{ application: ApplicationItem }>(`/applications/${id}/notes`, { method: 'PATCH', body: JSON.stringify({ recruiterNotes }) }),

  // Candidate Profile endpoints
  getCandidateProfile: () => request<{ profile: CandidateProfileData }>('/candidates/profile/me'),
  updateCandidateProfile: (payload: unknown) => request<{ profile: CandidateProfileData }>('/candidates/profile/me', { method: 'PUT', body: JSON.stringify(payload) }),

  // Resume Intelligence endpoints
  uploadResume: async (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    const res = await request<{ resume: unknown }>('/resumes/upload', { method: 'POST', body: formData });
    return { resume: normalizeResume(res.resume) };
  },
  getMyResumes: async () => {
    const res = await request<{ resumes: unknown[] }>('/resumes/me');
    return { resumes: (res.resumes || []).map(normalizeResume) };
  },
  getResumeById: async (id: string) => {
    if (!id || id === 'undefined') {
      throw new ApiClientError('Invalid resume ID provided.', 'INVALID_RESUME_ID', 400);
    }
    const res = await request<{ resume: unknown }>(`/resumes/${id}`);
    return { resume: normalizeResume(res.resume) };
  },
  processResume: async (id: string) => {
    if (!id || id === 'undefined') {
      throw new ApiClientError('Invalid resume ID provided for AI processing.', 'INVALID_RESUME_ID', 400);
    }
    const res = await request<{ resume: unknown }>(`/resumes/${id}/process`, { method: 'POST' });
    return { resume: normalizeResume(res.resume) };
  },
  setActiveResume: async (id: string) => {
    if (!id || id === 'undefined') {
      throw new ApiClientError('Invalid resume ID provided.', 'INVALID_RESUME_ID', 400);
    }
    const res = await request<{ resume: unknown }>(`/resumes/${id}/active`, { method: 'PATCH' });
    return { resume: normalizeResume(res.resume) };
  },
  deleteResume: async (id: string) => {
    if (!id || id === 'undefined') {
      throw new ApiClientError('Invalid resume ID provided.', 'INVALID_RESUME_ID', 400);
    }
    return request<{ message: string }>(`/resumes/${id}`, { method: 'DELETE' });
  },

  // AI Candidate Matching endpoints
  analyzeJobMatches: (jobId: string, forceRecalculate = false) =>
    request<{ totalApplicants: number; processed: number; successful: number; failed: number; matches: CandidateMatchItem[] }>(
      `/jobs/${jobId}/matches/analyze`,
      { method: 'POST', body: JSON.stringify({ forceRecalculate }) }
    ),
  getJobMatches: (jobId: string, params?: string) =>
    request<{ matches: CandidateMatchItem[]; count: number }>(`/jobs/${jobId}/matches${params ? `?${params}` : ''}`),
  getCandidateMatch: (jobId: string, candidateId: string) =>
    request<{ match: CandidateMatchItem }>(`/jobs/${jobId}/matches/${candidateId}`),
  recalculateCandidateMatch: (jobId: string, candidateId: string) =>
    request<{ match: CandidateMatchItem }>(`/jobs/${jobId}/matches/${candidateId}/recalculate`, { method: 'POST' }),
  updateCandidateMatchNotes: (jobId: string, candidateId: string, reviewNotes: string) =>
    request<{ message: string }>(`/jobs/${jobId}/matches/${candidateId}/notes`, { method: 'PATCH', body: JSON.stringify({ reviewNotes }) }),

  // Notification endpoints
  getMyNotifications: () => request<{ notifications: NotificationItem[]; unreadCount: number }>('/notifications'),
  markNotificationAsRead: (id: string) => request<{ notification: NotificationItem }>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsAsRead: () => request<{ message: string }>('/notifications/read-all', { method: 'PATCH' }),
};
