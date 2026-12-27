import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import{HabitProvider} from './context/HabitContext'
import './index.css'
import App from './App.jsx'
import{AuthProvider} from'./context/AuthContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename="/Habit-Garden/">
    <AuthProvider>
    <HabitProvider>
       <App />
    </HabitProvider>
    </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)



