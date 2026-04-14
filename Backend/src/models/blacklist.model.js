const mongoose = require('mongoose')
const { tokenBlacklistModel: localTokenBlacklistModel } = require("../utils/localStore")

if (!process.env.MONGO_URI) {
    module.exports = localTokenBlacklistModel
    return
}


const blacklistTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [ true, "token is required to be added in blacklist" ]
    }
}, {
    timestamps: true
})

const tokenBlacklistModel = mongoose.model("blacklistTokens", blacklistTokenSchema)


module.exports = tokenBlacklistModel