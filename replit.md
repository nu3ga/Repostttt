# NeuroTrivia: AI Pursuit

## Overview

NeuroTrivia is a Latvian-language, mobile-optimized AI-powered trivia game with a cyberpunk/futuristic aesthetic. The application features multiple game modes, AI-generated questions using Google's Gemini API, text-to-speech functionality for an AI host, and immersive visual effects including glassmorphism, neon glows, and dynamic animations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with hot module replacement
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React useState/useRef for local state, TanStack Query for server state
- **Styling**: Tailwind CSS with custom cyberpunk theme (neon colors, glassmorphism effects)
- **UI Components**: shadcn/ui component library built on Radix UI primitives

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript compiled with tsx for development, esbuild for production
- **API Pattern**: RESTful endpoints under `/api/` prefix
- **Static Serving**: Express serves built client assets in production

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` contains database table definitions
- **Migrations**: Managed via drizzle-kit with migrations stored in `/migrations`
- **Current Storage**: MemStorage class for in-memory user storage (can be extended to PostgreSQL)

### AI Integration
- **Question Generation**: Google Gemini API (`@google/genai`) generates trivia questions dynamically
- **Text-to-Speech**: Browser-native Web Speech API with custom TTSHost class for AI host voice
- **Visual Feedback**: Audio visualizer component syncs with speech output

### Game Structure
- **Screen States**: HOME, LOBBY, GAME, RESULTS, LEADERBOARD
- **Game Modes**: CLASSIC, SPEED, SURVIVAL, THEMED
- **Question Types**: TEXT, IMAGE_CLUE, IMAGE_OPTIONS, MAP
- **Fallback Data**: NEURAL_DATABASE contains pre-built questions in Latvian as backup

### Design System
- **Fonts**: Orbitron (display), Rajdhani (technical), Inter (body)
- **Color Palette**: Neon blue (#00f3ff), purple (#bc13fe), pink (#ff0055), green (#0aff0a)
- **Effects**: Glassmorphism panels, text glow effects, 3D card transforms, animated backgrounds

## External Dependencies

### APIs and Services
- **Google Gemini API**: AI-powered question generation (requires `GEMINI_API_KEY` environment variable)
- **PostgreSQL**: Database storage (requires `DATABASE_URL` environment variable)

### Key NPM Packages
- **@google/genai**: Google's generative AI SDK for question generation
- **drizzle-orm / drizzle-kit**: Database ORM and migration tooling
- **@tanstack/react-query**: Server state management and caching
- **canvas-confetti**: Victory celebration effects
- **Radix UI**: Accessible component primitives (dialog, dropdown, toast, etc.)
- **wouter**: Minimal React router

### Development Tools
- **Vite**: Frontend build tool with React plugin
- **tsx**: TypeScript execution for development server
- **esbuild**: Production bundling for server code
- **Tailwind CSS**: Utility-first CSS framework with custom configuration