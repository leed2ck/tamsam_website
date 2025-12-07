# Design Guidelines: 탐쌤 Landing Page

## Design Approach

**Reference-Based Approach**: Drawing inspiration from modern EdTech platforms (Duolingo, Khan Academy) and productivity tools (Notion, Linear) to create a clean, trustworthy, and engaging educational experience.

**Core Principles**:
- Academic clarity meets modern digital design
- Interactive demonstration as primary conversion driver
- Trust-building through clean, professional aesthetics
- Friction-free path from interest to app installation

---

## Typography

**Font Families**:
- Primary: 'Pretendard', -apple-system, sans-serif (Korean optimized)
- Fallback: system-ui, sans-serif

**Hierarchy**:
- H1 (Hero): 48px/56px bold (mobile: 32px/40px)
- H2 (Section titles): 36px/44px bold (mobile: 28px/36px)
- H3 (Subsections): 24px/32px semibold (mobile: 20px/28px)
- Body large: 18px/28px regular (mobile: 16px/24px)
- Body: 16px/24px regular (mobile: 15px/22px)
- Small: 14px/20px regular (mobile: 13px/18px)
- Button text: 16px/24px medium

---

## Layout System

**Spacing Units**: Use Tailwind spacing - primarily 4, 6, 8, 12, 16, 20, 24, 32 for consistency

**Container Structure**:
- Max-width: 1200px for content sections
- Section padding: py-20 (desktop), py-12 (mobile)
- Grid layouts: 12-column system with gap-8 (desktop), gap-6 (mobile)

**Viewport Strategy**:
- Hero: 85vh minimum, naturally flowing content
- Content sections: Natural height based on content
- Quiz section: Maintains card aspect ratio, not forced viewport

---

## Component Library

### Navigation
- Fixed top navigation: 64px height
- Logo left, CTA button right
- Transparent over hero, white background on scroll
- Mobile: Hamburger menu

### Hero Section
- Background: Gradient from white to light blue (#F0F7FF)
- Logo: 120px width (mobile: 80px)
- Headline + subheadline + primary CTA
- Supporting visual: Abstract illustration of mobile app interface or AI concept (right side on desktop, below text on mobile)

### Problem Statement Cards
- 2-column grid (desktop), single column (mobile)
- Cards with subtle shadow, rounded corners (12px)
- Icon + title + description format
- Contrast before/after states

### Interactive Quiz Section
**Subject Selection**:
- 3 large cards in row (desktop), stacked (mobile)
- Card size: Equal width, 200px height
- Hover state: Slight elevation, border highlight
- Selected state: Blue border, filled background

**Quiz Interface** (based on uploaded code):
- Card-based design: White background, 16px border radius, shadow-lg
- Progress indicator: Top of card showing question N/Total
- Material renderer: Tables/conversations/charts styled as per MaterialRenderer.tsx
- Question text: Center-aligned, generous spacing
- O/X Buttons: Side-by-side, 164px × 163px each with 16px gap
- Choice buttons: Stacked, full-width, 56px height, 12px gap
- Correct feedback: Blue (#277EEE) with light blue background (#E9F2FD)
- Incorrect feedback: Red (#FF415B) with light red background (#FFECF0)
- Explanation sheet: Bottom sheet sliding up, 60% viewport max height

### AI Diagnosis Preview
- Horizontal bar chart showing unit accuracy percentages
- Color coding: Green (>80%), Yellow (60-80%), Red (<60%)
- TOP3 weakness badges: Rounded pills with icons
- AI comment box: Light blue background, robot icon

### Solution Features
- 4-card grid (2×2 desktop, single column mobile)
- Each card: Icon (64px), title, description, subtle hover lift effect
- Icons use brand blue color

### CTA Section
- Full-width colored background (gradient blue)
- White text, centered content
- Email input + submit button inline (desktop), stacked (mobile)
- Input: 400px max-width, 48px height, rounded-lg
- Button: Primary blue, white text, 48px height

### Footer
- Dark background (#1A1A1A)
- 3-column layout (desktop): Brand info, quick links, contact
- Social icons, copyright text
- Mobile: Stacked single column

---

## Visual Elements

### Color Palette (No specific color assignment yet)
- Brand primary: #277EEE
- Success: #10B981
- Warning: #F59E0B
- Error: #FF415B
- Neutral grays: #F9FAFB, #E5E7EB, #6B7280, #1F2937

### Shadows
- Card: 0 1px 3px rgba(0,0,0,0.1)
- Card hover: 0 4px 12px rgba(39,126,238,0.15)
- Modal: 0 10px 40px rgba(0,0,0,0.2)

### Border Radius
- Small: 8px (buttons, inputs)
- Medium: 12px (cards)
- Large: 16px (quiz card, modals)

---

## Animations

**Minimal, purposeful only**:
- Fade-in on scroll: Section reveals (300ms ease-out)
- Quiz card transitions: Slide up explanation sheet (300ms)
- Button hover: Subtle scale (1.02) and shadow
- Success/error feedback: Quick pulse animation (200ms)

---

## Images

**Hero Section**: Abstract geometric illustration showing smartphone with quiz interface + AI brain/network visualization (right side). Modern, clean style matching brand colors. Size: 600×500px (desktop).

**Problem Cards**: Small icons (64×64px) representing clock/time, frustrated student, inefficient learning.

**Solution Cards**: Custom icons (64×64px) for: microlearning, AI recommendation, practice tests, mobile UX.

**Quiz Demo**: Screenshots/mockups of actual app interface embedded in device frames (optional enhancement).

---

## Responsive Breakpoints

- Mobile: < 640px (single column, stacked elements)
- Tablet: 640-1024px (2-column grids where applicable)
- Desktop: > 1024px (full multi-column layouts)

**Mobile Priorities**:
- Quiz cards take 90% width with comfortable tap targets (minimum 48px height for buttons)
- Subject selection cards stack vertically with full width
- CTA buttons always visible and prominent

---

## Accessibility

- Minimum contrast ratio 4.5:1 for body text
- Interactive elements minimum 44×44px touch target
- Focus states: 2px blue outline offset 2px
- Screen reader labels for all interactive elements
- Semantic HTML structure (nav, main, section, article)