
router.get('/', async (req, res) => {
  try {
    const defaultCategories = [
      'Learning',
      'Health',
      'Personal',
      'Fitness'
    ]

    // Create default categories if they don't exist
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

    // Get all categories of the logged-in user
    const categories = await Category.find({
      userId: req.userId
    }).sort({ createdAt: 1 })

    res.status(200).json(categories)

  } catch (error) {
    console.error('Get categories error:', error)

    res.status(500).json({
      message: error.message
    })
  }
})
