// /Users/niloydas/Desktop/Niloy Folder/Javafest 2025 version 2/TravelMate_Frontend/components/googleAuth/user-menu.tsx
"use client"

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { User, Settings, LogOut, MapPin, Heart, BookOpen, Video, Edit3, Calendar } from "lucide-react"
import { useGoogleAuth } from "@/hooks/use-google-auth"

export function UserMenu() {
  const { user, signOut } = useGoogleAuth()
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  if (!user) return null

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="relative h-10 w-10 rounded-full hover:ring-2 hover:ring-teal-500 hover:ring-offset-2 transition-all duration-200"
        >
          <Avatar className="h-10 w-10 border-2 border-white shadow-md">
            <AvatarImage src={user.picture} alt={user.name} />
            <AvatarFallback className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white font-semibold">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-64 bg-white/95 backdrop-blur-lg border border-gray-200 shadow-xl rounded-xl p-2"
        align="end"
        sideOffset={8}
      >
        <DropdownMenuLabel className="p-3">
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12 border-2 border-teal-200">
              <AvatarImage src={user.picture} alt={user.name} />
              <AvatarFallback className="bg-gradient-to-br from-teal-500 to-cyan-600 text-white font-semibold">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="my-2" />

        <DropdownMenuItem className="cursor-pointer rounded-lg p-3 hover:bg-teal-50 focus:bg-teal-50 transition-colors">
          <User className="mr-3 h-4 w-4 text-gray-500" />
          <span className="text-sm">Profile Settings</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="cursor-pointer rounded-lg p-3 hover:bg-teal-50 focus:bg-teal-50 transition-colors">
          <MapPin className="mr-3 h-4 w-4 text-gray-500" />
          <span className="text-sm">My Trips</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          className="cursor-pointer rounded-lg p-3 hover:bg-teal-50 focus:bg-teal-50 transition-colors"
          onClick={() => {
            router.push('/my-itineraries')
            setIsOpen(false)
          }}
        >
          <Calendar className="mr-3 h-4 w-4 text-gray-500" />
          <span className="text-sm">My Itineraries</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          className="cursor-pointer rounded-lg p-3 hover:bg-teal-50 focus:bg-teal-50 transition-colors"
          onClick={() => {
            router.push('/photobook/overview')
            setIsOpen(false)
          }}
        >
          <BookOpen className="mr-3 h-4 w-4 text-gray-500" />
          <span className="text-sm">My Photobooks</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          className="cursor-pointer rounded-lg p-3 hover:bg-teal-50 focus:bg-teal-50 transition-colors"
          onClick={() => {
            router.push('/blog/overview')
            setIsOpen(false)
          }}
        >
          <Edit3 className="mr-3 h-4 w-4 text-gray-500" />
          <span className="text-sm">My Blogs</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          className="cursor-pointer rounded-lg p-3 hover:bg-teal-50 focus:bg-teal-50 transition-colors"
          onClick={() => {
            router.push('/view_vlog')
            setIsOpen(false)
          }}
        >
          <Video className="mr-3 h-4 w-4 text-gray-500" />
          <span className="text-sm">Your Vlogs</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="cursor-pointer rounded-lg p-3 hover:bg-teal-50 focus:bg-teal-50 transition-colors">
          <Heart className="mr-3 h-4 w-4 text-gray-500" />
          <span className="text-sm">Saved Places</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="cursor-pointer rounded-lg p-3 hover:bg-teal-50 focus:bg-teal-50 transition-colors">
          <Settings className="mr-3 h-4 w-4 text-gray-500" />
          <span className="text-sm">Settings</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-2" />

        <DropdownMenuItem
          className="cursor-pointer rounded-lg p-3 hover:bg-red-50 focus:bg-red-50 text-red-600 focus:text-red-600 transition-colors"
          onClick={() => signOut()}
        >
          <LogOut className="mr-3 h-4 w-4" />
          <span className="text-sm">Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}