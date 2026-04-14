const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const compression = require("compression")

const app = express()

const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
    : true

app.use(compression())
app.use(express.json())
app.use(cookieParser())
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}))

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)
app.use("/auth", authRouter)
app.use("/interview", interviewRouter)

/* global error handler — catches any unhandled async errors */
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err.message)
    res.status(500).json({ message: "An unexpected error occurred. Please try again." })
})

module.exports = app
