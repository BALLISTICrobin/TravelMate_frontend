"use client"

import React from "react"

import { useState, useRef, useCallback } from "react"

interface ResizableLayoutProps {
  leftPanel: React.ReactNode
  centerPanel: React.ReactNode
  rightPanel: React.ReactNode
  initialLeftWidth?: number
  initialRightWidth?: number
  minLeftWidth?: number
  minRightWidth?: number
  maxLeftWidth?: number
  maxRightWidth?: number
}

export function ResizableLayout({
  leftPanel,
  centerPanel,
  rightPanel,
  initialLeftWidth = 320,
  initialRightWidth = 384,
  minLeftWidth = 280,
  minRightWidth = 320,
  maxLeftWidth = 500,
  maxRightWidth = 600,
}: ResizableLayoutProps) {
  const [leftWidth, setLeftWidth] = useState(initialLeftWidth)
  const [rightWidth, setRightWidth] = useState(initialRightWidth)
  const [isDraggingLeft, setIsDraggingLeft] = useState(false)
  const [isDraggingRight, setIsDraggingRight] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleMouseDown = useCallback((side: "left" | "right") => {
    if (side === "left") {
      setIsDraggingLeft(true)
    } else {
      setIsDraggingRight(true)
    }
  }, [])

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!containerRef.current) return

      const containerRect = containerRef.current.getBoundingClientRect()
      const containerWidth = containerRect.width

      if (isDraggingLeft) {
        const newLeftWidth = Math.max(minLeftWidth, Math.min(maxLeftWidth, e.clientX - containerRect.left))
        setLeftWidth(newLeftWidth)
      }

      if (isDraggingRight) {
        const newRightWidth = Math.max(minRightWidth, Math.min(maxRightWidth, containerRect.right - e.clientX))
        setRightWidth(newRightWidth)
      }
    },
    [isDraggingLeft, isDraggingRight, minLeftWidth, maxLeftWidth, minRightWidth, maxRightWidth],
  )

  const handleMouseUp = useCallback(() => {
    setIsDraggingLeft(false)
    setIsDraggingRight(false)
  }, [])

  // Add event listeners
  React.useEffect(() => {
    if (isDraggingLeft || isDraggingRight) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = "col-resize"
      document.body.style.userSelect = "none"

      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
        document.body.style.cursor = ""
        document.body.style.userSelect = ""
      }
    }
  }, [isDraggingLeft, isDraggingRight, handleMouseMove, handleMouseUp])

  return (
    <div ref={containerRef} className="flex h-screen bg-gray-50">
      {/* Left Panel */}
      <div
        className="bg-gray-50 border-r border-gray-200 flex-shrink-0 overflow-hidden"
        style={{ width: `${leftWidth}px` }}
      >
        {leftPanel}
      </div>

      {/* Left Resizer */}
      <div
        className={`w-1 bg-gray-200 hover:bg-blue-400 cursor-col-resize flex-shrink-0 transition-colors ${
          isDraggingLeft ? "bg-blue-500" : ""
        }`}
        onMouseDown={() => handleMouseDown("left")}
      />

      {/* Center Panel */}
      <div className="flex-1 bg-white overflow-hidden min-w-0">{centerPanel}</div>

      {/* Right Resizer */}
      <div
        className={`w-1 bg-gray-200 hover:bg-blue-400 cursor-col-resize flex-shrink-0 transition-colors ${
          isDraggingRight ? "bg-blue-500" : ""
        }`}
        onMouseDown={() => handleMouseDown("right")}
      />

      {/* Right Panel */}
      <div
        className="bg-white border-l border-gray-200 flex-shrink-0 overflow-hidden"
        style={{ width: `${rightWidth}px` }}
      >
        {rightPanel}
      </div>
    </div>
  )
}
