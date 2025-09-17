import Link from "next/link"
import { Twitter, Github, Linkedin, Mail } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Logo & Description */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">T</span>
              </div>
              <span className="text-2xl font-bold text-white">Trip.AI</span>
            </Link>
            <p className="text-gray-400 max-w-md leading-relaxed">
              Your intelligent travel companion, designed to help you plan perfect trips with AI-powered recommendations
              and seamless travel management.
            </p>

            {/* Social Links */}
            <div className="flex space-x-4 mt-6">
              <Link href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                <Twitter className="w-5 h-5" />
              </Link>
              <Link href="https://github.com/Roll-no-57/TravelMate_Frontend" className="text-gray-400 hover:text-blue-400 transition-colors">
                <Github className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-gray-400 hover:text-blue-400 transition-colors">
                <Linkedin className="w-5 h-5" />
              </Link>
              <Link href="mailto:contact@trip.ai" className="text-gray-400 hover:text-blue-400 transition-colors">
                <Mail className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Features</h3>
            <ul className="space-y-3 text-gray-400">
              <li>
                <Link href="/chat" className="hover:text-blue-400 transition-colors">
                  AI Trip Planning
                </Link>
              </li>
              <li>
                <Link href="/photobook" className="hover:text-blue-400 transition-colors">
                  AI Photobooks
                </Link>
              </li>
              <li>
                <Link href="/vlog_gen" className="hover:text-blue-400 transition-colors">
                  Vlog Generator
                </Link>
              </li>
              <li>
                <Link href="/crime-heatmap" className="hover:text-blue-400 transition-colors">
                  Safety Analysis
                </Link>
              </li>
              <li>
                <Link href="/disaster_forecaster" className="hover:text-blue-400 transition-colors">
                  Risk Forecasting
                </Link>
              </li>
              <li>
                <Link href="/disaster_forecaster" className="hover:text-blue-400 transition-colors">
                  News Sentiment Analysis
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-white mb-4">Tools</h3>
            <ul className="space-y-3 text-gray-400">
              <li>
                <Link href="/image-search" className="hover:text-blue-400 transition-colors">
                  Image Search
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-blue-400 transition-colors">
                  Blog Generator
                </Link>
              </li>
              <li>
                <Link href="/my-itineraries" className="hover:text-blue-400 transition-colors">
                  My Itineraries
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-blue-400 transition-colors">
                  Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Developers */}
          <div>
            <h3 className="font-semibold text-white mb-4">Developers</h3>
            <ul className="space-y-3 text-gray-400">
              <li>
                <a href="https://github.com/BALLISTICrobin" target="_blank" rel="noopener noreferrer" className="flex items-center hover:text-blue-400 transition-colors">
                  <Github className="w-4 h-4 mr-2" /> Niloy Das Robin
                </a>
              </li>
              <li>
                <a href="https://github.com/Roll-no-57" target="_blank" rel="noopener noreferrer" className="flex items-center hover:text-blue-400 transition-colors">
                  <Github className="w-4 h-4 mr-2" /> Mosharaf Hossain Apurbo
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm text-center md:text-left">
            © {new Date().getFullYear()} Trip.AI. All rights reserved. Built by Niloy Das Robin & Mosharaf Hossain Apurbo.
          </p>
        </div>
      </div>
    </footer>
  )
}
