## **Core Brand Identity**

This design system provides a cohesive, professional, and accessible foundation for the Sente Loan financial management platform, ensuring consistency across all user interfaces while maintaining the trust and reliability expected in financial applications.

### **Primary Colors**

- **Navy Blue**: `#1A2F5B` (Primary brand color) - Used for headers, primary actions, and key UI elements
- **Warm Orange**: `#F08C2B` (Accent color) - Used for secondary actions, highlights, and interactive elements
- **Charcoal Gray**: `#4A4A4A` - Primary text color and foreground elements
- **Light Gray**: `#F5F5F5` - Background surfaces and muted elements


### **Semantic Color Palette**

- **Success**: `#28A745` (Green) - Success states, positive actions
- **Warning**: `#FFC107` (Yellow) - Warning states, caution indicators
- **Error**: `#DC3545` (Red) - Error states, destructive actions
- **Info**: Navy Blue `#1A2F5B` - Information states, neutral highlights


## **Typography System**

**Primary Font**: Inter (Google Fonts)
**Fallback**: ui-sans-serif, system-ui, sans-serif

### **Type Scale**

- **H1**: `text-4xl md:text-5xl font-bold` - Main page titles
- **H2**: `text-2xl md:text-3xl font-semibold` - Section headers
- **H3**: `text-lg md:text-xl font-medium` - Subsection titles
- **Body**: `text-base leading-relaxed` - Regular content
- **Small**: `text-sm text-muted-foreground` - Supporting text
- **Links**: `text-accent font-medium hover:underline` - Interactive text


## **Component Design Patterns**

### **Buttons**

- **Primary**: Navy blue background, white text, subtle shadow
- **Secondary**: Light gray background, charcoal text
- **Accent**: Warm orange background, white text
- **Outline**: Border with navy blue, transparent background
- **Ghost**: Transparent with hover states
- **Link**: Accent color with underline on hover


### **Form Elements**

- **Border Radius**: `rounded-lg` (8px) for consistency
- **Focus States**: Navy blue ring with 2px width
- **Error States**: Red border and ring indicators
- **Input Height**: `h-10` (40px) standard
- **Placeholder**: Muted foreground color


### **Cards & Containers**

- **Border Radius**: `rounded-xl` (12px) for modern appearance
- **Background**: White with subtle border
- **Shadow**: `shadow-sm` for depth without heaviness
- **Padding**: Consistent `px-6 py-6` spacing


## **Layout & Spacing**

### **Grid System**

- **Responsive Breakpoints**: Mobile-first approach
- **Container Max-widths**: Tailwind's standard breakpoints
- **Gap Spacing**: Consistent use of Tailwind's spacing scale


### **Spacing Scale**

- **Micro**: `gap-1.5` (6px) - Tight element spacing
- **Small**: `gap-4` (16px) - Standard component spacing
- **Medium**: `gap-6` (24px) - Section spacing
- **Large**: `gap-8` (32px) - Major section breaks


## **Dark Mode Support**

Complete dark mode implementation with:

- **Background**: `#111827` (Dark gray)
- **Foreground**: `#f9fafb` (Light gray)
- **Adjusted Brand Colors**: Lighter variants for better contrast
- **Semantic Colors**: Optimized for dark backgrounds
- **Component Theming**: All UI elements adapt automatically


## **Technical Implementation**

### **CSS Architecture**

- **CSS Variables**: All design tokens as custom properties
- **OKLCH Color Space**: Perceptually uniform color definitions
- **Tailwind CSS v4**: Modern utility-first framework
- **Component Variants**: Type-safe styling with CVA


### **Accessibility Features**

- **Focus Management**: Visible ring indicators on all interactive elements
- **Color Contrast**: WCAG AA compliant ratios
- **Semantic HTML**: Proper heading hierarchy and landmarks
- **Screen Reader Support**: Appropriate ARIA labels and descriptions


### **Development Tools**

- **Class Variance Authority**: Type-safe component variants
- **Tailwind Merge**: Intelligent class conflict resolution
- **Next Themes**: Seamless dark/light mode switching
- **Shadcn/ui**: High-quality component foundation
