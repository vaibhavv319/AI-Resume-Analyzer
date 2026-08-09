import "dotenv/config";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

/**
 * Builds a strict, structured prompt so the LLM behaves like a
 * deterministic scoring engine rather than a free-form chatbot.
 * Two things make this reliable in an interview-defensible way:
 *  1. We give the model a fixed JSON schema and forbid prose outside it.
 *  2. We use Groq's response_format: { type: "json_object" } so the
 *     API itself enforces valid JSON (fewer parsing failures).
 */
const buildPrompt = (resumeText, targetRole, jobDescription) => {
  return `You are an expert technical recruiter and ATS (Applicant Tracking System) evaluator
specializing in screening resumes for FRESHER / entry-level software engineering roles.

Analyze the resume text below and return ONLY a JSON object (no markdown, no commentary)
matching exactly this schema:

{
  "atsScore": number (0-100, overall resume quality + ATS-friendliness),
  "summary": string (2-3 sentence overall verdict),
  "strengths": string[] (3-5 concrete strengths),
  "weaknesses": string[] (3-5 concrete weaknesses),
  "missingKeywords": string[] (important skills/keywords for the target role that are missing or under-represented),
  "suggestions": string[] (4-6 specific, actionable fixes the candidate can make),
  "sectionScores": {
    "formatting": number (0-10, ATS-parseable formatting, structure, section headers),
    "skills": number (0-10, relevance and clarity of the skills section),
    "experienceProjects": number (0-10, quality/depth of projects & experience for a fresher),
    "impactMetrics": number (0-10, use of quantified impact e.g. "reduced load time by 30%"),
    "keywordMatch": number (0-10, alignment with the target role / job description)
  }
}

Scoring guidance:
- Be strict but fair for a FRESHER (no full-time experience expected). Judge projects,
  internships, DSA/coursework, and relevant coursework instead of penalizing lack of jobs.
- Reward quantified impact, action verbs, clear tech stacks, and clean structure.
- Penalize vague bullet points, walls of text, missing contact/links, and generic objectives.
- If a target role or job description is provided, weight "keywordMatch" and
  "missingKeywords" against it. If not provided, evaluate generally against
  common fresher software engineering expectations (DSA, one solid tech stack,
  2-3 real projects, GitHub/LinkedIn links).

Target role: ${targetRole || "Software Engineer (Fresher)"}

Job description (may be empty): """${jobDescription || "N/A"}"""

Resume text: """${resumeText}"""`;
};

export const analyzeResumeWithGroq = async (
  resumeText,
  targetRole,
  jobDescription
) => {
  const prompt = buildPrompt(resumeText, targetRole, jobDescription);

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content:
          "You are a precise JSON-only API. You never include text outside the JSON object.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.3, // lower = more consistent/deterministic scoring
    response_format: { type: "json_object" },
    max_tokens: 1500,
  });

  const raw = completion.choices[0]?.message?.content || "{}";
  return safeParseAnalysis(raw);
};

const safeParseAnalysis = (raw) => {
  try {
    const parsed = JSON.parse(raw);
    return normalizeAnalysis(parsed);
  } catch (err) {
    throw new Error("Failed to parse AI response as JSON: " + err.message);
  }
};

// Defensive defaults so a slightly malformed model response never
// crashes the API or breaks the frontend.
const normalizeAnalysis = (a) => ({
  atsScore: clamp(a.atsScore, 0, 100, 0),
  summary: a.summary || "",
  strengths: Array.isArray(a.strengths) ? a.strengths : [],
  weaknesses: Array.isArray(a.weaknesses) ? a.weaknesses : [],
  missingKeywords: Array.isArray(a.missingKeywords) ? a.missingKeywords : [],
  suggestions: Array.isArray(a.suggestions) ? a.suggestions : [],
  sectionScores: {
    formatting: clamp(a.sectionScores?.formatting, 0, 10, 0),
    skills: clamp(a.sectionScores?.skills, 0, 10, 0),
    experienceProjects: clamp(a.sectionScores?.experienceProjects, 0, 10, 0),
    impactMetrics: clamp(a.sectionScores?.impactMetrics, 0, 10, 0),
    keywordMatch: clamp(a.sectionScores?.keywordMatch, 0, 10, 0),
  },
});

const clamp = (val, min, max, fallback) => {
  const n = Number(val);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};
