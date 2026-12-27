
const express = require('express')
const router = express.Router()
const Settings = require('../models/Settings')
const authMiddleware = require('../middleware/authMiddleware')

// Protect all settings routes
router.use(authMiddleware)

// Get logged-in user's settings
router.get('/', async (req, res) => {
    try {
        let settings = await Settings.findOne({
            userId: req.userId
        })

        if (!settings) {
            settings = await Settings.create({
                userId: req.userId
            })
        }

        res.status(200).json(settings)
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

// Update logged-in user's settings
router.put('/', async (req, res) => {
    try {
        const {
            displayName,
            theme,
            animations,
            weekStartsOn
        } = req.body

        const updateData = {}

        if (displayName !== undefined) {
            updateData.displayName = displayName
        }

        if (theme !== undefined) {
            updateData.theme = theme
        }

        if (animations !== undefined) {
            updateData.animations = animations
        }

        if (weekStartsOn !== undefined) {
            updateData.weekStartsOn = weekStartsOn
        }

        const settings = await Settings.findOneAndUpdate(
            { userId: req.userId },
            {
                $set: updateData,
                $setOnInsert: { userId: req.userId }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        )

        res.status(200).json(settings)
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

module.exports = router
