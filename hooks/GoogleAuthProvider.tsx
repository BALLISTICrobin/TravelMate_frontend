"use client"

import React, { createContext, useContext } from 'react'
import { useGoogleAuth, UseGoogleAuthReturn } from './use-google-auth'

export const GoogleAuthContext = createContext<UseGoogleAuthReturn | null>(null)

export const GoogleAuthProvider = ({ children }: { children: React.ReactNode }) => {
    const auth = useGoogleAuth()
    return (
        <GoogleAuthContext.Provider value={auth}>
            {children}
        </GoogleAuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(GoogleAuthContext)
    if (!context) {
        throw new Error('useAuth must be used within a GoogleAuthProvider')
    }
    return context
}