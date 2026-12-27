
const express = require('express')
const router = express.Router()
const Completion = require('../models/Completion')
const Habit = require('../models/Habit')
const authMiddleware = require('../middleware/authMiddleware')

// Protect all completion routes
router.use(authMiddleware)

// Get all completions of the logged-in user
router.get('/', async (req, res) => {
    try {
        const completions = await Completion.find({
            userId: req.userId
        }).sort({ completedAt: -1 })

        res.status(200).json(completions)
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// Create completion
router.post('/', async (req, res) => {
    try {
        const { habitId, habitName, category, completedAt } = req.body

        if (!habitId || !habitName || !category) {
            return res.status(400).json({
                message: 'Habit ID, habit name and category are required'
            })
        }

        // Check that the habit belongs to the logged-in user
        const habit = await Habit.findOne({
            _id: habitId,
            userId: req.userId
        })

        if (!habit) {
            return res.status(404).json({
                message: 'Habit not found'
            })
        }

        const newCompletion = new Completion({
            userId: req.userId,
            habitId,
            habitName,
            category,
            completedAt
        })

        const savedCompletion = await newCompletion.save()

        res.status(201).json(savedCompletion)
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// Delete only the logged-in user's completion
router.delete('/:id', async (req, res) => {
    try {
        const deletedCompletion = await Completion.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        })

        if (!deletedCompletion) {
            return res.status(404).json({
                message: 'Completion not found'
            })
        }

        res.status(200).json({
            message: 'Completion deleted successfully'
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

module.exports = router
