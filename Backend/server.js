require("dotenv").config()
process.env.JWT_SECRET = process.env.JWT_SECRET || process.env.SESSION_SECRET || "local-development-secret"
const app = require("./src/app")
const connectToDB = require("./src/config/database")

connectToDB()

const PORT = process.env.PORT || process.env.BACKEND_PORT || 3000

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
