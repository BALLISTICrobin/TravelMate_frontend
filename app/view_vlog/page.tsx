"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { useGoogleAuth } from "@/hooks/use-google-auth"
import { useToast } from "@/components/ui/use-toast"
import { Card, CardContent, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Video, ServerCrash, Film, Download, Share2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { motion } from "framer-motion"

export default function ViewVlogPage() {
    const { user, isSignedIn } = useGoogleAuth()
    const { toast } = useToast()
    const [vlogs, setVlogs] = useState<string[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchVlogs = async () => {
            if (!isSignedIn || !user?.email) {
                setError("Please sign in to view your vlogs.")
                setIsLoading(false)
                return
            }

            setIsLoading(true)
            setError(null)

            try {
                const authToken = localStorage.getItem("authToken")
                if (!authToken) throw new Error("Authentication token not found. Please sign in again.")

                const backendUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/media/user-vlogs`
                const response = await axios.post(
                    backendUrl,
                    { userEmail: user.email },
                    { headers: { Authorization: `Bearer ${authToken}` } }
                )

                if (response.data && Array.isArray(response.data.videoUrls)) {
                    setVlogs(response.data.videoUrls)
                } else {
                    setVlogs([])
                }
            } catch (err) {
                console.error("Failed to fetch vlogs:", err)
                let errorMessage = "An unexpected error occurred while fetching your vlogs."
                if (axios.isAxiosError(err) && err.response) {
                    errorMessage = err.response.data.message || err.response.data.error || errorMessage
                } else if (err instanceof Error) {
                    errorMessage = err.message
                }
                setError(errorMessage)
                toast({
                    title: "Error Fetching Vlogs",
                    description: errorMessage,
                    variant: "destructive",
                })
            } finally {
                setIsLoading(false)
            }
        }

        fetchVlogs()
    }, [isSignedIn, user, toast])

    const renderSkeleton = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, index) => (
                <Card
                    key={index}
                    className="overflow-hidden rounded-2xl shadow-lg border border-purple-200/30 bg-white/60 backdrop-blur-md"
                >
                    <CardContent className="p-0">
                        <Skeleton className="aspect-video w-full rounded-t-2xl" />
                        <div className="p-4 space-y-3">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-8 w-full" />
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )

    const StatusCard = ({
        icon: Icon,
        title,
        description,
        color,
    }: {
        icon: any
        title: string
        description: string
        color: string
    }) => (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col items-center justify-center text-center py-20 rounded-2xl border ${color} bg-white/70 backdrop-blur-md`}
        >
            <Icon className="w-16 h-16 mb-4 text-gray-700" />
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="mt-2 max-w-md text-gray-600">{description}</p>
        </motion.div>
    )

    const renderContent = () => {
        if (isLoading) return renderSkeleton()

        if (error)
            return (
                <StatusCard
                    icon={ServerCrash}
                    title="Oops! Something went wrong."
                    description={error}
                    color="border-red-300"
                />
            )

        if (vlogs.length === 0)
            return (
                <StatusCard
                    icon={Film}
                    title="No Vlogs Found"
                    description="You haven't generated any vlogs yet. Go ahead and create your first masterpiece!"
                    color="border-blue-300"
                />
            )

        return (
            <motion.div
                initial="hidden"
                animate="show"
                variants={{
                    hidden: { opacity: 0 },
                    show: {
                        opacity: 1,
                        transition: { staggerChildren: 0.15 },
                    },
                }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
                {vlogs.map((url, index) => (
                    <motion.div
                        key={index}
                        variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                    >
                        <Card className="overflow-hidden rounded-2xl shadow-lg border border-purple-200/30 bg-white/70 backdrop-blur-lg group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                            <CardContent className="p-0">
                                <div className="aspect-video overflow-hidden rounded-t-2xl relative">
                                    <video
                                        src={url}
                                        controls
                                        className="w-full h-full object-cover rounded-t-2xl transition-transform duration-300 group-hover:scale-105"
                                    />
                                </div>
                                <div className="p-4">
                                    <CardTitle className="text-lg font-semibold mb-3 truncate text-gray-800">
                                        Vlog #{index + 1}
                                    </CardTitle>
                                    <div className="flex items-center gap-3">
                                        <a href={url} download={`vlog-${index + 1}.mp4`}>
                                            <Button
                                                size="sm"
                                                className="rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:opacity-90"
                                            >
                                                <Download className="w-4 h-4 mr-2" />
                                                Download
                                            </Button>
                                        </a>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="rounded-full border-purple-400 text-purple-600 hover:bg-purple-50"
                                        >
                                            <Share2 className="w-4 h-4 mr-2" />
                                            Share
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </motion.div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50">
            <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-indigo-100 border border-purple-200/50 mb-4">
                        <Video className="w-5 h-5 text-purple-600 mr-2 animate-pulse" />
                        <span className="text-sm font-medium text-purple-700">Your Personal Collection</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 bg-clip-text text-transparent">
                        Your Vlogs
                    </h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
                        Relive your adventures. Here are all the vlogs you've created with <span className="font-semibold">Trip.AI</span>.
                    </p>
                </div>
                {renderContent()}
            </div>
        </div>
    )
}
