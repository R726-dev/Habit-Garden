
const express = require('express')
const router = express.Router()
const Category = require('../models/Category')
const authMiddleware = require('../middleware/authMiddleware')

// Protect all category routes
router.use(authMiddleware)

// Get categories and create defaults if missing
router.get('/', async (req, res) => {
  try {
    const defaultCategories = [
      'Learning',
      'Health',
      'Personal',
      'Fitness'
    ]

    // Create default categories for the logged-in user
    const operations = defaultCategories.map(name => ({
      updateOne: {
        filter: {
          userId: req.userId,
          name: name
        },
        update: {
          $setOnInsert: {
            userId: req.userId,
            name: name
          }
        },
        upsert: true
      }
    }))

    await Category.bulkWrite(operations)

    // Fetch all categories belonging to this user
    const categories = await Category.find({
      userId: req.userId
    }).sort({ createdAt: 1 })

    res.set('Cache-Control', 'no-store')
    res.status(200).json(categories)

  } catch (error) {
    console.error('Get categories error:', error)

    res.status(500).json({
      message: error.message
    })
  }
})

// Add category
router.post('/', async (req, res) => {
  try {
    const { name } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Category name is required'
      })
    }

    const trimmedName = name.trim()

    const existingCategory = await Category.findOne({
      userId: req.userId,
      name: {
        $regex: `^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        $options: 'i'
      }
    })

    if (existingCategory) {
      return res.status(400).json({
        message: 'Category already exists'
      })
    }

    const newCategory = new Category({
      userId: req.userId,
      name: trimmedName
    })

    const savedCategory = await newCategory.save()

    res.status(201).json(savedCategory)

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'Category already exists'
      })
    }

    res.status(500).json({
      message: error.message
    })
  }
})

module.exports = router
