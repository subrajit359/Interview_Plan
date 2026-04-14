const crypto = require("crypto")

const users = []
const blacklistTokens = []
const interviewReports = []

function createId() {
    return crypto.randomUUID()
}

function clone(record) {
    return record ? JSON.parse(JSON.stringify(record)) : record
}

function matches(record, query = {}) {
    return Object.entries(query).every(([ key, value ]) => {
        if (key === "$or" && Array.isArray(value)) {
            return value.some((condition) => matches(record, condition))
        }

        return String(record[key]) === String(value)
    })
}

function createQuery(records) {
    let current = [ ...records ]

    const query = {
        sort(sortSpec = {}) {
            const [ field, direction ] = Object.entries(sortSpec)[0] || []
            if (field) {
                current.sort((a, b) => {
                    const aValue = new Date(a[field] || 0).getTime()
                    const bValue = new Date(b[field] || 0).getTime()
                    return direction < 0 ? bValue - aValue : aValue - bValue
                })
            }
            return query
        },
        select(selection = "") {
            const excluded = selection
                .split(/\s+/)
                .filter((field) => field.startsWith("-"))
                .map((field) => field.slice(1))

            return Promise.resolve(current.map((record) => {
                const copy = clone(record)
                for (const field of excluded) {
                    delete copy[field]
                }
                return copy
            }))
        },
        then(resolve, reject) {
            return Promise.resolve(current.map(clone)).then(resolve, reject)
        },
        catch(reject) {
            return Promise.resolve(current.map(clone)).catch(reject)
        }
    }

    return query
}

const userModel = {
    async create(data) {
        const user = { _id: createId(), ...data }
        users.push(user)
        return clone(user)
    },
    async findOne(query) {
        return clone(users.find((user) => matches(user, query))) || null
    },
    async findById(id) {
        return clone(users.find((user) => String(user._id) === String(id))) || null
    }
}

const tokenBlacklistModel = {
    async create(data) {
        const token = { _id: createId(), ...data, createdAt: new Date().toISOString() }
        blacklistTokens.push(token)
        return clone(token)
    },
    async findOne(query) {
        return clone(blacklistTokens.find((token) => matches(token, query))) || null
    }
}

const interviewReportModel = {
    async create(data) {
        const now = new Date().toISOString()
        const report = { _id: createId(), ...data, createdAt: now, updatedAt: now }
        interviewReports.push(report)
        return clone(report)
    },
    async findOne(query) {
        return clone(interviewReports.find((report) => matches(report, query))) || null
    },
    find(query) {
        return createQuery(interviewReports.filter((report) => matches(report, query)))
    },
    async findById(id) {
        return clone(interviewReports.find((report) => String(report._id) === String(id))) || null
    }
}

module.exports = {
    userModel,
    tokenBlacklistModel,
    interviewReportModel
}