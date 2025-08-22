"use client"

import { Canvas, useFrame, useThree, ThreeEvent, useLoader } from "@react-three/fiber"
import { TrackballControls, Billboard } from "@react-three/drei"
import { useRef, useState, useEffect, useMemo, Suspense } from "react"
import * as THREE from "three"

interface ImageData {
  id: string
  url: string
  title: string
  description: string
  tags: string[]
}

interface ImageSphereProps {
  images: ImageData[]
  highlightedImages: string[]
  onImageSelect: (image: ImageData) => void
}

interface ImageNodeProps {
  image: ImageData
  position: [number, number, number]
  isHighlighted: boolean
  onSelect: (image: ImageData) => void
}

const ImageNode: React.FC<ImageNodeProps> = ({ image, position, isHighlighted, onSelect }) => {
  const [isHovered, setIsHovered] = useState(false)
  
  // Use the proper R3F texture loader approach (like thinking-space)
  const texture = useLoader(THREE.TextureLoader, image.url)

  const scale = isHighlighted ? 2.0 : isHovered ? 1.6 : 1.2

  // Don't render if texture isn't loaded yet
  if (!texture) return null

  return (
    <group
      position={position}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onSelect(image)
      }}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      scale={scale}
    >
      <Billboard>
        <mesh scale={[15, 15, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshStandardMaterial
            map={texture}
            transparent
            opacity={isHighlighted ? 1 : isHovered ? 0.95 : 0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
        {isHighlighted && (
          <mesh scale={[16.5, 16.5, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              color="#3b82f6"
              transparent
              opacity={0.4}
            />
          </mesh>
        )}
        
        {/* Glow effect for hovered images */}
        {isHovered && (
          <mesh scale={[18, 18, 1]} position={[0, 0, -0.1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              color="#8b5cf6"
              transparent
              opacity={0.2}
            />
          </mesh>
        )}
      </Billboard>
    </group>
  )
}

const SphereScene: React.FC<{
  images: ImageData[]
  highlightedImages: string[]
  onImageSelect: (image: ImageData) => void
}> = ({ images, highlightedImages, onImageSelect }) => {
  const groupRef = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const [isAutoRotating, setIsAutoRotating] = useState(true)

  // Generate sphere positions for images with better distribution
  const imagePositions = useMemo(() => {
    const radius = 60 // Increased radius for better spacing
    const positions: Array<[number, number, number]> = []
    
    // Use Fibonacci sphere for better distribution
    const goldenRatio = (1 + Math.sqrt(5)) / 2
    
    for (let i = 0; i < images.length; i++) {
      const y = 1 - (i / (images.length - 1)) * 2 // y goes from 1 to -1
      const radiusAtY = Math.sqrt(1 - y * y)
      const theta = 2 * Math.PI * i / goldenRatio
      
      const x = radius * radiusAtY * Math.cos(theta)
      const z = radius * radiusAtY * Math.sin(theta)
      const yPos = radius * y
      
      positions.push([x, yPos, z])
    }
    
    return positions
  }, [images.length])

  useFrame((state, delta) => {
    if (isAutoRotating && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.08 // Slightly slower rotation
      groupRef.current.rotation.x += delta * 0.02 // Add subtle x-axis rotation
    }
  })

  // Stop auto-rotation on interaction
  const handleInteractionStart = () => {
    setIsAutoRotating(false)
  }

  const handleInteractionEnd = () => {
    setTimeout(() => setIsAutoRotating(true), 8000) // Longer delay before resuming
  }

  useEffect(() => {
    camera.position.set(0, 0, 120) // Moved camera back for better view
    camera.lookAt(0, 0, 0)
  }, [camera])

  return (
    <>
      {/* Adjusted lighting for light background */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[20, 20, 10]} intensity={0.8} />
      <directionalLight position={[-20, -20, -10]} intensity={0.6} />
      <pointLight position={[0, 0, 50]} intensity={0.4} color="#8b5cf6" />
      <pointLight position={[50, 0, 0]} intensity={0.3} color="#3b82f6" />
      <pointLight position={[-50, 0, 0]} intensity={0.3} color="#6366f1" />
      
      {/* Subtle fog for depth */}
      <fog attach="fog" args={['#f8fafc', 150, 300]} />
      
      <group ref={groupRef}>
        <Suspense fallback={null}>
          {images.map((image, index) => (
            <ImageNode
              key={image.id}
              image={image}
              position={imagePositions[index]}
              isHighlighted={highlightedImages.includes(image.id)}
              onSelect={onImageSelect}
            />
          ))}
        </Suspense>
      </group>

      <TrackballControls
        rotateSpeed={1.0}
        zoomSpeed={1.2}
        panSpeed={0.8}
        staticMoving={false}
        dynamicDampingFactor={0.3}
        onStart={handleInteractionStart}
        onEnd={handleInteractionEnd}
      />
    </>
  )
}


export const ImageSphere: React.FC<ImageSphereProps> = ({
  images,
  highlightedImages,
  onImageSelect,
}) => {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Simulate initial loading
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  if (error) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-red-900/40 via-red-800/40 to-red-900/40 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-300 text-6xl mb-4">⚠️</div>
          <h3 className="text-lg font-medium text-red-200 mb-2">3D View Error</h3>
          <p className="text-red-300">{error}</p>
          <button 
            onClick={() => setError(null)}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-6"></div>
            <p className="text-gray-700 text-lg font-medium">Loading 3D Sphere...</p>
            <p className="text-gray-500 text-sm mt-2">Preparing your images...</p>
          </div>
        </div>
      )}
      
      <Canvas
        camera={{ position: [0, 0, 120], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        style={{ 
          background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 25%, #e0e7ff 50%, #ddd6fe 75%, #f3e8ff 100%)",
          width: "100%",
          height: "100%"
        }}
        onCreated={() => setIsLoading(false)}
        onError={(error) => {
          console.error("Canvas error:", error)
          setError("Failed to initialize 3D view")
        }}
      >
        <SphereScene
          images={images}
          highlightedImages={highlightedImages}
          onImageSelect={onImageSelect}
        />
      </Canvas>
    </div>
  )
}
