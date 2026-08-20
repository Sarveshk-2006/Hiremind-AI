import { Request, Response } from 'express';
import { CandidateProfile } from '../models/CandidateProfile';
import mongoose from 'mongoose';

// GET /api/candidates/profile/me
export async function getMyProfile(req: Request, res: Response): Promise<void> {
  const userId = new mongoose.Types.ObjectId(req.user!.userId);

  let profile = await CandidateProfile.findOne({ userId });
  if (!profile) {
    // Create initial candidate profile if none exists
    profile = await CandidateProfile.create({
      userId,
      skills: [],
      education: [],
      experience: [],
      projects: [],
      certifications: [],
    });
  }

  res.status(200).json({
    success: true,
    data: {
      profile: profile.toJSON(),
    },
  });
}

// PUT /api/candidates/profile/me
export async function updateMyProfile(req: Request, res: Response): Promise<void> {
  const userId = new mongoose.Types.ObjectId(req.user!.userId);

  const {
    headline,
    bio,
    location,
    phone,
    skills,
    yearsOfExperience,
    education,
    experience,
    projects,
    certifications,
    linkedinUrl,
    githubUrl,
    portfolioUrl,
    resumeUrl,
    resumeFileName,
  } = req.body;

  let profile = await CandidateProfile.findOne({ userId });
  if (!profile) {
    profile = new CandidateProfile({ userId });
  }

  if (headline !== undefined) profile.headline = headline;
  if (bio !== undefined) profile.bio = bio;
  if (location !== undefined) profile.location = location;
  if (phone !== undefined) profile.phone = phone;
  if (skills !== undefined) profile.skills = skills;
  if (yearsOfExperience !== undefined) profile.yearsOfExperience = yearsOfExperience;
  if (education !== undefined) profile.education = education;
  if (experience !== undefined) profile.experience = experience;
  if (projects !== undefined) profile.projects = projects;
  if (certifications !== undefined) profile.certifications = certifications;
  if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl;
  if (githubUrl !== undefined) profile.githubUrl = githubUrl;
  if (portfolioUrl !== undefined) profile.portfolioUrl = portfolioUrl;
  if (resumeUrl !== undefined) profile.resumeUrl = resumeUrl;
  if (resumeFileName !== undefined) profile.resumeFileName = resumeFileName;

  await profile.save();

  res.status(200).json({
    success: true,
    data: {
      profile: profile.toJSON(),
    },
  });
}
