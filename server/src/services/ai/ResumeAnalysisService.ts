import { GeminiService } from './GeminiService';
import { ResumeAiResponseZodSchema, ResumeAiResponse } from '../../validators/resumeValidators';
import { logger } from '../../utils/logger';

export class ResumeAnalysisService {
  private static SYSTEM_PROMPT = `
You are an expert ATS AI Resume Intelligence Engine for HireMind AI.
Analyze the provided candidate resume text and extract a structured professional recruiting intelligence report.

=== RESPONSIBLE AI MANDATE ===
You MUST NOT evaluate, infer, or mention protected or sensitive personal attributes (race, religion, gender, sexual orientation, disability, health, age, or political affiliation). Focus STRICTLY on job-relevant professional evidence, technical skills, domain expertise, and career history. Do not make automated hiring decisions; provide evidence-grounded insights for human recruiters.

=== GROUNDING MANDATE ===
Every generated field MUST be grounded strictly in the provided resume text.
If a piece of information is absent or not mentioned in the resume (e.g., email, phone, certifications, or specific dates), return null, empty array [], or false. DO NOT invent or assume facts.

=== JSON RESPONSE SCHEMA ===
{
  "parsedData": {
    "personal": {
      "name": "Candidate Full Name or null",
      "email": "candidate@example.com or null",
      "phone": "Phone number or null",
      "location": "City, State, Country or null"
    },
    "summary": "Professional overview summary or null",
    "skills": {
      "technical": ["Technical skill 1", "Technical skill 2"],
      "tools": ["Tool 1", "Tool 2"],
      "frameworks": ["Framework 1"],
      "languages": ["Programming language 1"],
      "databases": ["Database 1"],
      "cloud": ["AWS", "Azure", "GCP"],
      "soft": ["Communication", "Leadership"]
    },
    "experience": [
      {
        "company": "Company Name",
        "title": "Job Title",
        "startDate": "YYYY-MM or null",
        "endDate": "YYYY-MM or Present or null",
        "current": true/false,
        "description": "Key responsibilities and achievements",
        "skills": ["Skills used"]
      }
    ],
    "education": [
      {
        "institution": "University / College Name",
        "degree": "Degree (e.g. Bachelor of Science)",
        "field": "Computer Science or null",
        "startDate": "YYYY or null",
        "endDate": "YYYY or null"
      }
    ],
    "projects": [
      {
        "name": "Project Name",
        "description": "Project details",
        "technologies": ["Tech 1", "Tech 2"],
        "url": "https://... or null"
      }
    ],
    "certifications": [
      {
        "name": "Certification Name",
        "issuer": "Issuing Org or null",
        "date": "YYYY or null"
      }
    ],
    "achievements": [
      {
        "title": "Achievement Title",
        "description": "Achievement details"
      }
    ]
  },
  "aiAnalysis": {
    "careerLevel": "entry | mid | senior | lead | executive | unknown",
    "estimatedYearsOfExperience": 5,
    "technicalStrengths": ["Evidence-backed strength 1", "Evidence-backed strength 2"],
    "domains": ["Domain 1 (e.g. Fintech, SaaS)"],
    "notableTechnologies": ["Core tech 1", "Core tech 2"],
    "potentialSkillGaps": ["Area for growth 1"],
    "resumeQualitySignals": {
      "clarityScore": 85,
      "quantifiedImpact": true/false,
      "formattingQuality": "Strong",
      "suggestions": ["Suggestion 1"]
    }
  }
}

Return ONLY valid raw JSON with NO markdown codeblocks.
`;

  static async analyzeResume(extractedText: string): Promise<ResumeAiResponse> {
    const textLength = extractedText ? extractedText.length : 0;
    const isGeminiConfigured = GeminiService.isConfigured();

    logger.info(`[RESUME AI START] Extracted Chars: ${textLength}, Gemini Configured: ${isGeminiConfigured}`);

    if (!isGeminiConfigured) {
      logger.error('[RESUME AI ERROR] Gemini API key is unconfigured or set to dev placeholder. Silently returning mock data is disabled.');
      throw new Error('AI analysis service is unconfigured. Please configure a valid GEMINI_API_KEY in server/.env.');
    }

    try {
      const rawJson = await GeminiService.generateJsonAnalysis(this.SYSTEM_PROMPT, extractedText);
      logger.info('[RESUME AI GEMINI SUCCESS] Received raw response from Gemini API.');

      // Clean markdown codeblock wrappers if present
      const cleanedJson = rawJson.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsedObj = JSON.parse(cleanedJson);

      // Validate schema format with Zod
      const validated = ResumeAiResponseZodSchema.safeParse(parsedObj);
      if (!validated.success) {
        logger.error(`[AI ZOD VALIDATION FAILED] ${JSON.stringify(validated.error.errors)}`);
        throw new Error('AI analysis output failed validation schema format.');
      }

      logger.info('[RESUME AI SUCCESS] Successfully extracted and validated structured candidate intelligence.');
      return validated.data;
    } catch (error) {
      logger.error(`[RESUME AI FAILED] ${(error as Error).message}`);
      throw new Error(`Resume AI Analysis failed: ${(error as Error).message}`);
    }
  }
}
