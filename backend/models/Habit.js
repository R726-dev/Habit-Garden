
const mongoose = require('mongoose')

// Generated Session Schema
const generatedSessionSchema = new mongoose.Schema(
    {
        sessionNumber: {
            type: Number,
            required: true
        },
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            default: ''
        },
        instructions: {
            type: String,
            default: ''
        },
        isCompleted: {
            type: Boolean,
            default: false
        },
        completedAt: {
            type: Date,
            default: null
        }
    },
    {
        _id: true
    }
)

// Habit Schema
const habitSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            default: ''
        },
        category: {
            type: String,
            default: ''
        },
        dailyTarget: {
            type: Number,
            default: 1,
            min: 1
        },
        completed: {
            type: Boolean,
            default: false
        },
        completedAt: {
            type: Date,
            default: null
        },

        // AI-generated sessions
        generatedSessions: {
            type: [generatedSessionSchema],
            default: []
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
)

module.exports = mongoose.model('Habit', habitSchema)
