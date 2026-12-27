
import { createContext, useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from './AuthContext'

const HabitContext = createContext()

const defaultSettings = {
    displayName: 'Gardener',
    theme: 'light',
    animations: true,
    weekStartsOn: 1
}

export const HabitProvider = ({ children }) => {
    const [habits, setHabits] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [settings, setSettings] = useState(defaultSettings)

    const { token } = useAuth()

    useEffect(() => {
        let cancelled = false

        const fetchUserData = async () => {

            // Clear data when nobody is logged in
            if (!token) {
                setHabits([])
                setSettings(defaultSettings)
                setIsLoading(false)
                return
            }

            // Clear previous user's data before loading new user's data
            setHabits([])
            setSettings(defaultSettings)
            setIsLoading(true)

            try {
                const [habitsResult, settingsResult] = await Promise.allSettled([
                    api.get('/habits'),
                    api.get('/settings')
                ])

                if (cancelled) return

                if (habitsResult.status === 'fulfilled') {
                    setHabits(habitsResult.value.data)
                } else {
                    console.log(
                        'Error fetching habits:',
                        habitsResult.reason
                    )
                }

                if (settingsResult.status === 'fulfilled') {
                    setSettings(settingsResult.value.data)
                } else {
                    console.log(
                        'Error fetching settings:',
                        settingsResult.reason
                    )
                }

            } catch (error) {
                console.log('Error fetching user data:', error)
            } finally {
                if (!cancelled) {
                    setIsLoading(false)
                }
            }
        }

        fetchUserData()

        return () => {
            cancelled = true
        }

    }, [token])

    return (
        <HabitContext.Provider
            value={{
                habits,
                setHabits,
                isLoading,
                settings,
                setSettings
            }}
        >
            {children}
        </HabitContext.Provider>
    )
}

export default HabitContext
