import { GoogleGenAI } from "@google/genai";
import config from "../config/config.js";
import * as z from "zod";
import puppeteer from "puppeteer";

// ========================================
// GEMINI INITIALIZATION
// ========================================

const ai = new GoogleGenAI({
  apiKey: config.GEMINI_API_KEY,
});

// ========================================
// INTERVIEW REPORT SCHEMA
// ========================================

const interviewReportQuestion = z.object({
  matchScore: z.number().int().min(0).max(100),

  title: z.string(),

  technicalQuestion: z.array(
    z.object({
      question: z.string(),
      intention: z.string(),
      answerApproach: z.string(),
    }),
  ),

  behavioralQuestion: z.array(
    z.object({
      question: z.string(),
      intention: z.string(),
      answerApproach: z.string(),
    }),
  ),

  skillGap: z.array(
    z.object({
      skill: z.string(),
      severity: z.enum(["low", "medium", "high"]),
    }),
  ),

  preparationPlan: z.array(
    z.object({
      day: z.number().int(),
      focus: z.string(),
      task: z.array(z.string()),
    }),
  ),
});

// ========================================
// GENERATE INTERVIEW REPORT
// ========================================

const generateInterviewReport = async ({
  resume,
  selfDescription,
  jobDescription,
}) => {
  try {
    const prompt = `
You are an expert technical interviewer, hiring manager, and career coach.

Analyze the candidate's resume, self-description, and target job description.

CANDIDATE RESUME:
${resume || "Not provided"}

CANDIDATE SELF DESCRIPTION:
${selfDescription || "Not provided"}

TARGET JOB DESCRIPTION:
${jobDescription}

Generate a realistic and honest interview preparation report.

MATCH SCORE:
Calculate matchScore from 0 to 100 based ONLY on current skills and experience.

TECHNICAL QUESTIONS:
Generate exactly 8 technical questions.

Each question must contain:
- question
- intention
- answerApproach

BEHAVIORAL QUESTIONS:
Generate exactly 5 behavioral questions.

Each question must contain:
- question
- intention
- answerApproach

SKILL GAP:
Generate up to 5 meaningful skill gaps.

Each skill gap must contain:
- skill
- severity

Severity must be one of:
- low
- medium
- high

PREPARATION PLAN:
Generate exactly 7 days.

Each day must contain:
- day
- focus
- task

Task must be an array of strings.

IMPORTANT:

Do not invent candidate experience or qualifications.

Return ONLY valid JSON with these fields:

matchScore
title
technicalQuestion
behavioralQuestion
skillGap
preparationPlan
`;

    const interaction = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",

      contents: prompt,

      config: {
        responseMimeType: "application/json",

        responseJsonSchema: z.toJSONSchema(interviewReportQuestion),
      },
    });

    const rawText = interaction.text;

    if (!rawText) {
      throw new Error("Empty response received from Gemini API");
    }

    const parsedReport = JSON.parse(rawText);

    const validatedReport = interviewReportQuestion.parse(parsedReport);

    return validatedReport;
  } catch (error) {
    console.error("Interview report generation error:", error);

    throw error;
  }
};

// ========================================
// HTML TO PDF GENERATOR
// ========================================

const generatePdfFromHtml = async (html) => {
  if (typeof html !== "string" || !html.trim()) {
    throw new Error("Resume HTML is empty or invalid");
  }

  let browser;

  try {
    console.log("Launching Puppeteer browser...");

    // Get Chrome executable path
    const executablePath = puppeteer.executablePath();

    console.log(
      "Puppeteer cache directory:",
      process.env.PUPPETEER_CACHE_DIR || "Default cache directory",
    );

    console.log("Chrome executable path:", executablePath);

    // Launch Chrome
    browser = await puppeteer.launch({
      headless: true,

      executablePath,

      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--no-zygote",
        "--disable-extensions",
      ],
    });

    console.log("Puppeteer browser launched successfully");

    const page = await browser.newPage();

    await page.setViewport({
      width: 1200,
      height: 1600,
      deviceScaleFactor: 1,
    });

    await page.setContent(html, {
      waitUntil: "load",
      timeout: 60000,
    });

    console.log("Resume HTML loaded successfully");

    // Generate PDF

    const pdfBytes = await page.pdf({
      format: "A4",

      printBackground: true,

      preferCSSPageSize: true,

      displayHeaderFooter: false,

      margin: {
        top: "20px",
        right: "20px",
        bottom: "20px",
        left: "20px",
      },
    });

    const pdfBuffer = Buffer.from(pdfBytes);

    // Validate PDF

    if (!pdfBuffer.length || pdfBuffer.subarray(0, 5).toString() !== "%PDF-") {
      throw new Error("Invalid PDF buffer generated");
    }

    console.log(`PDF generated successfully. Size: ${pdfBuffer.length} bytes`);

    return pdfBuffer;
  } catch (error) {
    console.error("PUPPETEER PDF GENERATION ERROR:", error);

    throw error;
  } finally {
    if (browser) {
      try {
        await browser.close();

        console.log("Puppeteer browser closed successfully");
      } catch (closeError) {
        console.error("Browser closing error:", closeError);
      }
    }
  }
};

