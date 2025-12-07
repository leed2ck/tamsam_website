# 탐쌤 (Tam Sam) - AI-Powered Korean Social Studies Learning Platform

## Overview

탐쌤 is an educational web application designed for Korean high school students preparing for the CSAT (수능) social studies examination. The platform delivers microlearning-style quiz experiences with AI-powered personalization, allowing students to practice during short breaks. The landing page showcases interactive quiz demonstrations and collects pre-registrations for the upcoming mobile app launch.

**Core Purpose**: Bridge the gap between traditional exam preparation and modern micro-learning patterns by providing bite-sized, personalized social studies practice sessions.

**Key Features**:
- Interactive quiz demonstrations (OX true/false format)
- Subject-specific problem sets (윤리와사상, 생활과윤리, 사회문화)
- Rich material rendering (tables, conversations, charts, text boxes)
- Pre-registration system for mobile app waitlist
- Korean-optimized typography and UX
- App Store and Google Play download links (placeholder URLs)
- Social sharing (Kakao Story, Facebook, Instagram/clipboard copy)
- Admin dashboard for viewing pre-registrations (/admin)
- Google Analytics 4 integration with conversion tracking

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework Stack**:
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server for fast HMR
- **Wouter** for lightweight client-side routing (single-page application)
- **Framer Motion** for smooth animations and transitions

**UI Component Strategy**:
- **shadcn/ui** component library built on Radix UI primitives
- Customized "new-york" style with Korean typography (Pretendard font family)
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for theme consistency (primary color: #277EEE blue)

**State Management**:
- **TanStack Query (React Query)** for server state management
- Optimistic updates disabled (`refetchOnWindowFocus: false`)
- Custom query client with credential-based authentication support

**Design System**:
- Custom color palette based on HSL values for light mode
- Pretendard Variable font for optimal Korean character rendering
- Spacing system using Tailwind's 4px-based scale
- Responsive breakpoints with mobile-first approach (768px mobile breakpoint)

### Backend Architecture

**Server Framework**:
- **Express.js** with TypeScript for API endpoints
- HTTP server creation via Node's native `http` module
- Static file serving for production builds

**API Design**:
- RESTful endpoints under `/api` namespace
- `/api/quiz/:subject` - Fetch problems by subject with count parameter
- `/api/preregister` - Email collection for pre-launch waitlist
- Custom logging middleware with formatted timestamps

**Data Layer**:
- **Drizzle ORM** configured for PostgreSQL dialect
- Schema-first approach with type inference
- CSV-based problem data loading for initial development
- Zod schemas for runtime validation (drizzle-zod integration)

**Problem Data Structure**:
- Support for multiple question types: `OXText`, `OXImage`, `ChoiceText`, `ChoiceImage`
- Polymorphic material system using discriminated unions:
  - `text_box` - Long-form passages
  - `conversation` - Speaker-based dialogue
  - `table` - Tabular data with headers/rows
  - `chart` - Data visualization metadata
  - `image` - Supplementary visuals

### Database Schema

**Tables**:
1. **users** - User authentication (currently minimal schema)
   - id (UUID primary key)
   - username (unique)
   - password (hashed)

2. **preregistrations** - Email waitlist
   - id (UUID primary key)
   - email (unique, validated)
   - createdAt (timestamp)

3. **problems** - Quiz content (CSV-sourced, not yet in DB)
   - Stored in CSV format: `subjectId`, `unitId`, `kind`, question text, choices, answer, explanation, material data

**Migration Strategy**:
- Drizzle Kit for schema migrations (`migrations/` directory)
- `db:push` script for quick development iteration
- PostgreSQL connection via `DATABASE_URL` environment variable

### External Dependencies

**Third-Party Services**:
- **PostgreSQL Database** - Primary data store (expected to be provisioned via DATABASE_URL)
- **CDN** - Pretendard font served from jsdelivr CDN
- **Session Store** - connect-pg-simple for PostgreSQL-backed sessions (configured but not fully implemented)

**UI Libraries**:
- **Radix UI** - Headless component primitives (@radix-ui/react-*)
- **Lucide React** - Icon system
- **Embla Carousel** - Carousel/slider functionality
- **cmdk** - Command palette component

**Validation & Typing**:
- **Zod** - Runtime schema validation
- **zod-validation-error** - User-friendly error messages

**Build Tools**:
- **esbuild** - Server-side bundling with dependency allowlist
- **PostCSS** with Autoprefixer - CSS processing
- **TypeScript** - Type checking across client/server/shared code

**Development Tools**:
- **Replit-specific plugins**:
  - `@replit/vite-plugin-runtime-error-modal` - Development error overlay
  - `@replit/vite-plugin-cartographer` - Code navigation
  - `@replit/vite-plugin-dev-banner` - Development mode indicator

**Utility Libraries**:
- **date-fns** - Date formatting and manipulation
- **clsx** + **tailwind-merge** - Conditional className composition
- **class-variance-authority** - Component variant management

**Note**: The attached assets suggest a React Native mobile app exists separately with similar problem rendering logic, indicating this web app serves as a marketing/demo landing page before the mobile launch.