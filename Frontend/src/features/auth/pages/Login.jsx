import React,{useState} from 'react'
import { useNavigate, Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'

const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const Login = () => {

    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()

    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")
    const [ errors, setErrors ] = useState({})

    const validateForm = () => {
        const nextErrors = {}
        const normalizedEmail = email.trim()

        if (!normalizedEmail) {
            nextErrors.email = "Email is required."
        } else if (!validateEmail(normalizedEmail)) {
            nextErrors.email = "Enter a valid email address."
        }

        if (!password) {
            nextErrors.password = "Password is required."
        }

        setErrors(nextErrors)
        return Object.keys(nextErrors).length === 0
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!validateForm()) return

        const success = await handleLogin({ email: email.trim(), password })
        if (success) navigate('/')
    }

    if(loading){
        return (<main><h1>Loading.......</h1></main>)
    }


    return (
        <main>
            <div className="form-container">
                <h1>Login</h1>
                <form onSubmit={handleSubmit}>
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
                    <button className='button primary-button' >Login</button>
                </form>
                <p>Don't have an account? <Link to={"/register"} >Register</Link> </p>
            </div>
        </main>
    )
}

export default Login