import { createContext, useCallback, useContext, useState } from "react"

export const ToastContext = createContext()

export const useToast = () => {
    const ctx = useContext(ToastContext)
    if (!ctx) throw new Error("useToast must be used within a ToastProvider")
    return ctx
}

let _id = 0

export const ToastProvider = ({ children }) => {
    const [ toasts, setToasts ] = useState([])

    const addToast = useCallback(({ message, type = "info", duration = 4000 }) => {
        const id = ++_id
        setToasts(prev => [ ...prev, { id, message, type } ])
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id))
        }, duration)
    }, [])

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id))
    }, [])

    return (
        <ToastContext.Provider value={{ addToast, removeToast }}>
            {children}
            <Toaster toasts={toasts} onRemove={removeToast} />
        </ToastContext.Provider>
    )
}

// ── Toaster UI ────────────────────────────────────────────────────────────────
const ICONS = {
    success: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    ),
    error: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    ),
    info: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
    ),
    warning: (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
}

const Toaster = ({ toasts, onRemove }) => {
    if (toasts.length === 0) return null
    return (
        <div style={styles.container}>
            {toasts.map(toast => (
                <div key={toast.id} style={{ ...styles.toast, ...styles[toast.type] }}>
                    <span style={{ ...styles.icon, ...styles[`icon_${toast.type}`] }}>
                        {ICONS[toast.type] || ICONS.info}
                    </span>
                    <p style={styles.message}>{toast.message}</p>
                    <button style={styles.close} onClick={() => onRemove(toast.id)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>
            ))}
        </div>
    )
}

const styles = {
    container: {
        position: "fixed",
        bottom: "1.5rem",
        right: "1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.6rem",
        zIndex: 9999,
        maxWidth: "360px",
        width: "calc(100vw - 3rem)",
    },
    toast: {
        display: "flex",
        alignItems: "flex-start",
        gap: "0.65rem",
        padding: "0.85rem 1rem",
        borderRadius: "0.6rem",
        border: "1px solid",
        backdropFilter: "blur(8px)",
        animation: "slideIn 0.25s ease",
        boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
    },
    success: {
        background: "rgba(22, 27, 34, 0.97)",
        borderColor: "rgba(63, 185, 80, 0.4)",
    },
    error: {
        background: "rgba(22, 27, 34, 0.97)",
        borderColor: "rgba(255, 77, 77, 0.4)",
    },
    info: {
        background: "rgba(22, 27, 34, 0.97)",
        borderColor: "rgba(255, 45, 120, 0.4)",
    },
    warning: {
        background: "rgba(22, 27, 34, 0.97)",
        borderColor: "rgba(245, 166, 35, 0.4)",
    },
    icon: {
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        marginTop: "1px",
    },
    icon_success: { color: "#3fb950" },
    icon_error: { color: "#ff4d4d" },
    icon_info: { color: "#ff2d78" },
    icon_warning: { color: "#f5a623" },
    message: {
        flex: 1,
        margin: 0,
        fontSize: "0.865rem",
        color: "#e6edf3",
        lineHeight: 1.5,
    },
    close: {
        flexShrink: 0,
        background: "none",
        border: "none",
        color: "#7d8590",
        cursor: "pointer",
        padding: "0",
        display: "flex",
        alignItems: "center",
        marginTop: "2px",
        transition: "color 0.15s",
    },
}
