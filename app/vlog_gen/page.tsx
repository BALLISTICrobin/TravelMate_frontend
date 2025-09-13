"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import axios from "axios"
import { UploadCloud, Video, X, Loader2, LogIn, Download, Share2, Facebook, Instagram, MessageSquareText, Sparkles } from "lucide-react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import Image from "next/image"
import { Input } from "@/components/ui/input"
import { useGoogleAuth } from "@/hooks/use-google-auth"
import { useToast } from "@/components/ui/use-toast"

// Define a type for the files with preview
interface UploadableFile {
  file: File
  preview: string
  id: string
}

export default function MediaUploadPage() {
  const [files, setFiles] = useState<UploadableFile[]>([])
  const [promptText, setPromptText] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle")
  const videoRef = useRef<HTMLVideoElement>(null)
  const { user, isSignedIn } = useGoogleAuth()
  const { toast } = useToast()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      id: `${file.name}-${file.lastModified}`,
    }))
    setFiles(prevFiles => [...prevFiles, ...newFiles])
    setUploadStatus("idle")
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".png", ".gif", ".webp"],
      "video/*": [".mp4", ".mov", ".webm"],
    },
  })

  const removeFile = (id: string) => {
    setFiles(files => {
      const fileToRemove = files.find(f => f.id === id)
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.preview)
      }
      return files.filter(file => file.id !== id)
    })
  }

  const handleUpload = async () => {
    // Removed auth check for development
    // if (!isSignedIn || !user) {
    //   toast({
    //     title: "Authentication Required",
    //     description: "Please sign in to upload your media.",
    //     variant: "destructive",
    //   })
    //   return
    // }

    // For development, use a dummy auth token or skip auth
    const authToken = localStorage.getItem("authToken") || "dev-token"
    // For development, skip auth token validation
    // if (!authToken) {
    //   toast({
    //     title: "Authentication Error",
    //     description: "Your session is invalid. Please sign in again.",
    //     variant: "destructive",
    //   })
    //   return
    // }

    if (generatedVideoUrl) {
      URL.revokeObjectURL(generatedVideoUrl)
      setGeneratedVideoUrl(null)
    }

    if (files.length === 0) return

    setIsUploading(true)
    setUploadProgress(0)
    setUploadStatus("idle")

    const formData = new FormData()
    files.forEach(uploadableFile => {
      formData.append("files", uploadableFile.file)
    })

    // Add user's unique ID to the form data (use fallback for development)
    const userId = user?.id || user?.userId || "dev-user"
    const userEmail = user?.email || "dev@example.com"
    formData.append("userId", userId)
    formData.append("userEmail", userEmail)
    // Add prompt text if it exists
    if (promptText) {
      formData.append("prompt", promptText)
    }

    try {
      // The backend URL is read from environment variables for better configuration.
      const backendUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/media/upload`;

      if (!process.env.NEXT_PUBLIC_BACKEND_URL) {
        throw new Error("Backend URL is not configured. Please check your .env.local file.");
      }

      const response = await axios.post(backendUrl, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "Authorization": `Bearer ${authToken}`, // Include the auth token
        },
        onUploadProgress: progressEvent => {
          const total = progressEvent.total ?? 0
          const percentCompleted = Math.round((progressEvent.loaded * 100) / total)
          setUploadProgress(percentCompleted)
        },
      })

      // Check if the response data contains the videoUrl from our backend
      if (response.data && response.data.videoUrl) {
        // Set the Cloudinary URL directly as the video source
        setGeneratedVideoUrl(response.data.videoUrl)

        setUploadStatus("success")
        setFiles([]) // Clear files on success
        toast({
          title: "Video Generated Successfully!",
          description: "Your video is ready to be viewed, downloaded, or shared.",
        })
      } else {
        // The response was JSON, but didn't contain the expected URL.
        const errorMessage = response.data.message || response.data.error || "An unexpected error occurred on the server."
        throw new Error(errorMessage);
      }
    } catch (error) {
      let errorMessage = "An error occurred during the process.";
      if (axios.isAxiosError(error) && error.response) {
        // The backend returned an error. The response data is now JSON.
        errorMessage = error.response.data.message || error.response.data.error || errorMessage
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      console.error("Upload failed:", error);
      setUploadStatus("error")
      toast({
        title: "Process Failed",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleShare = (platform: "facebook" | "instagram") => {
    if (platform === "facebook") {
      const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`
      window.open(shareUrl, "_blank", "noopener,noreferrer")
    } else if (platform === "instagram") {
      toast({
        title: "Share on Instagram",
        description: "To share on Instagram, please download the video first and then upload it from your device.",
      })
    }
  }

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      files.forEach(file => URL.revokeObjectURL(file.preview))
      // Only revoke the URL if it's a local blob URL
      if (generatedVideoUrl && generatedVideoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(generatedVideoUrl)
      }
    }
  }, [files, generatedVideoUrl])

  // Effect to handle video playback when the URL is generated
  useEffect(() => {
    if (generatedVideoUrl && videoRef.current) {
      // The `load()` method is called to ensure the new source is loaded.
      videoRef.current.load()
      // The `play()` method is called to start playback automatically.
      // It returns a promise, which we catch to handle cases where autoplay is blocked.
      videoRef.current.play().catch(error => {
        console.error("Error attempting to autoplay video:", error)
      })
    }
  }, [generatedVideoUrl])

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-50 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-indigo-400/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-gradient-to-br from-indigo-400/20 to-pink-400/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 right-1/4 w-64 h-64 bg-gradient-to-br from-pink-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Enhanced Hero Section */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-indigo-100 border border-purple-200/50 mb-6">
              <Video className="w-5 h-5 text-purple-600 mr-2" />
              <span className="text-sm font-medium text-purple-700">AI-Powered Video Creation</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 bg-clip-text text-transparent mb-6">
              Share Your Moments
            </h1>

            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Transform your travel memories into cinematic stories. Upload images or videos and let AI create a beautiful vlog with the perfect soundtrack.
            </p>

            <div className="flex items-center justify-center gap-8 mt-8 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>AI-Generated Music</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                <span>Smart Transitions</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                <span>HD Quality</span>
              </div>
            </div>
          </div>

          <Card className="backdrop-blur-sm bg-white/80 border border-white/20 shadow-2xl shadow-teal-500/10">
            <CardContent className="p-8">
              {!isSignedIn && (
                <div className="mb-8 p-6 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/50 rounded-xl text-center">
                  <div className="flex items-center justify-center mb-2">
                    <LogIn className="w-5 h-5 text-amber-600 mr-2" />
                    <span className="font-semibold text-amber-800">Authentication Required</span>
                  </div>
                  <p className="text-sm text-amber-700">
                    Please sign in to upload your media and create amazing videos. You can preview files, but upload will be disabled.
                  </p>
                </div>
              )}

              {/* Music Description Section */}
              <div className="mb-8">
                <label htmlFor="prompt" className="flex items-center text-xl font-semibold mb-4 text-gray-800">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
                    <MessageSquareText className="w-5 h-5 text-white" />
                  </div>
                  Describe the Music
                </label>
                <Input
                  id="prompt"
                  type="text"
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="Unstoppable song tune"
                  className="w-full h-12 text-lg border-2 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 rounded-xl bg-white/50 backdrop-blur-sm"
                  disabled={isUploading}
                />
                <p className="text-sm text-gray-500 mt-3 flex items-center">
                  <Sparkles className="w-4 h-4 mr-1 text-purple-500" />
                  This will help the AI choose the perfect soundtrack for your video. (Mandatory)
                </p>
              </div>

              {/* Enhanced Upload Area */}
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all duration-500 ease-out transform hover:scale-[1.02]
                ${isDragActive
                    ? "border-purple-500 bg-gradient-to-br from-purple-50 to-indigo-50 shadow-lg shadow-purple-500/20"
                    : "border-gray-300 hover:border-purple-400 bg-gradient-to-br from-white/50 to-gray-50/50 hover:shadow-lg hover:shadow-purple-500/10"
                  }`}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center text-gray-600">
                  <div className="relative mb-6">
                    <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/40">
                      <UploadCloud className="w-10 h-10 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                      <Sparkles className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-2 text-gray-800">
                    {isDragActive ? "Drop your memories here!" : "Upload Your Travel Moments"}
                  </h3>
                  <p className="text-lg font-medium mb-2">
                    {isDragActive ? "Release to add files..." : "Drag & drop files here, or click to browse"}
                  </p>
                  <p className="text-sm text-gray-500 bg-white/70 px-4 py-2 rounded-lg">
                    📸 Images (PNG, JPG, GIF) • 🎥 Videos (MP4, MOV, WEBM)
                  </p>
                </div>
              </div>

              {files.length > 0 && (
                <div className="mt-10">
                  <div className="flex items-center mb-6">
                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
                      <span className="text-white font-bold text-sm">{files.length}</span>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800">Selected Files</h3>
                    <div className="ml-auto text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                      Ready for magic ✨
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                    {files.map(uploadableFile => (
                      <div key={uploadableFile.id} className="relative group">
                        <div className="aspect-square rounded-2xl overflow-hidden border-2 border-gray-200 group-hover:border-purple-300 transition-all duration-500 ease-out shadow-lg hover:shadow-xl hover:shadow-purple-500/20">
                          {uploadableFile.file.type.startsWith("image/") ? (
                            <Image
                              src={uploadableFile.preview}
                              alt={uploadableFile.file.name}
                              width={200}
                              height={200}
                              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                              <Video className="w-12 h-12 text-white" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-500 ease-out"></div>
                        </div>
                        <button
                          onClick={() => removeFile(uploadableFile.id)}
                          className="absolute -top-3 -right-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out transform hover:scale-110 shadow-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <p className="text-sm text-gray-600 mt-3 truncate font-medium">{uploadableFile.file.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {generatedVideoUrl && (
                <div className="mt-12 p-8 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-3xl border border-purple-200/50">
                  <div className="text-center mb-8">
                    <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-green-100 to-purple-100 border border-green-200/50 mb-4">
                      <Video className="w-5 h-5 text-green-600 mr-2" />
                      <span className="text-sm font-medium text-green-700">Video Generated Successfully!</span>
                    </div>
                    <h3 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                      Your Cinematic Masterpiece
                    </h3>
                    <p className="text-gray-600 mt-2">Ready to share with the world</p>
                  </div>

                  <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl shadow-purple-500/20 border-4 border-white">
                    <video
                      ref={videoRef}
                      src={generatedVideoUrl}
                      controls
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full"
                    />
                  </div>

                  <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
                    <a href={generatedVideoUrl} download="travel_vlog.mp4">
                      <Button className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg shadow-purple-500/30 transition-all duration-300 transform hover:scale-105">
                        <Download className="mr-2 h-5 w-5" />
                        Download Video
                      </Button>
                    </a>
                    <div className="flex items-center gap-3 bg-white/70 backdrop-blur-sm rounded-xl p-3 border border-white/50">
                      <Share2 className="h-5 w-5 text-gray-600" />
                      <p className="text-sm font-medium text-gray-700">Share:</p>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleShare("facebook")}
                        className="hover:bg-blue-50 hover:border-blue-300 transition-colors"
                      >
                        <Facebook className="h-4 w-4 text-blue-600" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleShare("instagram")}
                        className="hover:bg-pink-50 hover:border-pink-300 transition-colors"
                      >
                        <Instagram className="h-4 w-4 text-pink-600" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {isUploading && (
                <div className="mt-10 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-200/50">
                  <div className="text-center mb-4">
                    <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/70 backdrop-blur-sm border border-white/50 mb-3">
                      <Loader2 className="w-4 h-4 mr-2 animate-spin text-blue-600" />
                      <span className="text-sm font-medium text-blue-700">AI Magic in Progress</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-700">
                      {uploadProgress < 100
                        ? `Uploading your memories: ${uploadProgress}%`
                        : "Creating your cinematic masterpiece... ✨"
                      }
                    </p>
                  </div>
                  <Progress
                    value={uploadProgress}
                    className="w-full h-3 bg-white/50 rounded-full overflow-hidden"
                  />
                  <div className="mt-4 text-center text-sm text-gray-600">
                    {uploadProgress < 100
                      ? "Securing your files..."
                      : "AI is analyzing your content and generating the perfect video..."
                    }
                  </div>
                </div>
              )}

              {uploadStatus === "error" && (
                <div className="mt-6 p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200/50 rounded-xl text-center">
                  <p className="text-red-600 font-medium">
                    Oops! Something went wrong. Please try again. ⚠️
                  </p>
                </div>
              )}

              <div className="mt-12 flex justify-center">
                <Button
                  onClick={handleUpload}
                  disabled={files.length === 0 || isUploading || !isSignedIn}
                  className={`
                  ${isUploading
                      ? "bg-gradient-to-r from-gray-400 to-gray-500"
                      : files.length === 0 || !isSignedIn
                        ? "bg-gradient-to-r from-gray-300 to-gray-400"
                        : "bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 hover:from-purple-600 hover:via-indigo-600 hover:to-pink-600"
                    }
                  text-white font-bold py-4 px-8 rounded-2xl shadow-lg transition-all duration-500 ease-out transform hover:scale-105 disabled:transform-none disabled:hover:scale-100 text-lg
                  ${files.length > 0 && isSignedIn && !isUploading ? "shadow-purple-500/30" : ""}
                `}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                      Generating Video...
                    </>
                  ) : !isSignedIn ? (
                    <>
                      <LogIn className="mr-3 h-6 w-6" />
                      Sign in to Create Video
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-3 h-6 w-6" />
                      Create My Video ✨
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}