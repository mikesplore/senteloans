# Sente Loan - SACCO Management System

A comprehensive web application designed for Ugandan Saccos (Savings and Credit Cooperatives) and credit cooperatives to digitize and streamline their financial operations.

## 🌟 Project Overview

Sente Loan empowers Ugandan Saccos to transition from manual, paper-based operations to a modern digital platform that tracks member data, manages loan lifecycles, and generates comprehensive financial reports. The platform maintains the community-focused values that define Ugandan Saccos while providing transparency, efficiency, and scalability.

## 🎯 Project Goals

- **Digitize SACCO Operations**: Transform traditional cooperative banking from manual processes to digital workflows
- **Enhance Member Experience**: Provide transparent access to account information and loan status
- **Improve Financial Management**: Enable data-driven decision making with real-time analytics
- **Ensure Compliance**: Maintain proper KYC documentation and regulatory reporting
- **Scale Operations**: Support SACCO growth with efficient member and loan management

## 🚀 Key Features

### Member Management
- Complete member registration with KYC verification
- Next-of-kin information and document storage
- Member profile management and status tracking
- Search and filtering capabilities

### Loan Management
- End-to-end loan processing from application to repayment
- Automated payment calculations and schedules
- Loan status tracking and approval workflows
- Risk assessment and portfolio analysis

### Savings & Transactions
- Multi-account savings management (Voluntary, Fixed, Shares)
- Deposit and withdrawal processing
- Transaction history and account balance tracking
- Payment method integration

### Reports & Analytics
- Real-time financial dashboards
- Portfolio performance metrics
- Member growth analytics
- Exportable reports for compliance

### Additional Features
- Mobile-responsive design optimized for all devices
- Dark/light theme support
- Role-based access control
- WhatsApp integration for customer support

## 👥 User Types

- **SACCO Manager**: Strategic oversight with comprehensive analytics and reporting
- **Loan Officer**: Day-to-day loan processing and member relationship management
- **Treasurer/Auditor**: Financial reporting, compliance tracking, and audit trails
- **SACCO Member**: Self-service portal for account information and loan applications

## 🛠 Technical Stack

### Frontend
- **Framework**: Next.js 14.2.25 with App Router
- **Language**: TypeScript 5
- **Runtime**: React 19
- **Styling**: Tailwind CSS 4.1.9 with custom design system
- **UI Components**: Radix UI primitives with shadcn/ui
- **Icons**: Lucide React
- **Fonts**: Geist Sans & Mono

### Form Handling & Validation
- **Form Management**: React Hook Form
- **Validation**: Zod schema validation
- **Date Handling**: date-fns, react-day-picker

### Data Visualization
- **Charts**: Recharts for analytics dashboards
- **Progress Indicators**: Custom progress components

### State Management
- **Client State**: React hooks and context
- **Server State**: Next.js server components and actions
- **Theme Management**: next-themes for dark/light mode

### Backend & Database
- **Server Actions**: Next.js server actions for form processing
- **Email Integration**: Mailgun API for contact forms
- **Mock Data**: Comprehensive mock data for development

### Notifications & UX
- **Toast Notifications**: Sonner
- **Loading States**: Custom loading components
- **Error Handling**: Comprehensive error boundaries

### Development Tools
- **Package Manager**: pnpm
- **Linting**: ESLint with Next.js configuration
- **Type Safety**: Strict TypeScript configuration
- **Styling Utilities**: clsx, tailwind-merge, class-variance-authority

## 📁 Project Structure

