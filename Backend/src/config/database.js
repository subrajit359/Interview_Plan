const mongoose = require("mongoose")

function getSafeMongoUri() {
    const raw = process.env.MONGO_URI || ""

    try {
        // Handle mongodb:// or mongodb+srv:// schemes
        const protoMatch = raw.match(/^(mongodb(?:\+srv)?:\/\/)/)
        if (!protoMatch) return raw

        const protocol = protoMatch[1]
        const afterProto = raw.slice(protocol.length)

        // The host always follows the LAST @ sign (because password may contain @)
        // Find the last @ before the hostname
        const lastAtIndex = afterProto.lastIndexOf("@")
        if (lastAtIndex === -1) return raw

        const credentials = afterProto.slice(0, lastAtIndex)  // user:password (may contain @)
        const hostAndRest = afterProto.slice(lastAtIndex + 1) // host/dbname?options

        // Split credentials on first colon to get username and raw password
        const colonIdx = credentials.indexOf(":")
        if (colonIdx === -1) return raw

        const username = credentials.slice(0, colonIdx)
        const password = credentials.slice(colonIdx + 1)

        // Re-encode both username and password
        const encodedUsername = encodeURIComponent(username)
        const encodedPassword = encodeURIComponent(password)

        const fixedUri = `${protocol}${encodedUsername}:${encodedPassword}@${hostAndRest}`
        console.log("MongoDB URI credentials auto URL-encoded successfully.")
        return fixedUri
    } catch (e) {
        console.log("URI encoding error:", e.message)
        return raw
    }
}

async function connectToDB() {
    try {
        if (!process.env.MONGO_URI) {
            console.log("MONGO_URI not set. Using local in-memory data store for development.")
            return
        }

        const uri = getSafeMongoUri()
        await mongoose.connect(uri)
        console.log("Connected to Database")
    } catch (err) {
        console.log(err)
    }
}

module.exports = connectToDB
