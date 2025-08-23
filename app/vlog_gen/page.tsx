"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import axios from "axios"
import { UploadCloud, Video, X, Loader2, LogIn, Download, Share2, Facebook, Instagram, MessageSquareText } from "lucide-react"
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
    if (!isSignedIn || !user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to upload your media.",
        variant: "destructive",
      })
      return
    }

    // Hypothetical: Retrieve the auth token after login.
    // You'll need to implement the logic to store this token upon login,
    // likely within your `useGoogleAuth` hook.
    const authToken = localStorage.getItem("authToken")
    if (!authToken) {
      toast({
        title: "Authentication Error",
        description: "Your session is invalid. Please sign in again.",
        variant: "destructive",
      })
      return
    }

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

    // Add user's unique ID to the form data
    formData.append("userId", user.id)
    formData.append("userEmail", user.email)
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
        responseType: "blob", // Expect a binary response (the video file)
        onUploadProgress: progressEvent => {
          const total = progressEvent.total ?? 0
          const percentCompleted = Math.round((progressEvent.loaded * 100) / total)
          setUploadProgress(percentCompleted)
        },
      })

      // Create a URL for the video blob
      const videoBlob = new Blob([response.data], { type: "video/mp4" })
      const videoUrl = URL.createObjectURL(videoBlob)
      setGeneratedVideoUrl(videoUrl)

      setUploadStatus("success")
      setFiles([]) // Clear files on success
      toast({
        title: "Video Generated Successfully!",
        description: "Your video is ready to be viewed, downloaded, or shared.",
      })
    } catch (error) {
      let errorMessage = "An error occurred during the process.";
      if (axios.isAxiosError(error) && error.response) {
        // The backend returned an error. We need to read the blob data as text.
        try {
          const errorText = await error.response.data.text();
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.message || errorJson.error || errorMessage;
        } catch (e) {
          console.error("Could not parse error response:", e);
        }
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
      if (generatedVideoUrl) {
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
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900">Share Your Moments</h1>
          <p className="mt-4 text-lg text-gray-600">
            Upload images or short videos to enhance your travel plan.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            {!isSignedIn && (
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
                <p className="text-sm text-yellow-800">
                  Please sign in to upload your media. You can select files, but the upload button will be disabled.
                </p>
              </div>
            )}
            <div className="mb-6">
              <label htmlFor="prompt" className="flex items-center text-lg font-medium mb-2 text-gray-800">
                <MessageSquareText className="w-5 h-5 mr-2 text-blue-500" />
                Describe the Music
              </label>
              <Input
                id="prompt"
                type="text"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="e.g., 'Upbeat, adventurous electronic music'"
                className="w-full"
                disabled={isUploading}
              />
              <p className="text-xs text-gray-500 mt-2">
                This will help the AI choose the perfect soundtrack for your video. (Mandatory)
              </p>
            </div>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors
                ${isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"}`}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center text-gray-500">
                <UploadCloud className="w-16 h-16 mb-4" />
                <p className="font-semibold">
                  {isDragActive ? "Drop the files here..." : "Drag & drop files here, or click to select"}
                </p>
                <p className="text-xs mt-1">Images (PNG, JPG, GIF) or Videos (MP4, MOV)</p>
              </div>
            </div>

            {files.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-medium mb-4">Selected Files:</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {files.map(uploadableFile => (
                    <div key={uploadableFile.id} className="relative group">
                      <div className="aspect-square rounded-lg overflow-hidden border">
                        {uploadableFile.file.type.startsWith("image/") ? (
                          <Image
                            src={uploadableFile.preview}
                            alt={uploadableFile.file.name}
                            width={150}
                            height={150}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                            <Video className="w-10 h-10 text-white" />
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => removeFile(uploadableFile.id)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <p className="text-xs text-gray-500 mt-1 truncate">{uploadableFile.file.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {generatedVideoUrl && (
              <div className="mt-8">
                <h3 className="text-2xl font-semibold mb-4 text-center">Your Generated Video</h3>
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <video
                    ref={videoRef}
                    src={generatedVideoUrl}
                    controls
                    autoPlay
                    muted // Autoplay is often blocked by browsers unless the video is muted.
                    playsInline // Improves playback experience on mobile devices.
                    className="w-full h-full"
                  />
                </div>
                <div className="mt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
                  <a href={generatedVideoUrl} download="generated_video.mp4">
                    <Button>
                      <Download className="mr-2 h-4 w-4" />
                      Download Video
                    </Button>
                  </a>
                  <div className="flex items-center gap-2">
                    <Share2 className="h-4 w-4 text-gray-600" />
                    <p className="text-sm font-medium text-gray-700">Share:</p>
                    <Button variant="outline" size="icon" onClick={() => handleShare("facebook")}>
                      <Facebook className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => handleShare("instagram")}>
                      <Instagram className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {isUploading && (
              <div className="mt-6 space-y-2">
                <p className="text-sm text-center font-medium text-gray-600">
                  {uploadProgress < 100 ? `Uploading images: ${uploadProgress}%` : "Processing... please wait."}
                </p>
                <Progress value={uploadProgress} className="w-full" />
              </div>
            )}

            {uploadStatus === "error" && <p className="mt-4 text-center text-red-600">Upload failed. Please try again.</p>}

            <div className="mt-8 flex justify-end">
              <Button onClick={handleUpload} disabled={files.length === 0 || isUploading || !isSignedIn}>
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Video...
                  </>
                ) : !isSignedIn ? (
                  <>
                    <LogIn className="mr-2 h-4 w-4" />
                    Sign in to Upload
                  </>
                ) : (
                  "Upload & Create Video"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}