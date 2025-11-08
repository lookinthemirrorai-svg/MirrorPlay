# MIRROR_PLAY_BUILD_GUIDE

This repo is a ready-to-import scaffold for Replit. It includes the Mirror Play spec, folders, and starter code for API + Expo.
Follow the steps in this guide to run the API first, then connect the mobile app.

## Stack

- Mobile: Expo React Native
- API: Node + Express + Prisma (Postgres/Supabase)
- Payments: Stripe
- Push: FCM/APNs

## Env (add in Replit Secrets)

Mobile

- EXPO_PUBLIC_API_URL
- EXPO_PUBLIC_STRIPE_PK
- SENTRY_DSN

API

- DATABASE_URL
- SUPABASE_JWT_SECRET
- STRIPE_SK
- STRIPE_WEBHOOK_SECRET

Push

- FIREBASE_SERVER_KEY
- APNS_KEY
- APNS_TEAM_ID
- APNS_KEY_ID

Feature flags

- FF_MOOD_WHEEL, FF_CIRCLES, FF_DUET, FF_SEASONS (true/false)

## Services/API — Run locally

1. `cd services/api`
2. `npm i`
3. `npx prisma migrate dev`
4. `npm run dev`

## Mobile — Run after API is up

1. `cd apps/mobile`
2. `npm i`
3. Set EXPO_PUBLIC_API_URL to the API URL (Replit or local)
4. `npx expo start`

## Milestones

- Week1: Auth + Streaks + Wallet + Stripe sandbox
- Week2: Mood Wheel + Submissions + XP/PP rewards
- Week3: Gifts + Circles + Leaderboard + Duet
- Week4: Paywall + Push + Seasons + QA

See inline TODOs in source for acceptance criteria.
