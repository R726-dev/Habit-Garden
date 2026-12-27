
const express = require('express')
const router = express.Router()
const Session = require('../models/Session')
const Habit = require('../models/Habit')
const authMiddleware = require('../middleware/authMiddleware')

// Protect all session routes
router.use(authMiddleware)

// GET all sessions of the logged-in user
router.get('/', async (req, res) => {
  try {
    const sessions = await Session.find({
      userId: req.userId
    }).sort({ completedAt: -1 })

    res.status(200).json(sessions)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// POST create session
router.post('/', async (req, res) => {
  try {
    const { habitId, completedAt } = req.body

    if (!habitId) {
      return res.status(400).json({
        message: 'Habit ID is required'
      })
    }

    // Find only a habit owned by the logged-in user
    const habit = await Habit.findOne({
      _id: habitId,
      userId: req.userId
    })

    if (!habit) {
      return res.status(404).json({
        message: 'Habit not found'
      })
    }

    const sessionDate = completedAt
      ? new Date(completedAt)
      : new Date()

    if (Number.isNaN(sessionDate.getTime())) {
      return res.status(400).json({
        message: 'Invalid completion date'
      })
    }

    // Get the start and end of the selected day
    const startOfDay = new Date(sessionDate)
    startOfDay.setHours(0, 0, 0, 0)

    const endOfDay = new Date(sessionDate)
    endOfDay.setHours(23, 59, 59, 999)

    // Count only this user's sessions for this habit
    const todaySessions = await Session.countDocuments({
      userId: req.userId,
      habitId,
      completedAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    })

    // Check daily target
    const dailyTarget = habit.dailyTarget || 1

    if (todaySessions >= dailyTarget) {
      return res.status(400).json({
        message: 'Daily target already completed'
      })
    }

    // Save new session with user ownership
    const newSession = new Session({
      userId: req.userId,
      habitId,
      completedAt: sessionDate
    })

    const savedSession = await newSession.save()

    res.status(201).json(savedSession)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// DELETE only the logged-in user's session
router.delete('/:id', async (req, res) => {
  try {
    const deletedSession = await Session.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    })

    if (!deletedSession) {
      return res.status(404).json({
        message: 'Session not found'
      })
    }

    res.status(200).json({
      message: 'Session deleted successfully'
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
