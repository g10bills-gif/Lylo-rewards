# Design Guidelines: Lylo Wellness Rewards Mobile App

## Architecture Decisions

### Authentication
**Auth Required** - The app involves user accounts, points tracking, purchases, and social features.

**Implementation:**
- **Primary:** Apple Sign-In (iOS required) and Google Sign-In
- **Secondary:** Email/password for users who prefer traditional auth
- Onboarding flow (3 screens):
  1. Welcome screen with app value proposition
  2. Goal selection (bulking, weight loss, detox, anti-aging, general wellness)
  3. Auth screen with SSO buttons and email option
- Profile includes:
  - User avatar (generate 4 nature-themed preset avatars: leaf, mountain, sun, water drop in earthy colors)
  - Display name
  - Points balance (prominent)
  - Wellness streak counter
  - Settings access
- Account management:
  - Log out (Settings > Account > Log Out with confirmation)
  - Delete account (Settings > Account > Delete Account with double confirmation)
  - Privacy policy & terms of service links

### Navigation
**Tab Navigation** (5 tabs with center action button)

1. **Home** - Daily wellness dashboard and personalized feed
2. **Shop** - Product catalog and marketplace
3. **Check-In** (CENTER, elevated FAB) - Core daily ritual logging action
4. **Community** - Social feed, shared journeys, problems/solutions
5. **Profile** - Points, achievements, settings

All screens use stack navigation for detail views.

## Screen Specifications

### 1. Home Screen
**Purpose:** Daily dashboard showing personalized wellness content, upcoming rituals, and quick actions

**Layout:**
- Header: Transparent, no title, right button for notifications
- Content: Scrollable
- Safe area insets: top: headerHeight + Spacing.xl, bottom: tabBarHeight + Spacing.xl

**Components:**
- Greeting card with user name and current wellness streak
- Points balance widget (tappable to view points history)
- Daily ritual checklist (stretching, supplements, nature walk) with checkboxes
- Recommended products carousel based on user goals
- Quick action cards for sharing, reviewing products
- Activity feed showing recent points earned

### 2. Shop Screen
**Purpose:** Browse and purchase wellness products with category filtering

**Layout:**
- Header: Default with search bar, title "Shop"
- Content: Scrollable grid list (2 columns)
- Safe area insets: top: Spacing.xl, bottom: tabBarHeight + Spacing.xl

**Components:**
- Horizontal scrolling category pills (All, Testosterone Boosters, Seamoss, Moringa, Anti-Aging, Detox)
- Product cards with:
  - Product image
  - Name and brief description
  - Price
  - Points reward badge
  - Star rating
- Tapping card navigates to Product Detail screen

### 3. Product Detail Screen (Modal Stack)
**Purpose:** View product information and complete purchase

**Layout:**
- Header: Custom with close button (X) left, share button right
- Content: Scrollable
- Footer: Sticky purchase button with drop shadow
- Safe area insets: top: headerHeight + Spacing.xl, bottom: insets.bottom + 80

**Components:**
- Hero image carousel
- Product name and price
- Points reward callout (prominent badge)
- Benefits list with icons
- Usage instructions
- Customer reviews section
- Related products carousel
- Floating "Add to Cart" button with price and points

### 4. Check-In Screen (Modal)
**Purpose:** Quick daily ritual logging - core action

**Layout:**
- Header: Custom transparent, title "Daily Check-In", close button left
- Content: Scrollable form
- Safe area insets: top: headerHeight + Spacing.xl, bottom: insets.bottom + Spacing.xl

**Components:**
- Today's date and streak indicator
- Ritual checklist:
  - Morning stretching (checkbox + timer button)
  - Supplements taken (multi-select with product icons)
  - Nature walk (checkbox + distance/time input)
  - Hydration tracker (water glass icons)
- Mood selector (5 emoji-free icons representing energy levels)
- Optional journal entry (text area)
- Points preview for completion
- Submit button (bottom of form) with success animation

### 5. Community Screen
**Purpose:** Social feed for sharing wellness journeys and solutions

**Layout:**
- Header: Default, title "Community", right button for create post (+)
- Content: Scrollable list
- Safe area insets: top: Spacing.xl, bottom: tabBarHeight + Spacing.xl

**Components:**
- Post cards with:
  - User avatar and name
  - Post type badge (Problem, Solution, Journey, Tip)
  - Text content
  - Optional image
  - Like count and comment count
  - Points earned indicator (if solution/tip)
- Pull to refresh
- Filter/sort options (Top, Recent, Following)

