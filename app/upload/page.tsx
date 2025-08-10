"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Upload, X, ImageIcon, FileText, Film, Music, Archive, CheckCircle, AlertCircle } from "lucide-react"

interface UploadFile {
  id: string
  file: File
  progress: number
  status: "uploading" | "completed" | "error"
}

const getFileIcon = (type: string) => {
  if (type.startsWith("image/")) return <ImageIcon className="w-8 h-8 text-blue-500" />
  if (type.startsWith("video/")) return <Film className="w-8 h-8 text-purple-500" />
  if (type.startsWith("audio/")) return <Music className="w-8 h-8 text-green-500" />
  if (type.startsWith("text/")) return <FileText className="w-8 h-8 text-orange-500" />
  return <Archive className="w-8 h-8 text-gray-500" />
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}

export default function UploadPage() {
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([])
  const [isDragOver, setIsDragOver] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    handleFiles(files)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      handleFiles(files)
    }
  }

  const handleFiles = (files: File[]) => {
    const newUploadFiles: UploadFile[] = files.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      progress: 0,
      status: "uploading" as const,
    }))

    setUploadFiles((prev) => [...prev, ...newUploadFiles])

    // Simulate upload progress
    newUploadFiles.forEach((uploadFile) => {
      simulateUpload(uploadFile.id)
    })
  }

  const simulateUpload = (fileId: string) => {
    const interval = setInterval(() => {
      setUploadFiles((prev) =>
        prev.map((file) => {
          if (file.id === fileId && file.status === "uploading") {
            const newProgress = Math.min(file.progress + Math.random() * 15, 100)
            const isComplete = newProgress >= 100

            return {
              ...file,
              progress: newProgress,
              status: isComplete ? (Math.random() > 0.1 ? "completed" : "error") : "uploading",
            }
          }
          return file
        }),
      )
    }, 200)

    setTimeout(() => {
      clearInterval(interval)
    }, 3000)
  }

  const removeFile = (fileId: string) => {
    setUploadFiles((prev) => prev.filter((file) => file.id !== fileId))
  }

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">Upload & Share</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upload your files, images, documents, and media. Share them with AI-powered organization and insights.
          </p>
        </div>

        <div className="space-y-8">
          {/* Upload Area */}
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div
                className={`border-2 border-dashed rounded-lg p-12 text-center transition-all duration-200 ${
                  isDragOver ? "border-teal-500 bg-teal-50" : "border-gray-300 hover:border-teal-400 hover:bg-gray-50"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="flex flex-col items-center space-y-4">
                  <div className={`p-4 rounded-full ${isDragOver ? "bg-teal-100" : "bg-gray-100"}`}>
                    <Upload className={`w-12 h-12 ${isDragOver ? "text-teal-600" : "text-gray-600"}`} />
                  </div>

                  <div>
                    <h3 className="text-2xl font-semibold text-gray-900 mb-2">Drop files here or click to upload</h3>
                    <p className="text-gray-600 mb-6">
                      Support for images, videos, documents, and more. Maximum file size: 100MB
                    </p>

                    <Button onClick={openFileDialog} className="btn-primary">
                      Select Files
                    </Button>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                  accept="*/*"
                />
              </div>
            </CardContent>
          </Card>

          {/* File Details Form */}
          <Card>
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Upload Details</h3>

              <div className="space-y-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter a title for your upload"
                    className="w-full"
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your upload (optional)"
                    rows={4}
                    className="w-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upload Progress */}
          {uploadFiles.length > 0 && (
            <Card>
              <CardContent className="p-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Upload Progress</h3>

                <div className="space-y-4">
                  {uploadFiles.map((uploadFile) => (
                    <div
                      key={uploadFile.id}
                      className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="flex-shrink-0">{getFileIcon(uploadFile.file.type)}</div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium text-gray-900 truncate">{uploadFile.file.name}</p>
                          <div className="flex items-center space-x-2">
                            {uploadFile.status === "completed" && <CheckCircle className="w-5 h-5 text-green-500" />}
                            {uploadFile.status === "error" && <AlertCircle className="w-5 h-5 text-red-500" />}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeFile(uploadFile.id)}
                              className="w-6 h-6"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          <div className="flex-1">
                            <Progress value={uploadFile.progress} className="w-full" />
                          </div>
                          <span className="text-xs text-gray-500 whitespace-nowrap">
                            {formatFileSize(uploadFile.file.size)}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mt-1">
                          {uploadFile.status === "uploading" && `${Math.round(uploadFile.progress)}% uploaded`}
                          {uploadFile.status === "completed" && "Upload completed"}
                          {uploadFile.status === "error" && "Upload failed"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4">
            <Button variant="outline" className="btn-secondary bg-transparent" disabled={uploadFiles.length === 0}>
              Cancel Upload
            </Button>
            <Button
              className="btn-primary"
              disabled={uploadFiles.length === 0 || uploadFiles.some((f) => f.status === "uploading")}
            >
              Complete Upload
            </Button>
          </div>

          {/* Upload Tips */}
          <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200">
            <CardContent className="p-8">
              <h3 className="text-lg font-semibold text-teal-900 mb-4">Upload Tips</h3>
              <ul className="space-y-2 text-teal-800">
                <li className="flex items-start space-x-2">
                  <span className="w-1.5 h-1.5 bg-teal-500 rounded-full mt-2 flex-shrink-0"></span>
                  <span>Supported formats: Images (JPG, PNG, GIF), Videos (MP4, MOV), Documents (PDF, DOC, TXT)</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-1.5 h-1.5 bg-teal-500 rounded-full mt-2 flex-shrink-0"></span>
                  <span>Maximum file size: 100MB per file</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-1.5 h-1.5 bg-teal-500 rounded-full mt-2 flex-shrink-0"></span>
                  <span>AI will automatically analyze and organize your uploads</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-1.5 h-1.5 bg-teal-500 rounded-full mt-2 flex-shrink-0"></span>
                  <span>All uploads are encrypted and stored securely</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
