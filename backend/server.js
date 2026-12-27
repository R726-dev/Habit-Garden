const express=require('express')
const mongoose=require('mongoose')
const cors=require('cors')
require('dotenv').config()
console.log(
  'Groq API key loaded:',
  Boolean(process.env.GROQ_API_KEY)
)
const habitRoutes=require('./routes/habitRoutes')
const sessionRoutes=require('./routes/sessionRoutes')
const completionRoutes=require('./routes/completionRoutes')
const categoryRoutes=require('./routes/categoryRoutes')
const settingsRoutes=require('./routes/settingsRoutes')
const achievementRoutes=require('./routes/achievementRoutes')
const authRoutes=require('./routes/authRoutes')
const notificationRoutes=require('./routes/notificationRoutes')
const app=express()
// Middlewares
app.use(cors())
app.use(express.json())
// habit routes
app.use('/api/habits',habitRoutes)
// session routes
app.use('/api/sessions',sessionRoutes)
// Completion routes
app.use('/api/completions',completionRoutes)
// Category routes
app.use('/api/categories',categoryRoutes)
// Settings Routes
app.use('/api/settings',settingsRoutes)
// Achievement Routes
app.use('/api/achievements',achievementRoutes)
// Authenation Routes
app.use('/api/auth',authRoutes)
// Notification Routes
app.use('/api/notifications', notificationRoutes)
// test routes
app.get('/',(req,res)=>{
    res.send('Habit Garden Backend is running!')
})
// mongoose connection
mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log('MongoDB connected successfully')
})
.catch((error)=>{
    console.log('MongoDB connection error:',error.message)
})
// Server
const PORT=process.env.PORT||5000
app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`)
})