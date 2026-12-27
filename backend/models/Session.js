
const mongoose = require('mongoose')

const sessionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        habitId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Habit',
            required: true
        },

        // Identifies the AI-generated session, if applicable
        generatedSessionId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        completedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
)

// Prevent the same generated session from being counted twice
sessionSchema.index(
    { userId: 1, habitId: 1, generatedSessionId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            generatedSessionId: { $type: 'objectId' }
        }
    }
)

module.exports = mongoose.model('Session', sessionSchema)