\`\`\`
sente-loan/
├── app/                          # Next.js App Router
│   ├── (auth)/                  # Authentication pages
│   │   ├── login/
│   │   └── register/
│   ├── dashboard/               # Main dashboard
│   ├── members/                 # Member management
│   │   ├── [id]/               # Member details
│   │   └── new/                # Member registration
│   ├── loans/                   # Loan management
│   │   ├── [id]/               # Loan details
│   │   └── new/                # Loan application
│   ├── savings/                 # Savings management
│   │   └── [id]/               # Account details
│   ├── reports/                 # Analytics & reports
│   ├── settings/                # System settings
│   ├── contact/                 # Contact page
│   ├── about/                   # About page
│   ├── privacy/                 # Privacy policy
│   ├── client-portal/           # Member self-service portal
│   ├── client-login/            # Member authentication
│   ├── admin/                   # Admin management
│   ├── admin-login/             # Admin authentication
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Landing page
├── components/                   # React components
│   ├── ui/                      # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── form.tsx
│   │   ├── input.tsx
│   │   ├── table.tsx
│   │   └── ...
│   ├── dashboard-header.tsx     # Dashboard navigation
│   ├── dashboard-sidebar.tsx    # Sidebar navigation
│   ├── member-registration-form.tsx
│   ├── loan-application-form.tsx
│   ├── transaction-form.tsx
│   └── ...
├── lib/                         # Utilities & data
│   ├── mock-data.ts            # Development data
│   ├── send-contact-email.ts   # Email utilities
│   └── utils.ts                # Helper functions
├── hooks/                       # Custom React hooks
│   ├── use-mobile.ts
│   └── use-toast.ts
├── public/                      # Static assets
│   ├── images/
│   └── ...
├── styles/                      # Additional styles
├── components.json              # shadcn/ui configuration
├── next.config.mjs             # Next.js configuration
├── package.json                # Dependencies
├── postcss.config.mjs          # PostCSS configuration
├── tailwind.config.js          # Tailwind configuration
└── tsconfig.json               # TypeScript configuration
\`\`\`

## 🎨 Design System

### Brand Colors
- **Primary**: Navy Blue (#1A2F5B) - Trust and stability
- **Accent**: Warm Orange (#F08C2B) - Energy and approachability
- **Neutral**: Charcoal Gray (#4A4A4A) - Professional text
- **Background**: Light Gray (#F5F5F5) - Clean surfaces

### Typography
- **Primary Font**: Inter (Google Fonts)
- **Fallback**: ui-sans-serif, system-ui, sans-serif
- **Scale**: Responsive typography with mobile-first approach

### Component Patterns
- **Border Radius**: 8px for consistency
- **Shadows**: Subtle elevation with shadow-sm
- **Focus States**: Navy blue ring indicators
- **Spacing**: Consistent Tailwind spacing scale

## 🚀 Development Practices

### Package Management
- **pnpm**: Fast, disk space efficient package manager
- **Lock File**: pnpm-lock.yaml for consistent installs

### Code Quality
- **TypeScript**: Strict type checking enabled
- **ESLint**: Next.js recommended configuration
- **Component Architecture**: Modular, reusable components
- **File Organization**: Feature-based folder structure

### Styling Approach
- **Utility-First**: Tailwind CSS for rapid development
- **Component Variants**: Class Variance Authority for type-safe styling
- **Design Tokens**: CSS custom properties for theming
- **Responsive Design**: Mobile-first breakpoint system

### State Management
- **Server Components**: Leverage Next.js server-side rendering
- **Client State**: React hooks for local component state
- **Form State**: React Hook Form for complex forms
- **Theme State**: next-themes for user preferences

## 🌍 Localization & Accessibility

- **Language**: English (with consideration for Ugandan context)
- **Currency**: Uganda Shillings (UGX)
- **Date Format**: DD/MM/YYYY (configurable)
- **Accessibility**: WCAG AA compliant with proper ARIA labels
- **Mobile Support**: Responsive design for all screen sizes

## 📧 Contact & Support

- **Email**: support@senteguide.com
- **Phone**: +256 787 624 334
- **WhatsApp**: Integrated chat support
- **Location**: Kavuma Drive, Plot 19, New Nsasa Estate, Kampala, Uganda

## 🔒 Security & Compliance

- **Data Protection**: Secure handling of sensitive financial information
- **KYC Compliance**: Proper documentation and verification workflows
- **Role-Based Access**: Appropriate permissions for different user types
- **Audit Trails**: Comprehensive logging for financial transactions

---

**Built with ❤️ for Ugandan SACCOs**

*Empowering financial cooperatives through technology while preserving community values.*
