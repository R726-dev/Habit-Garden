
const express = require('express')
const router = express.Router()
const Category = require('../models/Category')
const authMiddleware = require('../middleware/authMiddleware')

// Protect all category routes
router.use(authMiddleware)

// Get categories and create default categories if missing
router.get('/', async (req, res) => {
  try {
    console.log('GET categories request received')
    console.log('Logged-in user ID:', req.userId)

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

    const bulkResult = await Category.bulkWrite(operations)

    console.log(
      'Default categories created or checked:',
      defaultCategories
    )

    console.log('Bulk write result:', bulkResult)

    // Fetch all categories belonging to this user
    const categories = await Category.find({
      userId: req.userId
    }).sort({ createdAt: 1 })

    console.log(
      'Categories returned from database:',
      categories
    )

    // Prevent cached responses
    res.set('Cache-Control', 'no-store')

    return res.status(200).json(categories)

  } catch (error) {
    console.error('Get categories error:', error)

    return res.status(500).json({
      message: error.message
    })
  }
})

// Add a new category
router.post('/', async (req, res) => {
  try {
    const { name } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Category name is required'
      })
    }

    const trimmedName = name.trim()

    // Check whether category already exists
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

    // Create new category
    const newCategory = new Category({
      userId: req.userId,
      name: trimmedName
    })

    const savedCategory = await newCategory.save()

    console.log('New category created:', savedCategory)

    return res.status(201).json(savedCategory)

  } catch (error) {
    console.error('Add category error:', error)

    if (error.code === 11000) {
      return res.status(400).json({
        message: 'Category already exists'
      })
    }

    return res.status(500).json({
      message: error.message
    })
  }
})

module.exports = router
