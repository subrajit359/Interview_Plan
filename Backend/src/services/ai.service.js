const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")

const hasDirectGeminiKey = Boolean(process.env.GOOGLE_GENAI_API_KEY)
const hasReplitGeminiIntegration = Boolean(process.env.AI_INTEGRATIONS_GEMINI_BASE_URL && process.env.AI_INTEGRATIONS_GEMINI_API_KEY)

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY || process.env.AI_INTEGRATIONS_GEMINI_API_KEY || "local-development-key",
    httpOptions: !hasDirectGeminiKey && hasReplitGeminiIntegration
        ? {
            apiVersion: "",
            baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL
        }
        : undefined
})

const AI_TIMEOUT_MS = 60000

function withTimeout(promise, ms, label) {
    const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`${label} timed out after ${ms / 1000}s`)), ms)
    )
    return Promise.race([ promise, timeout ])
}


const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    if (!hasDirectGeminiKey && !hasReplitGeminiIntegration) {
        const titleMatch = jobDescription?.match(/(?:title|role|position)[:\\s-]+([^\\n.]+)/i)
        const title = titleMatch?.[1]?.trim() || "Target Role"

        return {
            matchScore: 78,
            title,
            technicalQuestions: [
                {
                    question: "Walk through a relevant project from your background and explain the tradeoffs you made.",
                    intention: "Evaluates depth of experience, technical communication, and decision-making.",
                    answer: "Use a concise problem-action-result structure. Explain the goal, constraints, technologies used, tradeoffs considered, and measurable outcome."
                },
                {
                    question: "How would you approach learning a missing skill required for this role?",
                    intention: "Checks adaptability and ownership of growth areas.",
                    answer: "Name the skill, outline a short learning plan, describe practice projects, and connect the plan directly to the role's responsibilities."
                }
            ],
            behavioralQuestions: [
                {
                    question: "Tell me about a time you handled ambiguity or changing requirements.",
                    intention: "Assesses communication, resilience, and prioritization under uncertainty.",
                    answer: "Describe the situation, how you clarified priorities, what you communicated to stakeholders, and the outcome."
                },
                {
                    question: "Describe a time you received difficult feedback.",
                    intention: "Measures self-awareness and coachability.",
                    answer: "Share the feedback, your initial response, what you changed, and how the change improved future work."
                }
            ],
            skillGaps: [
                {
                    skill: "Role-specific experience highlighted in the job description",
                    severity: "medium"
                },
                {
                    skill: "Interview storytelling with concrete metrics",
                    severity: "low"
                }
            ],
            preparationPlan: [
                {
                    day: 1,
                    focus: "Role alignment",
                    tasks: [ "Compare your resume against the job description", "Prepare three stories that map to the role's top requirements" ]
                },
                {
                    day: 2,
                    focus: "Technical readiness",
                    tasks: [ "Review core concepts for the role", "Practice explaining one project end-to-end" ]
                },
                {
                    day: 3,
                    focus: "Mock interview",
                    tasks: [ "Answer five behavioral questions aloud", "Refine answers to include outcomes and metrics" ]
                }
            ]
        }
    }


    const prompt = `Generate an interview report for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}
`

    const response = await withTimeout(
        ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: zodToJsonSchema(interviewReportSchema),
            }
        }),
        AI_TIMEOUT_MS,
        "Interview report generation"
    )

    return JSON.parse(response.text)
}


/**
 * Generates a resume as an HTML string using AI.
 * Returns HTML only — no PDF conversion needed; the browser handles printing.
 */
async function generateResumeHtml({ resume, selfDescription, jobDescription }) {
    if (!hasDirectGeminiKey && !hasReplitGeminiIntegration) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Resume Preview</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 24px; color: #222; }
  h1 { font-size: 1.8rem; margin-bottom: 4px; }
  h2 { font-size: 1.1rem; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin-top: 20px; }
  p, li { line-height: 1.6; }
  @media print { body { margin: 20px; } }
</style>
</head>
<body>
  <h1>Resume Preview</h1>
  <p><em>AI resume generation requires a Gemini API key. Connect one in your environment settings to generate a tailored resume.</em></p>
  <h2>Profile Summary</h2>
  <p>${selfDescription || resume || "No profile information provided."}</p>
</body>
</html>`
    }

    const resumeHtmlSchema = z.object({
        html: z.string().describe("The full HTML content of the resume, including embedded CSS in a <style> tag inside <head>. Should be a complete, standalone HTML document.")
    })

    const prompt = `Generate a professional, ATS-friendly resume in HTML for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}

                        Requirements:
                        - Return a complete, standalone HTML document with embedded CSS in a <style> tag
                        - Add @media print styles so it prints cleanly to PDF
                        - Keep it 1-2 pages when printed, focus on quality over length
                        - Use clean, professional typography — no external fonts or images
                        - Tailor the content to highlight what's most relevant for the job description
                        - Content should sound natural and human-written, not AI-generated
                        - Make it ATS-friendly (avoid tables, text boxes, or columns for main content)
                    `

    const response = await withTimeout(
        ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: zodToJsonSchema(resumeHtmlSchema),
            }
        }),
        AI_TIMEOUT_MS,
        "Resume HTML generation"
    )

    const { html } = JSON.parse(response.text)
    return html
}


module.exports = { generateInterviewReport, generateResumeHtml }
