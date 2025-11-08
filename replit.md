# Mirror Play - Emotional Intelligence Practice

## Overview

Mirror Play is a web application designed to help users build self-awareness and communication skills through daily tone challenges with AI-powered feedback. Users respond to communication prompts, receive instant tone analysis from OpenAI's GPT-5, and track their progress through gamification features including streaks, points, and achievement badges. The application focuses on emotional safety through a calming, wellness-focused design inspired by Headspace and Duolingo.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**

- React 18+ with TypeScript using Vite as the build tool
- Single-page application (SPA) with client-side routing via Wouter
- Component-based architecture using functional components with hooks

**UI Components & Styling**

- Shadcn UI component library (New York style variant) built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens matching wellness-focused brand guidelines
- Framer Motion for animations and transitions
- Custom color palette: Soft Ivory backgrounds, Warm/Sandstone accents, Charcoal text
- Inter font family from Google Fonts (weights: 400, 500, 600)

**State Management**

- TanStack Query (React Query) for server state management and API caching
- Local React state (useState) for UI state
- Custom query client configuration with infinite stale time and disabled auto-refetch

**Key Features**

- 150-question bank across 8 categories (workplace, relationships, boundaries, empathy, negotiation, apologies, feedback, needs) with random rotation on reload
- Dual-mode practice system: Text mode (read prompts silently) vs Avatar mode (hear prompts spoken by animated avatar)
- Realistic human avatar (SVG-based) with three animation states:
  - Idle: Breathing animation, periodic blinking
  - Speaking: Lip-sync with 4 mouth shapes synchronized to TTS playback
  - Listening: Wider eyes, head tilt, pulsing indicator during voice recording
  - Design: Realistic facial features with proper anatomy (eyes with iris/pupils, eyebrows, nose, detailed mouth), warm approachable skin tones, hair with front/back layers, realistic shading and gradients
- **Avatar Customization (Future Feature - Currently Inactive):**
  - Prompt-based AI avatar generation: Describe desired appearance in text
  - Selfie upload: Create avatar from personal photo (CLIENT-SIDE PROCESSING ONLY)
  - Manual customization: Skin tone, hair color/style, eye color options
  - Feature flag: AVATAR_CUSTOMIZATION_ENABLED = false (not yet activated)
  - **Privacy & Security Architecture:**
    - All avatar data stored in localStorage only (never uploaded to servers)
    - Selfie processing happens 100% client-side (no photo uploads)
    - Triple validation on image uploads: file type check, 5MB size limit, validateImageData()
    - No avatar sharing functionality (prevents misuse of real person likenesses)
    - User can delete all avatar data at any time
    - Feature-flag protection prevents premature activation
- Real-time tone analysis with visual feedback (ProgressMeter component)
- Multimodal vocal analysis: pitch tracking (Hz), volume monitoring (dB), speaking rate calculation (WPM)
- Web Audio API integration for acoustic feature extraction
- Speech Recognition API for voice-to-text transcription
- Voice activity animations: pulsing rings around microphone button during active speech
- Device metadata collection: captures browser, microphone, sample rate, echo cancellation, noise suppression
- Confidence scoring: assesses recording quality based on device capabilities (0-1 score with high/medium/low levels)
- Comprehensive vocal coaching system:
  - Technical measurements (Hz, dB, WPM) analyzed by AI in background but hidden from users
  - User-facing feedback uses natural language: "elevated pitch", "soft volume", "fast pace"
  - GPT-5 receives qualitative vocal descriptors for holistic communication analysis
  - ResultsCard displays vocal feedback without numeric targets
- Context-aware tone analysis:
  - GPT-5 receives the communication prompt for scenario-specific feedback
  - Each analysis provides 2-3 example responses showing different effective communication approaches
  - Examples demonstrate multiple acceptable styles (assertive, empathetic, diplomatic)
  - Tailored feedback based on specific scenario requirements
