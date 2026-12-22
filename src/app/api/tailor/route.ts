import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { resolveSampleRequest } from '@/lib/demo-policy';

// Runtime configuration
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => null);
    const sample = resolveSampleRequest(body);
    if (!sample) {
      return NextResponse.json(
        {
          error: 'Sample only',
          details: 'This public demo accepts a built-in sample selection only. Please do not submit real resumes or job descriptions.',
        },
        { status: 400 }
      );
    }
    const { resume, jobDescription: job } = sample;

    // 2. Validate API key
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      console.error('❌ GOOGLE_API_KEY is missing from environment variables.');
      return NextResponse.json(
        {
          error: 'Configuration Error',
          details: 'GOOGLE_API_KEY is not configured on the server. Please add it to your Vercel / environment settings.',
        },
        { status: 500 }
      );
    }

    // 3. Estimate token count and truncate if oversized to protect free tier
    const MAX_JOB_CHARS = 4000;
    const MAX_RESUME_CHARS = 6000;

    const trimmedJob = job.length > MAX_JOB_CHARS
      ? job.substring(0, MAX_JOB_CHARS) + "\n...[truncated for length]"
      : job;

    const trimmedResume = resume.length > MAX_RESUME_CHARS
      ? resume.substring(0, MAX_RESUME_CHARS) + "\n...[truncated for length]"
      : resume;

    // 4. Construct professional ATS optimization prompt
    const prompt = `You are an expert Executive Resume Consultant and ATS (Applicant Tracking System) Specialist.

Your task is to tailor the candidate's resume to match the target job description while maintaining 100% factual accuracy.

CRITICAL INSTRUCTIONS:
1. PRESERVE FACTUAL ACCURACY: Keep all candidate names, dates, companies, degrees, and core career chronology from the original resume. Do not invent false companies or qualifications.
2. ATS OPTIMIZATION: Re-phrase bullet points to emphasize relevant skills, accomplishments, and keywords found in the job description using strong action verbs and quantified impact (metrics/percentages) where applicable.
3. PROFESSIONAL STRUCTURE: Format the output cleanly in standard GitHub Markdown:
   - # [Candidate Full Name]
   - Contact Info (Email | Phone | Location | Links)
   - ## Professional Summary (2-3 punchy lines tailored to the role)
   - ## Core Competencies & Skills (categorized list)
   - ## Professional Experience (Job Title | Company | Dates with bullet points)
   - ## Education & Certifications
   - ## Key Projects (if applicable)
4. OUTPUT FORMAT: Output ONLY the tailored resume text in markdown. Do NOT enclose the entire response in extra \`\`\`markdown code fences.

---
TARGET JOB DESCRIPTION:
${trimmedJob}

---
CANDIDATE RESUME:
${trimmedResume}

---
TAILORED RESUME:`;

    const genAI = new GoogleGenerativeAI(apiKey);

    // List of models to try in order of preference
    const candidateModels = ['gemini-2.5-flash', 'gemini-1.5-flash', 'gemini-2.0-flash'];
    let lastError: Error | null = null;
    let generatedText: string | null = null;

    for (const modelName of candidateModels) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        if (text && text.trim()) {
          // Clean any surrounding markdown code blocks if the model wrapped it
          let cleaned = text.trim();
          if (cleaned.startsWith('```markdown')) {
            cleaned = cleaned.replace(/^```markdown\s*/, '').replace(/```$/, '').trim();
          } else if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/^```\s*/, '').replace(/```$/, '').trim();
          }

          generatedText = cleaned;
          break;
        }
      } catch (err) {
        lastError = err as Error;
        console.warn(`Model ${modelName} failed; trying fallback.`);
      }
    }

    if (!generatedText) {
      throw lastError || new Error('Failed to generate tailored resume content.');
    }

    return NextResponse.json({ result: generatedText });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const lower = errorMessage.toLowerCase();

    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
      console.warn('⚠️ Rate limit exceeded on Gemini API');
      return NextResponse.json(
        {
          error: 'Rate Limit Exceeded',
          details: 'The AI service quota was temporarily exceeded. Please wait and try again.',
          retryAfter: 60,
        },
        { status: 429 }
      );
    }

    console.error('Error in /api/tailor.');
    return NextResponse.json(
      {
        error: 'Failed to tailor resume',
        details: 'The AI service could not complete the sample. Please try again.',
      },
      { status: 500 }
    );
  }
}
