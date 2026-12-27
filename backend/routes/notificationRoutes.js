
const express = require('express')
const router = express.Router()

const Notification = require('../models/Notification')
const authMiddleware = require('../middleware/authMiddleware')

// Protect all notification routes
router.use(authMiddleware)

// Get logged-in user's notifications
router.get('/', async (req, res) => {
  try {
    const notifications = await Notification.find({
      userId: req.userId
    }).sort({ createdAt: -1 })

    res.status(200).json(notifications)
  } catch (error) {
    res.status(500).json({
      message: 'Unable to fetch notifications'
    })
  }
})

// Create a notification
router.post('/', async (req, res) => {
  try {
    const { title, message, type } = req.body

    if (!title || !message || !type) {
      return res.status(400).json({
        message: 'All notification fields are required'
      })
    }

    const notification = await Notification.create({
      userId: req.userId,
      title,
      message,
      type
    })

    res.status(201).json(notification)
  } catch (error) {
    res.status(500).json({
      message: 'Unable to create notification'
    })
  }
})

// Mark one notification as read
router.patch('/:id/read', async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId
      },
      { isRead: true },
      { new: true }
    )

    if (!notification) {
      return res.status(404).json({
        message: 'Notification not found'
      })
    }

    res.status(200).json(notification)
  } catch (error) {
    res.status(500).json({
      message: 'Unable to update notification'
    })
  }
})

// Mark all notifications as read
router.patch('/read-all', async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.userId },
      { isRead: true }
    )

    res.status(200).json({
      message: 'All notifications marked as read'
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to update notifications'
    })
  }
})

module.exports = router