- **Gamification System (Complete):**
  - **Mood Wheel**: 8 rotating challenge categories with 150+ prompts (workplace, relationships, boundaries, empathy, negotiation, apologies, feedback, needs)
  - **Daily Challenges**: Date-seeded rotation ensures different challenge each day across categories (exclusive bounds: workplace <18, relationships <35, etc.)
  - **XP/Level Progression**: Formula 100\*level^1.5 rounded to nearest 50 (generates 12-50 PP daily check-in rewards)
  - **Badge System**: 7 level-based achievements unlocking at levels 1, 3, 5, 10, 20, 50, 100 (each awards 25 PP)
  - **Streak Rewards**: Daily check-ins award 12-50 PP (increases with streak), milestone bonuses at 3/7/30/100 days (50/100/500/1000 PP)
  - **Practice Rewards**: 10 PP base + performance bonuses (5/10/20 PP for scores 70/80/90+) + first practice bonus (25 PP one-time) + personal record bonus (15 PP when beating previous best)
  - **Improvement Deltas**: Real-time before/after score comparisons showing percentage improvements
  - **Best Moments**: Heart icon favorites system with dedicated gallery page at /best-moments
  - **Peace Points Economy**: Comprehensive earning (practice/streaks/badges/milestones) and spending (gifts) with wallet/ledger tracking
  - **Gift Effects System**: 4 gift types with real in-app effects
    - Encouragement (50 PP): Gives receiver +25 PP bonus
    - Affirmation (100 PP): Awards "affirmed" badge
    - Growth Boost (200 PP): 2x PP multiplier for next 3 sessions
    - Reflection Gem (150 PP): Unlocks premium prompts for 24 hours
  - **Subscription Tiers**: 3-tier monetization (Free/Peace+/Pro Mind)
    - Free: 3 practices/day, 1 gift/day, 1x PP multiplier
    - Peace+ ($4.99/mo): Unlimited practices, 5 gifts/day, 1.5x PP multiplier
    - Pro Mind ($9.99/mo): Unlimited practices/gifts, 2x PP multiplier, premium features
- Flying points animation: earned points fly in from random screen edges with curved trajectory, smash into total with particle burst, then count up slot machine-style using spring physics
- Session history with recent practice view
- Responsive design with mobile-first approach (breakpoints: 640px, 768px, 1024px)
- Forced dark mode for minimal luxury aesthetic with pinkish-purple oval mirror background (Philips Hue inspired)

### Backend Architecture

**Server Framework**

- Express.js server with TypeScript
- Development mode uses Vite middleware for HMR
- Production mode serves static built files

**API Endpoints**

- `POST /api/analyze` - Analyzes text for emotional tone + saves vocal metrics
  - Accepts: { text, prompt?, vocalMetrics?: { avgPitch, avgVolume, speakingRate, ... } }
  - Returns: { session, result (includes exampleResponses), newBadges, vocalMetrics }
- `GET /api/sessions?limit=N` - Retrieve recent practice sessions
- `GET /api/progress` - Get user gamification stats
- `POST /api/tts` - Generate speech from text via OpenAI TTS
- Anonymous user support (default userId: "anonymous")

**Data Flow**

1. User records voice response to daily prompt
2. Web Audio API analyzes pitch (Hz), volume (dB), speaking rate (WPM)
3. Speech Recognition API transcribes audio to text
4. Device metadata collected (browser, mic label, sample rate, audio processing settings)
5. Confidence score calculated based on device quality assessment
6. Frontend sends text + prompt + vocal metrics (including device info and confidence score) to POST /api/analyze
7. Backend converts vocal metrics to qualitative descriptors (elevated/moderate/low pitch, etc.)
8. Backend calls OpenAI GPT-5 API with scenario context and qualitative vocal feedback
9. GPT-5 returns tone analysis with 2-3 scenario-specific example responses
10. Session, vocal metrics, and example responses stored in database
11. User progress updated (streak, points, badges)
12. Results returned to frontend with natural language vocal feedback, example responses, and new badges earned

### Data Storage

**ORM & Database**