// ========================================
// GENERATE RESUME PDF
// ========================================

export const generateResumePdf = async ({
  resume,
  selfDescription,
  jobDescription,
}) => {
  try {
    console.log("Starting AI resume generation...");

    // ========================================
    // VALIDATION SCHEMA
    // ========================================

    const resumePdfSchema = z.object({
      html: z.string().min(1),
    });

    // ========================================
    // RESUME GENERATION PROMPT
    // ========================================

    const prompt = `
You are an expert professional resume writer and senior recruiter.

Create a realistic, human-written, ATS-friendly resume in HTML.

========================
CANDIDATE INFORMATION
========================

CANDIDATE RESUME:

${resume || "Not provided"}

CANDIDATE SELF DESCRIPTION:

${selfDescription || "Not provided"}

TARGET JOB DESCRIPTION:

${jobDescription}

========================
CORE RULES
========================

1. Never invent candidate information.
2. Never create fake companies, projects or qualifications.
3. Use only information provided.
4. Create a professional ATS-friendly resume.
5. Use a simple single-column layout.
6. Use black text on a white background.
7. Do not use icons, emojis, images or graphics.
8. Use Arial or Times New Roman.
9. Use standard resume headings.
10. Customize the resume according to the job description.
11. Keep the resume between 1-2 pages when appropriate.
12. Use concise professional language.

========================
ATS REQUIREMENTS
========================

Use standard sections when relevant:

SUMMARY
SKILLS
EXPERIENCE
PROJECTS
EDUCATION
CERTIFICATIONS

Do not force sections that have no meaningful information.

Avoid:
- Tables for layout
- Multiple columns
- Sidebars
- Icons
- Emojis
- Images
- Charts
- Skill bars
- Decorative elements
- Complex CSS

========================
CONTENT ACCURACY
========================

Never:
- Invent experience.
- Invent achievements.
- Invent certifications.
- Invent education.
- Invent contact information.
- Add fake performance metrics.
- Add unsupported technologies.

Use only information supported by the candidate data.

========================
VISUAL DESIGN
========================

The resume should resemble a professionally created Microsoft Word resume.

Use:

Background: #FFFFFF
Text: #000000
Font: Arial, Helvetica, sans-serif

Use a clean professional hierarchy.

Candidate name:
20-24px bold.

Section headings:
11-13px bold uppercase.

Body:
9.5-11px.

========================
HTML REQUIREMENTS
========================

Return a complete HTML document.

Include:

<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Resume</title>

<style>

@page {
  size: A4;
  margin: 12mm 14mm;
}

body {
  background: #FFFFFF;
  color: #000000;
  font-family: Arial, Helvetica, sans-serif;
}

</style>

</head>

<body>

Resume content here.

</body>
</html>

All CSS must be inside the style tag.

Do not use:
- External CSS
- External fonts
- External images
- JavaScript
- External resources

Make the HTML suitable for Puppeteer PDF generation.

========================
FINAL RESPONSE
========================

Return ONLY valid JSON.

The JSON must contain exactly one property:

{
  "html": "COMPLETE HTML DOCUMENT HERE"
}

Do not return Markdown.

Do not add explanations.

Do not add additional JSON properties.
`;

    // ========================================
    // GEMINI API REQUEST
    // ========================================

    console.log("Sending resume request to Gemini...");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",

      contents: prompt,

      config: {
        responseMimeType: "application/json",

        responseJsonSchema: z.toJSONSchema(resumePdfSchema),
      },
    });

    const rawText = response.text;

    if (!rawText) {
      throw new Error("Empty response received from Gemini API");
    }

    // ========================================
    // PARSE GEMINI RESPONSE
    // ========================================

    const parsedResponse = JSON.parse(rawText);

    const validatedResponse = resumePdfSchema.parse(parsedResponse);

    console.log("Resume HTML generated successfully");

    // ========================================
    // HTML TO PDF
    // ========================================

    const pdfBuffer = await generatePdfFromHtml(validatedResponse.html);

    console.log("Resume PDF generated successfully");

    return pdfBuffer;
  } catch (error) {
    console.error("RESUME GENERATION ERROR:", error);

    throw error;
  }
};

// ========================================
// EXPORT
// ========================================

export default generateInterviewReport;