### 6. Profile Screen
**Purpose:** View points, achievements, and manage account

**Layout:**
- Header: Transparent, title "Profile", right button for settings (gear icon)
- Content: Scrollable
- Safe area insets: top: headerHeight + Spacing.xl, bottom: tabBarHeight + Spacing.xl

**Components:**
- Profile header:
  - Avatar (tappable to change)
  - Display name (tappable to edit)
  - Wellness streak and join date
- Points balance card (large, prominent)
- Achievement badges grid (earned badges in color, locked in grayscale)
- Activity history list (chronological, paginated)
- Quick links to Orders, Saved Products, Reviews

### 7. Settings Screen (Stack)
**Purpose:** App preferences and account management

**Layout:**
- Header: Default with back button, title "Settings"
- Content: Scrollable grouped list
- Safe area insets: top: Spacing.xl, bottom: insets.bottom + Spacing.xl

**Components:**
- Sections:
  - Profile (Edit Name, Change Avatar)
  - Notifications (Push notifications toggle, Ritual reminders times)
  - Preferences (Theme: Light/Dark/System, Measurement units)
  - Account (Log Out, Delete Account)
  - Support (Help Center, Contact Us, Privacy Policy, Terms of Service)

## Design System

### Color Palette
**Primary Colors (Nature-Inspired):**
- Primary Green: #4A7C59 (sage green for primary actions)
- Secondary Earth: #D4A574 (warm terracotta for accents)
- Tertiary Sky: #7BA3C7 (soft blue for informational elements)

**Neutral Colors:**
- Background Light: #F8F6F4 (warm off-white)
- Background Dark: #2C2C2E (for dark mode)
- Surface: #FFFFFF
- Text Primary: #1C1C1E
- Text Secondary: #6C6C70
- Border: #E5E5E7

**Functional Colors:**
- Success: #4A7C59 (matches primary)
- Warning: #E8A87C (warm orange)
- Error: #C85A54 (muted red)
- Points Gold: #D4A574 (matches secondary)

### Typography
**System Font:** San Francisco (iOS), Roboto (Android)

**Hierarchy:**
- Display: 34pt, Bold - Screen titles, hero text
- Title 1: 28pt, Semibold - Card headers
- Title 2: 22pt, Semibold - Section headers
- Title 3: 20pt, Semibold - Subsection headers
- Body: 17pt, Regular - Main content
- Callout: 16pt, Regular - Secondary content
- Caption: 13pt, Regular - Metadata, timestamps
- Button: 17pt, Semibold - All buttons

### Spacing System
- xs: 4px
- sm: 8px
- md: 12px
- lg: 16px
- xl: 24px
- 2xl: 32px

### Component Guidelines

**Product Cards:**
- Rounded corners: 12px
- Subtle border: 1px solid Border color
- No drop shadow (clean, flat design)
- Image aspect ratio: 1:1
- Points badge: Positioned top-right, gold background, white text

**Buttons:**
- Primary: Filled with Primary Green, white text, rounded 12px
- Secondary: Outlined with Primary Green, Primary Green text
- Tertiary: Text only, Primary Green
- All buttons: Press state reduces opacity to 0.7
- Floating action button: Primary Green, white icon, subtle drop shadow (shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2)

**Input Fields:**
- Border: 1px solid Border, rounded 8px
- Focus state: Border changes to Primary Green
- Label: Caption size, Text Secondary color
- Error state: Border changes to Error color

**Lists:**
- Section headers: Title 3, Text Primary
- Row height: 56px minimum
- Dividers: 1px, Border color
- Swipe actions on applicable rows (delete, archive)

**Cards:**
- Background: Surface color
- Rounded corners: 12px
- Padding: lg (16px)
- No drop shadow for main content cards
- Subtle 1px border in light mode

### Icons
- Use Feather icon set from @expo/vector-icons
- Icon size: 24px for navigation, 20px for inline actions
- Icon color: Match text hierarchy (Primary or Secondary)
- Never use emojis

### Accessibility
- All touchable elements minimum 44x44pt
- Color contrast ratio 4.5:1 minimum for text
- Dynamic type support (respect system text size)
- VoiceOver labels for all interactive elements
- Haptic feedback for check-ins and achievements

### Custom Assets Required
1. **4 Avatar Presets:** Nature-themed abstract designs (leaf, mountain, sun, water drop) in Primary Green color
2. **Achievement Badges (6 icons):** First purchase, 7-day streak, 30-day streak, 100 reviews, Community helper, Wellness warrior
3. **App Icon:** Lylo branding with leaf/wellness motif on Primary Green background