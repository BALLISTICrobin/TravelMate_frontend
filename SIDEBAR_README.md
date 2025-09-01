# Enhanced Sidebar Navigation Component

A responsive, collapsible sidebar navigation component built for Next.js 14 with TypeScript, Tailwind CSS, and Framer Motion.

## Features

- ✅ **Responsive Design**: Adapts to mobile, tablet, and desktop
- ✅ **Smooth Animations**: Powered by Framer Motion
- ✅ **State Persistence**: Remembers collapse state using Zustand
- ✅ **Modern UI**: Gradient backgrounds with glow effects
- ✅ **TypeScript Support**: Full type safety
- ✅ **Accessibility**: Keyboard navigation and screen reader friendly
- ✅ **Mobile Optimized**: Overlay sidebar with backdrop blur

## Components

### 1. `Sidebar` (Basic)
The basic sidebar component with built-in state management.

```tsx
import { Sidebar } from "@/components/sidebar"

<Sidebar defaultCollapsed={false} />
```

### 2. `EnhancedSidebar` (Recommended)
Enhanced version with global state management using Zustand.

```tsx
import { EnhancedSidebar } from "@/components/enhanced-sidebar"

<EnhancedSidebar />
```

### 3. `EnhancedSidebarLayout`
Complete layout component that handles sidebar and main content.

```tsx
import { EnhancedSidebarLayout } from "@/components/enhanced-sidebar"

export default function MyPage() {
  return (
    <EnhancedSidebarLayout>
      <div>Your page content here</div>
    </EnhancedSidebarLayout>
  )
}
```

## Global State Hook

Use the `useSidebar` hook to control sidebar state from anywhere in your app:

```tsx
import { useSidebar } from "@/hooks/use-sidebar"

function MyComponent() {
  const { isCollapsed, toggleCollapse, isMobileOpen, toggleMobile } = useSidebar()
  
  return (
    <button onClick={toggleCollapse}>
      Toggle Sidebar
    </button>
  )
}
```

## Navigation Items

Customize navigation items by modifying the `navigationItems` array:

```tsx
const navigationItems: NavItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
    icon: Home,
    badge: "New" // Optional badge
  },
  // Add more items...
]
```

## Styling

The sidebar uses a gradient background that can be customized:

```css
/* Default gradient */
bg-gradient-to-b from-purple-600 to-blue-500

/* Customize colors */
bg-gradient-to-b from-your-color-600 to-your-color-500
```

## Responsive Behavior

- **Desktop (≥768px)**: Fixed sidebar with collapse/expand
- **Mobile (<768px)**: Overlay sidebar with slide-in animation

## File Structure

```
components/
├── sidebar.tsx                 # Basic sidebar component
├── enhanced-sidebar.tsx        # Enhanced sidebar with global state
├── sidebar-layout.tsx          # Layout wrapper components
└── ui/                         # Shadcn/ui components

hooks/
└── use-sidebar.ts              # Global sidebar state management

app/
└── sidebar-demo/
    └── page.tsx                # Demo page
```

## Installation

The sidebar requires these dependencies (already included in your project):

```bash
npm install framer-motion lucide-react zustand
```

## Usage Examples

### Replace Current Navigation

To replace your current navigation with the enhanced sidebar:

1. Wrap your layout or individual pages with `EnhancedSidebarLayout`
2. Remove existing navigation components
3. The sidebar will handle all navigation automatically

### Custom Integration

If you prefer more control, use the components individually:

```tsx
import { EnhancedSidebar } from "@/components/enhanced-sidebar"
import { useSidebar } from "@/hooks/use-sidebar"

export default function CustomLayout({ children }) {
  const { isCollapsed } = useSidebar()
  
  return (
    <div className="flex">
      <EnhancedSidebar />
      <main className={`flex-1 transition-all duration-300 ${
        isCollapsed ? 'ml-[70px]' : 'ml-[240px]'
      }`}>
        {children}
      </main>
    </div>
  )
}
```

## Demo

Visit `/sidebar-demo` to see the sidebar in action with all features demonstrated.

## Customization

### Colors
Modify the gradient colors in the sidebar components by changing the Tailwind classes.

### Navigation Items
Update the `navigationItems` array to match your app's routes.

### Animations
Adjust Framer Motion transitions in the variant objects for different animation styles.

### Width
Change the collapsed (70px) and expanded (240px) widths in the motion variants.