- Drizzle ORM for type-safe database operations
- PostgreSQL database (configured via DATABASE_URL environment variable)
- Neon Serverless driver for PostgreSQL connections

**Schema Design**
Seven main tables:

1. **users** - User authentication (id, username, password)
2. **sessions** - Practice session records (id, userId, text, tone, score, tips, prompt?, exampleResponses, isFavorite, createdAt)
   - prompt: nullable text storing the communication scenario
   - exampleResponses: array of scenario-specific example responses generated by GPT-5
   - isFavorite: boolean for "Best Moments" feature
3. **userProgress** - Gamification data with daily limits tracking
   - Core fields: id, userId, currentStreak, bestStreak, totalPractices, totalPoints, level, badges, lastPracticeDate
   - Daily limits: dailyPracticeCount, lastPracticeReset, dailyGiftsSent, lastGiftReset
   - Active boosts: activeBoosts (JSON) - tracks Growth Boost sessions remaining and Reflection Gem expiration
4. **vocalMetrics** - Vocal delivery analysis (id, sessionId, avgPitch, minPitch, maxPitch, pitchVariance, avgVolume, minVolume, maxVolume, speakingRate, deviceInfo, confidenceScore, createdAt)
   - Uses REAL types for floating-point precision
   - Foreign key constraint on sessionId (CASCADE delete)
   - Indexed on sessionId for efficient lookups
   - deviceInfo: JSON string with browser/microphone metadata for cross-device normalization
   - confidenceScore: 0-1 score based on device quality (sample rate, noise suppression, echo cancellation, device type)
5. **ledger** - Peace Points transaction history (id, userId, amount, reason, createdAt)
6. **gifts** - Social gifting system (id, senderId, receiverId, kind, message, costPP, contextTag, createdAt)
7. **subscriptions** - Subscription tier management (id, userId, stripeSubId, tier, status, updatedAt)

**Data Persistence**

- DatabaseStorage class uses Drizzle ORM with PostgreSQL
- All data persists to Neon Serverless database
- Automatic foreign key cascades maintain referential integrity

### External Dependencies

**OpenAI Integration**

- GPT-5 model for tone analysis (latest model as of August 2025)
- Structured JSON responses for tone categorization
- Tone categories: calm, curious, neutral, defensive, tense, empathetic, assertive
- Scoring system: 0-100 scale for tone effectiveness
- Returns actionable tips for improving communication
- Receives scenario context (prompt) for tailored feedback
- Receives qualitative vocal descriptors (no Hz/dB/WPM numbers)
- Generates 2-3 scenario-specific example responses showing multiple effective approaches

**Third-Party UI Libraries**

- Radix UI primitives for accessible component patterns
- Embla Carousel for carousels
- Lucide React for icons
- React Hook Form with Zod validation
- date-fns for date formatting

**Authentication**

- Password-based authentication (schema defined, implementation may be minimal)
- Session management using connect-pg-simple for PostgreSQL session store

### Design System

**Core Principles**

- Emotional safety through non-judgmental visuals
- Progress celebration without stress
- Clarity over decoration
- Breathing room for reflection

**Layout System**

- Max container width: 1200px
- Consistent spacing units (Tailwind: 2, 3, 4, 6, 8, 12, 16, 20)
- Single column mobile, 2-column desktop layouts
- Component padding: p-4 to p-6
- Card-based UI with subtle borders and shadows

**Typography Hierarchy**

- H1 (App Title): 32px/40px, weight 600
- H2 (Section Headers): 24px/32px, weight 600
- H3 (Card Titles): 18px/24px, weight 500
- Body: 16px/24px, weight 400
- Small Text: 14px/20px, weight 400

**Color Tokens**

- Background: Soft Ivory (#F8F6F2)
- Cards: Pure white (#FFFFFF)
- Primary: Warm (#B0A8A0)
- Accent: Sandstone (#D8CBB0)
- Text: Charcoal (#2B2B2B)
- Special: Lavender (#C4B8D3)
