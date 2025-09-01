import { EnhancedSidebarLayout } from "@/components/enhanced-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export default function SidebarDemoPage() {
  return (
    <EnhancedSidebarLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent">
            Enhanced Sidebar Demo
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            This demo showcases the responsive, collapsible sidebar navigation component built with Next.js 14, 
            Tailwind CSS, and Framer Motion. Try collapsing the sidebar or testing on mobile!
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <Badge variant="secondary">Next.js 14</Badge>
            <Badge variant="secondary">TypeScript</Badge>
            <Badge variant="secondary">Tailwind CSS</Badge>
            <Badge variant="secondary">Framer Motion</Badge>
            <Badge variant="secondary">Zustand</Badge>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100">
            <CardHeader>
              <CardTitle className="text-purple-700">Responsive Design</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-purple-600">
                Automatically adapts to mobile, tablet, and desktop screen sizes with smooth transitions.
              </p>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100">
            <CardHeader>
              <CardTitle className="text-blue-700">Smooth Animations</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-blue-600">
                Powered by Framer Motion for buttery smooth sidebar collapse/expand animations.
              </p>
            </CardContent>
          </Card>

          <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100">
            <CardHeader>
              <CardTitle className="text-indigo-700">State Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-indigo-600">
                Uses Zustand with persistence to remember sidebar state across sessions.
              </p>
            </CardContent>
          </Card>

          <Card className="border-pink-200 bg-gradient-to-br from-pink-50 to-pink-100">
            <CardHeader>
              <CardTitle className="text-pink-700">Modern UI</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-pink-600">
                Gradient backgrounds, glow effects, and smooth hover animations for a modern feel.
              </p>
            </CardContent>
          </Card>

          <Card className="border-cyan-200 bg-gradient-to-br from-cyan-50 to-cyan-100">
            <CardHeader>
              <CardTitle className="text-cyan-700">Mobile Optimized</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-cyan-600">
                Overlay sidebar on mobile with backdrop blur and smooth slide-in animations.
              </p>
            </CardContent>
          </Card>

          <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100">
            <CardHeader>
              <CardTitle className="text-emerald-700">Easy Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-emerald-600">
                Simple to integrate with existing Next.js projects and customize navigation items.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Usage Instructions */}
        <Card className="bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200">
          <CardHeader>
            <CardTitle className="text-gray-800">How to Use</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-700">Desktop</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Click the arrow icon to collapse/expand sidebar</li>
                  <li>• Sidebar width smoothly animates between states</li>
                  <li>• Main content adjusts automatically</li>
                  <li>• Hover effects on navigation items</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-700">Mobile</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Tap hamburger menu to open sidebar</li>
                  <li>• Sidebar slides in from the left</li>
                  <li>• Tap outside or X button to close</li>
                  <li>• Auto-closes when navigating to new page</li>
                </ul>
              </div>
            </div>
            <div className="pt-4 border-t border-gray-200">
              <h4 className="font-semibold text-gray-700 mb-2">Implementation</h4>
              <p className="text-sm text-gray-600">
                Simply wrap your page content with <code className="bg-gray-200 px-1 rounded">EnhancedSidebarLayout</code> 
                component to add the sidebar navigation to any page.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Code Example */}
        <Card className="bg-gray-900 text-gray-100 border-gray-700">
          <CardHeader>
            <CardTitle className="text-gray-100">Code Example</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-sm overflow-x-auto">
              <code>{`import { EnhancedSidebarLayout } from "@/components/enhanced-sidebar"

export default function MyPage() {
  return (
    <EnhancedSidebarLayout>
      <div className="space-y-6">
        <h1>My Page Content</h1>
        <p>Content automatically adjusts to sidebar state</p>
      </div>
    </EnhancedSidebarLayout>
  )
}`}</code>
            </pre>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="text-center space-y-4">
          <p className="text-gray-600">Try navigating to different pages to see the sidebar in action!</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button asChild className="bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600">
              <a href="/chat">Plan Trip</a>
            </Button>
            <Button asChild variant="outline">
              <a href="/photobook">Create Photobook</a>
            </Button>
            <Button asChild variant="outline">
              <a href="/disaster_forecaster">Disaster Risk</a>
            </Button>
          </div>
        </div>
      </div>
    </EnhancedSidebarLayout>
  )
}
