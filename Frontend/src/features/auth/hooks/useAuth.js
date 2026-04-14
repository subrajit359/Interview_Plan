import { useContext, useEffect } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout, getMe } from "../services/auth.api";
import { useToast } from "../../toast/toast.context";

const USER_CACHE_KEY = "auth_user"

function saveUser(user) {
    try { localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user)) } catch (_) {}
}

function loadUser() {
    try { return JSON.parse(localStorage.getItem(USER_CACHE_KEY)) } catch (_) { return null }
}

function clearUser() {
    try { localStorage.removeItem(USER_CACHE_KEY) } catch (_) {}
}


export const useAuth = () => {

    const context = useContext(AuthContext)
    const { user, setUser, loading, setLoading } = context
    const { addToast } = useToast()


    const handleLogin = async ({ email, password }) => {
        setLoading(true)
        try {
            const data = await login({ email, password })
            setUser(data.user)
            saveUser(data.user)
            addToast({ message: `Welcome back, ${data.user.username}!`, type: "success" })
            return true
        } catch (err) {
            const msg = err?.response?.data?.message || err?.message || "Login failed. Please try again."
            addToast({ message: msg, type: "error" })
            return false
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async ({ username, email, password }) => {
        setLoading(true)
        try {
            const data = await register({ username, email, password })
            setUser(data.user)
            saveUser(data.user)
            addToast({ message: `Account created! Welcome, ${data.user.username}!`, type: "success" })
            return true
        } catch (err) {
            const msg = err?.response?.data?.message || err?.message || "Registration failed. Please try again."
            addToast({ message: msg, type: "error" })
            return false
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = async () => {
        setLoading(true)
        try {
            await logout()
            setUser(null)
            clearUser()
            addToast({ message: "You have been logged out.", type: "info" })
        } catch (err) {
            addToast({ message: "Logout failed. Please try again.", type: "error" })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const cached = loadUser()
        if (cached) {
            setUser(cached)
            setLoading(false)
        }

        getMe()
            .then((data) => {
                setUser(data.user)
                saveUser(data.user)
            })
            .catch(() => {
                setUser(null)
                clearUser()
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    return { user, loading, handleRegister, handleLogin, handleLogout }
}
