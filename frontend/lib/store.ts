'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type UserRole = 'CITIZEN' | 'STUDENT' | 'ENTREPRENEUR' | 'LAWYER' | 'ADMIN'
export type UserPlan = 'FREE' | 'STUDENT' | 'PRO' | 'ENTERPRISE'

export interface User {
    id: string
    name: string
    email: string
    role: UserRole
    plan: UserPlan
    xp: number
    streak: number
}

interface AuthState {
    user: User | null
    token: string | null
    isLoading: boolean
    setUser: (user: User | null) => void
    setToken: (token: string | null) => void
    logout: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isLoading: false,
            setUser: (user) => set({ user }),
            setToken: (token) => {
                set({ token })
                if (token) localStorage.setItem('qanuni_token', token)
                else localStorage.removeItem('qanuni_token')
            },
            logout: () => {
                set({ user: null, token: null })
                localStorage.removeItem('qanuni_token')
            },
        }),
        { name: 'qanuni-auth' }
    )
)
