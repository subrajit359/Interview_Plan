import React,{useState} from 'react'
import { useNavigate, Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import "../auth.form.scss"

const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const Register = () => {

    const navigate = useNavigate()
    const [ username, setUsername ] = useState("")
    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")
    const [ errors, setErrors ] = useState({})

    const {loading,handleRegister} = useAuth()

    const validateForm = () => {
        const nextErrors = {}
        const normalizedUsername = username.trim()
        const normalizedEmail = email.trim()

        if (!normalizedUsername) {
            nextErrors.username = "Username is required."
        } else if (normalizedUsername.length < 3) {
            nextErrors.username = "Username must be at least 3 characters."
        }

        if (!normalizedEmail) {
            nextErrors.email = "Email is required."
        } else if (!validateEmail(normalizedEmail)) {
            nextErrors.email = "Enter a valid email address."
        }

        if (!password) {
            nextErrors.password = "Password is required."
        } else if (password.length < 8) {
            nextErrors.password = "Password must be at least 8 characters."
        }

        setErrors(nextErrors)
        return Object.keys(nextErrors).length === 0
    }
    
    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!validateForm()) return

        const success = await handleRegister({ username: username.trim(), email: email.trim(), password })
        if (success) navigate("/")
    }

    if(loading){
        return (<main><h1>Loading.......</h1></main>)
    }

    return (
        <main>
            <div className="form-container">
                <h1>Register</h1>

                <form onSubmit={handleSubmit}>

                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input
                            className={errors.username ? "input-error" : ""}
                            value={username}
                            onChange={(e) => {
                                setUsername(e.target.value)
                                if (errors.username) setErrors((current) => ({ ...current, username: "" }))
                            }}
                            type="text" id="username" name='username' placeholder='Enter username' />
                        {errors.username && <span className='field-error'>{errors.username}</span>}
                    </div>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            className={errors.email ? "input-error" : ""}
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value)
                                if (errors.email) setErrors((current) => ({ ...current, email: "" }))
                            }}
                            type="email" id="email" name='email' placeholder='Enter email address' />
                        {errors.email && <span className='field-error'>{errors.email}</span>}
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            className={errors.password ? "input-error" : ""}
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value)
                                if (errors.password) setErrors((current) => ({ ...current, password: "" }))
                            }}
                            type="password" id="password" name='password' placeholder='Enter password' />
                        {errors.password && <span className='field-error'>{errors.password}</span>}
                    </div>

                    <button className='button primary-button' >Register</button>

                </form>

                <p>Already have an account? <Link to={"/login"} >Login</Link> </p>
            </div>
        </main>
    )
}

export default Register