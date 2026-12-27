
const express = require('express')
const router = express.Router()
const Category = require('../models/Category')
const authMiddleware = require('../middleware/authMiddleware')

// Protect all category routes
router.use(authMiddleware)

// Get only the logged-in user's categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find({
      $or:[
        {userId:{$exists:false}},
      {userId: req.userId}
      ]
    }).sort({ createdAt: 1 })

    res.status(200).json(categories)
  } catch (error) {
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

    // Check duplicate only for the logged-in user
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
