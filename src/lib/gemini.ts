import { GoogleGenAI, Type } from "@google/genai";
import { CVData, InterviewQuestion, CVAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 3000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries > 0 && (error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED'))) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

const cvSchema = {
  type: Type.OBJECT,
  properties: {
    personalInfo: {
      type: Type.OBJECT,
      properties: {
        fullName: { type: Type.STRING },
        phone: { type: Type.STRING },
        email: { type: Type.STRING },
        location: { type: Type.STRING },
        jobTitle: { type: Type.STRING },
      },
      required: ["fullName", "phone", "email", "location", "jobTitle"],
    },
    summary: { type: Type.STRING, description: "Professional Summary: A powerful 3-4 line summary highlighting leadership and key achievements." },
    skills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Technical Skills: List of specific tools, technologies, and competencies." },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          company: { type: Type.STRING },
          role: { type: Type.STRING },
          startDate: { type: Type.STRING },
          endDate: { type: Type.STRING },
          description: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Work Experience achievements: Use bullet points, strong action verbs, and be extremely specific about tools used." },
        },
        required: ["company", "role", "startDate", "endDate", "description"],
      },
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          institution: { type: Type.STRING },
          degree: { type: Type.STRING },
          startDate: { type: Type.STRING },
          endDate: { type: Type.STRING },
          details: { type: Type.STRING },
        },
        required: ["institution", "degree", "startDate", "endDate", "details"],
      },
    },
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.ARRAY, items: { type: Type.STRING } },
          link: { type: Type.STRING },
        },
        required: ["name", "description"],
      },
    },
    certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
    languages: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["personalInfo", "summary", "skills", "experience", "education", "projects", "certifications", "languages"],
};

export async function generateCV(formData: any, jobDescription?: string): Promise<CVData> {
  const prompt = `
    You are a Professional Resume Designer and ATS Optimization Expert. Your goal is to transform the user's information into a high-impact, executive-level CV.
    
    CRITICAL REQUIREMENTS:
    1. NO PLACEHOLDERS: Generate the full content without placeholders or "..." abbreviations. Provide all details for every project mentioned.
    2. SPECIFICITY: Avoid generic fluff. Be extremely specific about tools, technologies, and methodologies used (e.g., C++, HTML, DNA Sequence Analysis).
    3. RICH CONTENT: Ensure the content is detailed enough to fill pages if the experience is rich. Expand on achievements and responsibilities.
    4. FORMATTING: Use bullet points for achievements. Separate sections clearly.
    
    Guidelines:
    1. Format & Structure: Use a clear, reverse-chronological layout. Use specific keys like 'Professional Summary', 'Work Experience', and 'Technical Skills'.
    2. Content Optimization: 
       - Use strong action verbs (e.g., Spearheaded, Orchestrated, Optimized, Mitigated).
       - Quantify achievements whenever possible.
    3. ATS Compliance: Use standard section titles and avoid complex structures.
    
    User Information:
    ${JSON.stringify(formData, null, 2)}
    
    Tone: Professional, authoritative, and results-oriented.
  `;

  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: cvSchema,
      temperature: 0.2,
    },
  }));

  return JSON.parse(response.text || "{}");
}

export async function analyzeAndRewriteCV(input: string | { data: string; mimeType: string }, jobDescription?: string): Promise<{ cv: CVData; analysis: CVAnalysis }> {
  const prompt = `
    You are a Professional Resume Designer specializing in High-Level leadership roles. 
    Your goal is to rewrite the provided document into a world-class, ATS-optimized, executive-level CV.
    
    CRITICAL REQUIREMENTS:
    1. NO PLACEHOLDERS: Generate the full content without placeholders or "..." abbreviations. Provide all details for every project mentioned.
    2. SPECIFICITY: Avoid generic fluff. Be extremely specific about tools, technologies, and methodologies used (e.g., C++, HTML, DNA Sequence Analysis).
    3. RICH CONTENT: Ensure the content is detailed enough to fill pages if the experience is rich. Expand on achievements and responsibilities.
    4. FORMATTING: Use bullet points for achievements. Separate sections clearly.
    
    CORE OBJECTIVES:
    1. QUANTIFY IMPACT: Highlight the massive scale of projects. Specifically look for and emphasize multi-billion or multi-million currency values.
    2. ROLE EVOLUTION: Clearly showcase the career progression from technical/supervisory roles to senior management and executive leadership.
    3. ATS KEYWORDS: Integrate high-level keywords like: Strategic Planning, Risk Mitigation, Resource Optimization, Stakeholder Management.
    
    Rewriting Guidelines:
    1. Format & Structure: Use a clear, reverse-chronological layout.
    2. Content Optimization: Use strong action verbs (e.g., Orchestrated, Spearheaded, Mitigated, Optimized).
    3. ATS Compliance: Use standard section titles and clear structure.
    
    ${jobDescription ? `\nTailor the rewritten CV specifically for this job description:\n${jobDescription}\n` : ""}
    
    Tone: Professional, authoritative, and results-oriented.
  `;

  let contents: any;
  if (typeof input === "string") {
    contents = prompt + "\n\nPasted CV:\n" + input;
  } else {
    contents = {
      parts: [
        { text: prompt },
        { inlineData: { data: input.data, mimeType: input.mimeType } }
      ]
    };
  }

  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: contents,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          cv: cvSchema,
          analysis: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["strengths", "weaknesses", "suggestions"],
          },
        },
        required: ["cv", "analysis"],
      },
      temperature: 0.2,
    },
  }));

  return JSON.parse(response.text || "{}");
}

export async function generateCoverLetter(cvData: CVData, jobDescription?: string): Promise<string> {
  const prompt = `
    Write a professional cover letter based on the following CV data.
    ${jobDescription ? `\nTailor the cover letter specifically for this job description:\n${jobDescription}\n` : ""}
    
    CV Data:
    ${JSON.stringify(cvData, null, 2)}
    
    The cover letter should be well-structured, engaging, and highlight why the candidate is a strong fit. Use Markdown formatting.
  `;

  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      temperature: 0.4,
    },
  }));

  return response.text || "";
}

export async function generateInterviewQuestions(jobTitle: string, jobDescription?: string): Promise<InterviewQuestion[]> {
  const prompt = `
    Provide 5 common job interview questions for the role of "${jobTitle}".
    ${jobDescription ? `\nTailor the questions based on this job description:\n${jobDescription}\n` : ""}
    
    For each question, provide a suggested good answer that highlights professional competence and problem-solving skills.
  `;

  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            suggestedAnswer: { type: Type.STRING },
          },
          required: ["question", "suggestedAnswer"],
        },
      },
      temperature: 0.4,
    },
  }));

  return JSON.parse(response.text || "[]");
}
