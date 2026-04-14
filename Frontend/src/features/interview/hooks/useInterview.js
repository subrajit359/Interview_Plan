import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumeHtml } from "../services/interview.api"
import { useContext, useEffect } from "react"
import { InterviewContext } from "../interview.context"
import { useParams } from "react-router"
import { useToast } from "../../toast/toast.context"


export const useInterview = () => {

    const context = useContext(InterviewContext)
    const { interviewId } = useParams()
    const { addToast } = useToast()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, report, setReport, reports, setReports, reportsFetched } = context

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        if (!jobDescription.trim()) {
            addToast({ message: "Please enter a job description.", type: "warning" })
            return null
        }
        if (!resumeFile && !selfDescription.trim()) {
            addToast({ message: "Please upload a resume or enter a self description.", type: "warning" })
            return null
        }

        setLoading(true)
        try {
            addToast({ message: "Generating your interview plan… this takes about 30s.", type: "info", duration: 30000 })
            const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            setReport(response.interviewReport)
            reportsFetched.current = false
            addToast({ message: "Interview plan ready!", type: "success" })
            return response.interviewReport
        } catch (error) {
            const msg = error?.response?.data?.message || "Failed to generate report. Please try again."
            addToast({ message: msg, type: "error" })
            return null
        } finally {
            setLoading(false)
        }
    }

    const getReportById = async (id) => {
        setLoading(true)
        try {
            const response = await getInterviewReportById(id)
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (error) {
            const msg = error?.response?.data?.message || "Could not load interview report."
            addToast({ message: msg, type: "error" })
            return null
        } finally {
            setLoading(false)
        }
    }

    const getReports = async () => {
        setLoading(true)
        try {
            const response = await getAllInterviewReports()
            setReports(response.interviewReports)
            reportsFetched.current = true
            return response.interviewReports
        } catch (error) {
            addToast({ message: "Could not load your reports.", type: "error" })
            return []
        } finally {
            setLoading(false)
        }
    }

    const getResumePdf = async (interviewReportId) => {
        setLoading(true)
        try {
            addToast({ message: "Generating your resume… please wait.", type: "info", duration: 30000 })
            const { html } = await generateResumeHtml({ interviewReportId })

            const newTab = window.open("", "_blank")
            if (newTab) {
                newTab.document.write(html)
                newTab.document.close()
                newTab.focus()
                addToast({ message: "Resume opened in a new tab. Use Ctrl+P (or Cmd+P) to save as PDF.", type: "success" })
            } else {
                const blob = new Blob([ html ], { type: "text/html" })
                const url = URL.createObjectURL(blob)
                window.location.href = url
                setTimeout(() => URL.revokeObjectURL(url), 10000)
                addToast({ message: "Resume downloaded as HTML file.", type: "success" })
            }
        } catch (error) {
            const msg = error?.response?.data?.message || "Failed to generate resume. Please try again."
            addToast({ message: msg, type: "error" })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else if (!reportsFetched.current) {
            getReports()
        }
    }, [ interviewId ])

    return { loading, report, reports, generateReport, getReportById, getReports, getResumePdf }

}
