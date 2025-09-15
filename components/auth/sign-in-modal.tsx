"use client"

import { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { GoogleSignInButton } from "@/components/googleAuth/google-sign-in-button"
import { useAuth } from "@/hooks/GoogleAuthProvider"
import { useAuthModal } from "@/hooks/use-auth-modal"
import { Loader2, Mail, LogIn, Sparkles } from "lucide-react"

interface SignInButtonProps extends React.ComponentProps<typeof Button> {
    // No longer needs to manage modal state
}

export function AuthModal() {
    const { isOpen, closeModal } = useAuthModal()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const { signInWithEmailPassword, isLoading } = useAuth()
    const [isMounted, setIsMounted] = useState(false)

    useEffect(() => {
        setIsMounted(true)
    }, [])

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        try {
            await signInWithEmailPassword(email, password)
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unknown error occurred.")
        }
    }

    const onChange = (open: boolean) => {
        if (!open) {
            closeModal()
        }
    }

    if (!isMounted) return null

    return (
        <Dialog open={isOpen} onOpenChange={onChange}>
            <DialogContent className="sm:max-w-md bg-white/80 backdrop-blur-lg border-gray-200 shadow-2xl rounded-2xl top-20 translate-y-0">
                <DialogHeader className="text-center">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 via-purple-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg mb-4">
                        <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        Welcome Back
                    </DialogTitle>
                    <DialogDescription className="text-gray-600">
                        Sign in to continue your journey with Trip.AI.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSignIn} className="space-y-4 px-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="bg-white/70"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="bg-white/70"
                        />
                    </div>

                    {error && (
                        <p className="text-sm text-red-600 bg-red-50 p-2 rounded-md">{error}</p>
                    )}

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 text-white font-bold"
                    >
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                            <Mail className="w-4 h-4 mr-2" />
                        )}
                        Sign In with Email
                    </Button>
                </form>

                <div className="relative my-4 px-4">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-gray-200" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white/80 px-2 text-gray-500">Or continue with</span>
                    </div>
                </div>

                <div className="px-4 pb-4">
                    <GoogleSignInButton useGoogleButton={true} className="w-full flex justify-center" />
                </div>
            </DialogContent>
        </Dialog>
    )
}

export function SignInButton({ children, ...props }: SignInButtonProps) {
    const { openModal } = useAuthModal()

    return (
        <Button onClick={openModal} {...props}>
            {children || (
                <>
                    <LogIn className="w-4 h-4 mr-2" />
                    Sign In
                </>
            )}
        </Button>
    )
}