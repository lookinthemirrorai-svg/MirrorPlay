# Mirror Play Design Guidelines

## Design Approach

**System Selected**: Custom wellness-focused design drawing inspiration from Headspace's calming interface + Duolingo's encouraging gamification + Linear's clean typography.

**Core Principles**:

- Emotional safety through soft, non-judgmental visuals
- Progress celebration without stress
- Clarity over decoration
- Breathing room for reflection

---

## Typography

**Font Stack**:

- Primary: Inter (Google Fonts) - clean, approachable sans-serif
- Weights: 400 (body), 500 (emphasis), 600 (headings)

**Hierarchy**:

- H1 (App Title): 32px/40px, weight 600, Charcoal
- H2 (Section Headers): 24px/32px, weight 600, Charcoal
- H3 (Card Titles): 18px/24px, weight 500, Charcoal
- Body: 16px/24px, weight 400, Charcoal at 90% opacity
- Small Text (metadata): 14px/20px, weight 400, Charcoal at 60% opacity
- Button Text: 16px, weight 500

---

## Layout System

**Spacing Units**: Use Tailwind units of 2, 3, 4, 6, 8, 12, 16, 20 for consistent rhythm

- Component padding: p-4 to p-6
- Section gaps: gap-4 or gap-6
- Page margins: p-5 (mobile), p-8 (desktop)
- Card spacing: mt-4 between stacked cards

**Container Strategy**:

- Max width: 1200px centered
- Responsive breakpoints: sm (640px), md (768px), lg (1024px)
- Single column on mobile, 2-column grid on desktop for side-by-side sections

---

## Color Palette Application

**Backgrounds**:

- Page background: Soft Ivory (#F8F6F2)
- Card backgrounds: Pure white (#FFFFFF)
- Subtle section dividers: Sandstone (#D8CBB0) at 20% opacity

**Borders & Accents**:

- Card borders: 1px solid Warm Gray (#B0A8A0)
- Focus states: Lavender (#C4B8D3)
- Dividers: Warm Gray at 30% opacity

**Interactive Elements**:

- Primary CTA: Warm Gray (#B0A8A0) background, Soft Ivory text
- Secondary actions: Charcoal (#2B2B2B) background, Soft Ivory text
- Disabled states: Sandstone with reduced opacity

**Tone Indicators**:

- Calm: Soft green tint (#A8D4B8)
- Curious: Warm orange tint (#E8BF9A)
- Neutral: Lavender (#C4B8D3)
- Defensive: Coral tint (#E8B4A8)
- Tense: Muted red tint (#D4A8A8)

---

## Component Library

**Cards**:

- Border radius: 12px
- Border: 1px solid Warm Gray
- Padding: 16px to 20px
- Shadow: 0 2px 8px rgba(43, 43, 43, 0.06)
- Background: white

**Buttons**:

- Border radius: 10px
- Padding: 10px 16px (compact), 12px 20px (standard)
- No border, solid background
- Transition: all 0.2s ease
- Hover: Slight opacity reduction (90%)

**Input Fields**:

- Border radius: 12px
- Border: 1px solid Warm Gray
- Padding: 12px
- Background: Soft Ivory
- Focus: Lavender border, no outline

**Progress Meter**:

- Container: Sandstone background, 12px border radius, 4px padding
- Fill bar: Warm Gray, 8px border radius, smooth width transition (0.3s)
- Height: 12px
- Label below: 12px text, 70% opacity

**Badge/Streak Indicators**:

- Small rounded pills (full border radius)
- Lavender background for achievements
- Charcoal text, 14px
- Padding: 4px 10px

**Lists**:

- Recent sessions: Ordered list with timestamp + tone label
- Subtle line separators (Warm Gray at 20% opacity)
- 8px gap between items

---

## Layout Patterns

**Home Screen**:

- Centered title and description at top
- Large prompt card with gentle border
- Textarea with generous height (120px minimum)
- Button row with 8px gap
- Results card appears below with smooth entry
- Two-column grid (Recent Sessions | Leaderboard) on desktop, stacked on mobile

**Challenge Flow**:

- Prompt displayed prominently in card
- Input area with character count indicator (if needed)
- Feedback meter appears inline during analysis
- Smooth transitions between states

**Results Display**:

- Tone label and score at top
- Visual meter representation
- Bullet list of actionable tips (not numbered)
- Metadata (version, mock indicator) in subtle small text

---

## Background & Atmosphere

**Mirror Background**:

- Large oval mirror element centered in viewport
- Pinkish-purple gradient (Philips Hue inspired): #E879F9 to #C084FC
- Positioned behind content (z-index: 0)
- Subtle animations:
  - Gentle pulse (8s cycle, scale 1.0 → 1.05)
  - Soft glow effect (6s cycle)
  - Ambient floating particles
- Opacity: 15-25% for subtle presence
- Blur: 60-100px for soft edges
- Purpose: Creates calming, reflective atmosphere for avatar interactions

## Animation & Transitions

**Ambient Motion**:

- Mirror pulse animation: 8s ease-in-out infinite
- Glow breathing effect: 6s ease-in-out infinite
- Floating particles: 7-9s cycles with varied timing
- All background animations are subtle and calming

**Interactive Transitions**:

- Meter fill: 0.3s width transition
- Button states: 0.2s opacity/transform
- Card entry: Simple fade-in (0.2s)
- Input focus: Border color 0.15s

---

## Accessibility

- Minimum contrast ratio: 4.5:1 for body text
- Touch targets: Minimum 44px height
- Focus indicators: Lavender 2px border
- Clear visual hierarchy through size and weight
- Generous line-height for readability (1.5 minimum)

---

## Images

**No hero image required** - this is a productivity/wellness app, not a marketing page. Interface is typography and component-driven.

If profile/achievement badges need icons in future: Use simple line icons from Heroicons (outline style) in Charcoal color.
