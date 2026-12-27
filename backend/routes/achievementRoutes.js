
const express = require('express')
const router = express.Router()
const Achievement = require('../models/Achievement')
const authMiddleware = require('../middleware/authMiddleware')

// Protect all achievement routes
router.use(authMiddleware)

// Get logged-in user's achievements
router.get('/', async (req, res) => {
    try {
        const achievements = await Achievement.find({
            userId: req.userId
        }).sort({
            unlockedAt: -1
        })

        res.status(200).json(achievements)
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// Save an achievement
router.post('/', async (req, res) => {
    try {
        const { title, description, unlockedAt } = req.body

        if (!title || !description) {
            return res.status(400).json({
                message: 'Title and description are required'
            })
        }

        // Check whether this user already has this achievement
        const existingAchievement = await Achievement.findOne({
            userId: req.userId,
            title
        })

        if (existingAchievement) {
            return res.status(200).json(existingAchievement)
        }

        const newAchievement = new Achievement({
            userId: req.userId,
            title,
            description,
            unlockedAt
        })

        const savedAchievement = await newAchievement.save()

        res.status(201).json(savedAchievement)
    } catch (error) {
        if (error.code === 11000) {
            const existingAchievement = await Achievement.findOne({
                userId: req.userId,
                title: req.body.title
            })

            if (existingAchievement) {
                return res.status(200).json(existingAchievement)
            }
        }

        res.status(500).json({
            message: error.message
        })
    }
})

module.exports = router
