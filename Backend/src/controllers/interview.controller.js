const pdfParse = require("pdf-parse")
const { generateInterviewReport, generateResumeHtml } = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport.model")


/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {
    try {
        const { selfDescription, jobDescription } = req.body
        let resumeText = ""

        if (req.file && req.file.buffer) {
            try {
                const pdfData = await pdfParse(req.file.buffer)
                resumeText = pdfData.text?.trim() || ""
                if (!resumeText) {
                    return res.status(400).json({ message: "Your resume file appears to be empty or could not be read. Please try a different PDF, or use the self-description field instead." })
                }
            } catch (err) {
                console.error("PDF parse error:", err.message)
                return res.status(400).json({ message: "Could not read your resume file. Please ensure it is a valid, text-based PDF (not a scanned image), or use the self-description field instead." })
            }
        }

        if (!resumeText && !selfDescription?.trim()) {
            return res.status(400).json({ message: "Please provide a resume or self description." })
        }

        const interViewReportByAi = await generateInterviewReport({
            resume: resumeText,
            selfDescription: selfDescription || "",
            jobDescription
        })

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription: selfDescription || "",
            jobDescription,
            ...interViewReportByAi
        })

        res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport
        })
    } catch (err) {
        console.error("generateInterViewReportController error:", err.message)
        res.status(500).json({ message: "Failed to generate interview report. Please try again." })
    }
}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {
    try {
        const { interviewId } = req.params

        const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

        if (!interviewReport) {
            return res.status(404).json({ message: "Interview report not found." })
        }

        res.status(200).json({
            message: "Interview report fetched successfully.",
            interviewReport
        })
    } catch (err) {
        console.error("getInterviewReportByIdController error:", err.message)
        res.status(500).json({ message: "Failed to fetch interview report." })
    }
}


/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    try {
        const interviewReports = await interviewReportModel
            .find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

        res.status(200).json({
            message: "Interview reports fetched successfully.",
            interviewReports
        })
    } catch (err) {
        console.error("getAllInterviewReportsController error:", err.message)
        res.status(500).json({ message: "Failed to fetch interview reports." })
    }
}


/**
 * @description Controller to generate resume HTML and return it so the frontend can open it for printing.
 */
async function generateResumePdfController(req, res) {
    try {
        const { interviewReportId } = req.params

        const interviewReport = await interviewReportModel.findById(interviewReportId)

        if (!interviewReport) {
            return res.status(404).json({ message: "Interview report not found." })
        }

        const { resume, jobDescription, selfDescription } = interviewReport

        const html = await generateResumeHtml({ resume, jobDescription, selfDescription })

        res.status(200).json({ html })
    } catch (err) {
        console.error("generateResumePdfController error:", err.message)
        res.status(500).json({ message: "Failed to generate resume. Please try again." })
    }
}

module.exports = { generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }
