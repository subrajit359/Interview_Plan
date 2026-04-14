import { createContext, useState, useRef } from "react";


export const InterviewContext = createContext()

export const InterviewProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [report, setReport] = useState(null)
    const [reports, setReports] = useState([])
    const reportsFetched = useRef(false)

    return (
        <InterviewContext.Provider value={{ loading, setLoading, report, setReport, reports, setReports, reportsFetched }}>
            {children}
        </InterviewContext.Provider>
    )
}
