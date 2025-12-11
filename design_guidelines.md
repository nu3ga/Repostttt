# NeuroTrivia Design Guidelines (Latvian Mobile-Optimized)

## Design Approach
**Reference-Based**: Cyberpunk/futuristic AI game aesthetic inspired by modern gaming interfaces and sci-fi UI patterns. The design emphasizes visual spectacle, immersive atmosphere, and high-energy interactivity suitable for a trivia game experience.

## Core Design Elements

### A. Typography
- **Display Font**: Orbitron (weights: 400, 500, 700, 900) - Used for main titles, scores, and prominent UI elements
- **Technical Font**: Rajdhani (weights: 300, 400, 500, 600, 700) - Used for game stats, timers, and technical information
- **Body Font**: Inter (weights: 300, 400, 600) - Used for questions, answers, and general content
- **Hierarchy**: Large display text with glow effects for headers, medium technical font for game UI, clean sans-serif for readability

### B. Layout System
- **Spacing**: Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 for consistent rhythm
- **Mobile-First**: Full viewport height layouts (100dvh) with touch-optimized sizing
- **Container Strategy**: Full-width sections with internal padding, glass panels for content cards
- **Grid System**: Flexible responsive grids (grid-cols-1 sm:grid-cols-2 lg:grid-cols-4) for game modes and answer options

### C. Component Library

**Navigation/Header**:
- Semi-transparent top bar with backdrop blur
- Logo with activity icon and glowing text
- Gradient border bottom with minimal opacity

**Cards/Panels**:
- Glassmorphism effect (backdrop-filter blur, semi-transparent backgrounds)
- Subtle borders (rgba(255,255,255,0.08))
- Rounded corners with shadow and glow effects
- 3D transform effects on interaction

**Buttons**:
- Large touch targets (min 44px height)
- Gradient backgrounds with neon accents
- Glow effects on hover/active states
- Distinct states for correct/incorrect answers (green/red with appropriate glows)

**Game Elements**:
- Circular AI host visualizer with pulsing rings synchronized to audio
- Progress bars with gradient fills
- Score counters with large, glowing numbers
- Timer displays with urgent color transitions

**Question Display**:
- Large, readable text for questions
- Grid layout for answer options (2x2 on mobile)
- Image support for visual clues and options
- Map integration for geography questions

### D. Visual Treatment

**Color Palette** (Already Defined - Do Not Specify Further):
- Neon accents with glows and shadows
- Deep dark backgrounds
- Semi-transparent overlays

**Effects & Animations**:
- Pulsing rings around AI host avatar (amplitude-based scaling)
- Ken Burns effect on background images (slow zoom and pan)
- Parallax mouse tracking on desktop (subtle 3D depth)
- Confetti celebrations on correct answers
- Spin animations for loading states
- Grid flow animation for background patterns
- Glow and pulse effects on interactive elements

**Background Treatments**:
- Layered gradients (slate-900 to deep black)
- Hero images with multiply blend mode at 60% opacity
- Gradient mesh overlays for depth
- Animated grid pattern with perspective transform
- Floating colored blur orbs for ambient lighting

**Glassmorphism Implementation**:
- 16px backdrop blur on panels
- 3% white background opacity
- Subtle border highlights
- Shadow depth for elevation

### E. Mobile Optimization
- Touch-friendly button sizing (minimum 48x48px tap targets)
- Viewport units for full-screen immersion (100dvh)
- No user-scalable to prevent zoom disruption
- Optimized animations with will-change for performance
- Simplified layouts on smaller screens (single column question displays)
- Bottom-anchored action buttons for thumb reach

### F. Images
- **Hero Background**: Large atmospheric image (space, neural network, futuristic cityscape) with Ken Burns animation, 60% opacity, multiply blend mode
- **AI Host Avatar**: Circular profile image with real-time visualization rings
- **Question Visuals**: Support for header images, image clues, and image-based answer options
- **Theme Assets**: Customizable lobby backgrounds and card textures per game theme

### G. Game-Specific UI Patterns
- **Lobby**: Player avatars in grid, host controls, game mode selection cards
- **Active Game**: Full-screen question with centered text, prominent timer, answer grid below
- **Results**: Large score display with rankings, confetti animation, replay options
- **Leaderboard**: Ranked list with player stats, gradient highlights for top performers

All Latvian language content provided by the user specification must be preserved throughout the interface.