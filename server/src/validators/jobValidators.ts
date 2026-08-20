import { z } from 'zod';

export const createJobSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(150),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  department: z.string().min(2, 'Department is required'),
  location: z.string().min(2, 'Location is required'),
  employmentType: z.enum(['full_time', 'part_time', 'contract', 'internship', 'freelance']),
  workplaceType: z.enum(['onsite', 'hybrid', 'remote']),
  experienceLevel: z.enum(['entry', 'junior', 'mid', 'senior', 'lead']),
  salaryRange: z
    .object({
      min: z.number().nonnegative().optional(),
      max: z.number().nonnegative().optional(),
      currency: z.string().default('USD').optional(),
    })
    .optional(),
  skills: z.array(z.string()).min(1, 'At least 1 required skill must be specified'),
  requirements: z.array(z.string()).min(1, 'At least 1 requirement must be specified'),
  responsibilities: z.array(z.string()).min(1, 'At least 1 responsibility must be specified'),
  benefits: z.array(z.string()).optional(),
  status: z.enum(['draft', 'published', 'paused', 'closed']).default('draft'),
  applicationDeadline: z.string().optional(),
});

export const updateJobSchema = createJobSchema.partial();
