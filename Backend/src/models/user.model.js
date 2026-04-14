const mongoose = require("mongoose")
const { userModel: localUserModel } = require("../utils/localStore")

if (!process.env.MONGO_URI) {
    module.exports = localUserModel
    return
}


const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [ true, "username already taken" ],
        required: true,
    },

    email: {
        type: String,
        unique: [ true, "Account already exists with this email address" ],
        required: true,
    },

    password: {
        type: String,
        required: true
    }
})

const userModel = mongoose.model("users", userSchema)

module.exports = userModel