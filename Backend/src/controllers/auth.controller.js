const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")

const isProduction = process.env.NODE_ENV === "production"

function setAuthCookie(res, token) {
    res.cookie("token", token, {
        httpOnly: true,
        sameSite: isProduction ? "none" : "lax",
        secure: isProduction,
        maxAge: 24 * 60 * 60 * 1000
    })
}

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * @access Public
 */
async function registerUserController(req, res) {
    try {
        const { username, email, password } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({ message: "Please provide username, email and password" })
        }

        const isUserAlreadyExists = await userModel.findOne({ $or: [ { username }, { email } ] })

        if (isUserAlreadyExists) {
            return res.status(400).json({ message: "Account already exists with this email address or username" })
        }

        const hash = await bcrypt.hash(password, 10)

        const user = await userModel.create({ username, email, password: hash })

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        setAuthCookie(res, token)

        res.status(201).json({
            message: "User registered successfully",
            user: { id: user._id, username: user.username, email: user.email }
        })
    } catch (err) {
        console.error("registerUserController error:", err.message)
        res.status(500).json({ message: "Registration failed. Please try again." })
    }
}


/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req, res) {
    try {
        const { email, password } = req.body

        const user = await userModel.findOne({ email })

        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid email or password" })
        }

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        setAuthCookie(res, token)
        res.status(200).json({
            message: "User loggedIn successfully.",
            user: { id: user._id, username: user.username, email: user.email }
        })
    } catch (err) {
        console.error("loginUserController error:", err.message)
        res.status(500).json({ message: "Login failed. Please try again." })
    }
}


/**
 * @name logoutUserController
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
async function logoutUserController(req, res) {
    try {
        const token = req.cookies.token

        if (token) {
            await tokenBlacklistModel.create({ token })
        }

        res.clearCookie("token", {
            httpOnly: true,
            sameSite: isProduction ? "none" : "lax",
            secure: isProduction
        })

        res.status(200).json({ message: "User logged out successfully" })
    } catch (err) {
        console.error("logoutUserController error:", err.message)
        res.status(500).json({ message: "Logout failed. Please try again." })
    }
}

/**
 * @name getMeController
 * @description get the current logged in user details.
 * @access private
 */
async function getMeController(req, res) {
    try {
        const user = await userModel.findById(req.user.id)

        if (!user) {
            return res.status(401).json({ message: "Session expired. Please log in again." })
        }

        res.status(200).json({
            message: "User details fetched successfully",
            user: { id: user._id, username: user.username, email: user.email }
        })
    } catch (err) {
        if (err.name === "CastError" || err.name === "BSONError") {
            return res.status(401).json({ message: "Session expired. Please log in again." })
        }
        console.error("getMeController error:", err.message)
        res.status(500).json({ message: "Failed to fetch user details." })
    }
}



module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}
