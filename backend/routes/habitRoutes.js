
const express = require('express')
const router = express.Router()

const Habit = require('../models/Habit')
const Session = require('../models/Session')
const authMiddleware = require('../middleware/authMiddleware')
const generateSessions = require('../services/sessionGenerator')

// Protect all habit routes
router.use(authMiddleware)

// Get all habits for logged-in user
router.get('/', async (req, res) => {
    try {
        const habits = await Habit.find({
            userId: req.userId
        }).sort({ createdAt: -1 })

        res.status(200).json(habits)
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// Get one habit
router.get('/:id', async (req, res) => {
    try {
        const habit = await Habit.findOne({
            _id: req.params.id,
            userId: req.userId
        })

        if (!habit) {
            return res.status(404).json({
                message: 'Habit not found'
            })
        }

        res.status(200).json(habit)
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// Create habit with AI-generated sessions
router.post('/', async (req, res) => {
    try {
        const {
            name,
            description,
            category,
            dailyTarget,
            completed
        } = req.body

        if (!name || !category) {
            return res.status(400).json({
                message: 'Habit name and category are required'
            })
        }

        const target = dailyTarget === undefined
            ? 1
            : Number(dailyTarget)

        if (
            !Number.isInteger(target) ||
            target < 1 ||
            target > 20
        ) {
            return res.status(400).json({
                message: 'Daily target must be between 1 and 20'
            })
        }

        // Generate sessions using AI
        console.log('Starting AI session generation...')

        const generatedSessions = await generateSessions({
            name,
            description,
            category,
            dailyTarget: target
        })

        console.log(
            'Generated session count:',
            generatedSessions.length
        )

        // Save habit and generated sessions
        const newHabit = new Habit({
            userId: req.userId,
            name,
            description,
            category,
            dailyTarget: target,
            completed,
            generatedSessions
        })

        const savedHabit = await newHabit.save()

        res.status(201).json(savedHabit)

    } catch (error) {
        console.error('Habit creation error:', error)

        res.status(500).json({
            message: 'Unable to create habit or generate sessions',
            error: error.message
        })
    }
})

// Update habit
router.put('/:id', async (req, res) => {
    try {
        const {
            name,
            description,
            category,
            dailyTarget,
            completed,
            completedAt
        } = req.body

        const updatedHabit = await Habit.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.userId
            },
            {
                $set: {
                    name,
                    description,
                    category,
                    dailyTarget,
                    completed,
                    completedAt
                }
            },
            {
                new: true,
                runValidators: true
            }
        )

        if (!updatedHabit) {
            return res.status(404).json({
                message: 'Habit not found'
            })
        }

        res.status(200).json(updatedHabit)

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// Complete one AI-generated session
// Also create a daily Session record for progress tracking
router.patch('/:id/sessions/:sessionId', async (req, res) => {
    try {
        const habit = await Habit.findOne({
            _id: req.params.id,
            userId: req.userId
        })

        if (!habit) {
            return res.status(404).json({
                message: 'Habit not found'
            })
        }

        const session = habit.generatedSessions.id(
            req.params.sessionId
        )

        if (!session) {
            return res.status(404).json({
                message: 'Generated session not found'
            })
        }

        // Check whether this generated session was already completed
        let dailySession = await Session.findOne({
            userId: req.userId,
            habitId: habit._id,
            generatedSessionId: session._id
        })

        // If already completed, do not count it again
        if (session.isCompleted && dailySession) {
            return res.status(200).json({
                message: 'Session already completed',
                habit
            })
        }

        const now = new Date()

        // Create a daily session record only once
        if (!dailySession) {
            const startOfDay = new Date(now)
            startOfDay.setHours(0, 0, 0, 0)

            const endOfDay = new Date(now)
            endOfDay.setHours(23, 59, 59, 999)

            // Count today's sessions for this habit
            const todaySessions = await Session.countDocuments({
                userId: req.userId,
                habitId: habit._id,
                completedAt: {
                    $gte: startOfDay,
                    $lte: endOfDay
                }
            })

            const dailyTarget = habit.dailyTarget || 1

            if (todaySessions >= dailyTarget) {
                return res.status(400).json({
                    message: 'Daily target already completed'
                })
            }

            dailySession = await Session.create({
                userId: req.userId,
                habitId: habit._id,
                generatedSessionId: session._id,
                completedAt: now
            })
        }

        // Mark generated session as completed
        session.isCompleted = true
        session.completedAt = dailySession.completedAt

        await habit.save()

        res.status(200).json({
            message: 'Session completed successfully',
            habit
        })

    } catch (error) {
        // Handle duplicate generated-session records safely
        if (error.code === 11000) {
            try {
                const habit = await Habit.findOne({
                    _id: req.params.id,
                    userId: req.userId
                })

                return res.status(200).json({
                    message: 'Session already completed',
                    habit
                })
            } catch (innerError) {
                console.error(innerError)
            }
        }

        console.error(
            'Error completing generated session:',
            error
        )

        res.status(500).json({
            message: error.message
        })
    }
})

// Delete habit and its related sessions
router.delete('/:id', async (req, res) => {
    try {
        const deletedHabit = await Habit.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        })

        if (!deletedHabit) {
            return res.status(404).json({
                message: 'Habit not found'
            })
        }

        // Delete all sessions related to this habit
        await Session.deleteMany({
            habitId: deletedHabit._id,
            userId: req.userId
        })

        res.status(200).json({
            message: 'Habit and its sessions deleted successfully'
        })

    } catch (error) {
        console.error('Error deleting habit:', error)

        res.status(500).json({
            message: error.message
        })
    }
})
module.exports=router
     