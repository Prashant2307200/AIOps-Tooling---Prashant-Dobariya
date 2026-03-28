# Premium Glassmorphism UI Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the Plugin Layout Editor UI into a premium glassmorphism design with deluxe animations, multi-color tile coding, and frosted glass surfaces.

**Architecture:** CSS-only redesign of `src/style.css`. No JS changes needed — all effects are CSS-driven using backdrop-filter, keyframe animations, CSS custom properties, and transitions. GPU-composited properties only (transform, opacity) for performance.

**Tech Stack:** CSS3 (backdrop-filter, @keyframes, custom properties), Tailwind CSS v4 (import preserved)

---

### Task 1: CSS Custom Properties & Visual Foundation

**Files:**
- Modify: `src/style.css:1-18` (`:root` block)

**Step 1: Replace the `:root` custom properties with the full premium color system**

Add expanded teal palette, new purple/violet secondary palette, tile-specific glow colors, glass variables, and animation timing tokens.

**Step 2: Add global body enhancements**

Update body styles: add `-webkit-font-smoothing: antialiased`, radial gradient background (deep navy with subtle teal/purple ambient spots), and `prefers-reduced-motion` media query stub.

**Step 3: Verify visually**

Run: `npm run dev`
Expected: Background shifts from flat `--slate-950` to rich radial gradient. No layout changes.

---

### Task 2: Header & Toolbar (Solid Anchors)

**Files:**
- Modify: `src/style.css:39-63` (`.editor-header` section)
- Modify: `src/style.css:156-184` (`.editor-toolbar` section)

**Step 1: Update header**

- Gradient: `teal-800 → purple-900` diagonal
- Brand text: add `text-shadow: 0 0 20px rgba(45,212,191,0.3)`
- Breadcrumb pill: frosted glass (`backdrop-filter: blur(8px)`, translucent bg)

**Step 2: Update toolbar**

- Slightly richer background, refined input focus glow rings
- Keep solid (contrast anchor per design)

**Step 3: Verify visually**

Run: `npm run dev`
Expected: Header has teal→purple gradient with glowing brand text. Toolbar inputs glow teal on focus.

---

### Task 3: Sidebar Glassmorphism

**Files:**
- Modify: `src/style.css:72-145` (`.editor-sidebar` and children)

**Step 1: Apply glass to sidebar**

- Background: `rgba(15,23,42,0.7)` + `backdrop-filter: blur(16px)`
- Border: `1px solid rgba(255,255,255,0.08)` with subtle inner glow
- Active item: teal glow border + gradient bg
- Hover items: glass highlight sweep effect (200ms transition)
- Divider: gradient line (teal → transparent)
- "New Layout" button: gradient teal with hover border rotation animation

**Step 2: Verify visually**

Expected: Sidebar appears as frosted glass panel. Active layout glows. Hover sweeps highlight.

---

### Task 4: Tab Bar Enhancement

**Files:**
- Modify: `src/style.css:186-229` (`.editor-tabbar`, `.tab` classes)

**Step 1: Update tab bar**

- Glass-tinted background
- Active tab: glow bloom `box-shadow` with teal-400, elevated feel
- Hover: soft glow + slight translateY
- "+" add tab: `scale(1.1)` + teal glow on hover
- Close button: red glow on hover
- Transition: 200ms smooth for all state changes

**Step 2: Verify visually**

Expected: Active tab has glowing underline bloom. "+" button pulses on hover.

---

### Task 5: Grid Canvas & Empty State

**Files:**
- Modify: `src/style.css:239-277` (`.editor-grid-wrap`, `.editor-grid-scroll`, `.editor-grid-canvas`)
- Modify: `src/style.css:366-372` (`.grid-empty`)

**Step 1: Update grid background**

- Replace column-line pattern with subtle dot-grid pattern (radial-gradient dots)
- Slightly translucent scroll area

**Step 2: Update empty state**

- Animated gradient text shimmer (left→right, 3s loop)
- `@keyframes shimmerText` with `background-size` animation on gradient text

**Step 3: Verify visually**

Expected: Grid has dot pattern. Empty grid shows shimmering "No widgets yet" text.

---

### Task 6: Grid Tiles — Glassmorphism & Color Coding

**Files:**
- Modify: `src/style.css:279-364` (`.grid-tile` and variants)

**Step 1: Update base tile styles**

- Frosted glass base: `backdrop-filter: blur(8px)`
- Multi-layer shadow: close + ambient distant
- `will-change: transform, opacity` for GPU compositing
- Hover: `translateY(-2px)`, intensified glow, shadow bloom (200ms)

**Step 2: Update tile variants with rich glass tints**

- `.grid-tile--gauge`: emerald glass `rgba(16,185,129,0.12)`, green border glow `box-shadow: 0 0 15px rgba(16,185,129,0.15)`
- `.grid-tile--chart`: sapphire glass `rgba(59,130,246,0.12)`, blue border glow
- `.grid-tile--grid`: silver glass `rgba(148,163,184,0.1)`, neutral subtle glow
- `.grid-tile--custom`: amethyst glass `rgba(168,85,247,0.12)`, purple border glow
- `.grid-tile--default`: treat as TopN amber glass `rgba(245,158,11,0.1)`, amber glow

**Step 3: Add selected tile pulse animation**

- `@keyframes pulseGlow`: amber ring opacity 0.6→1, 2s infinite ease-in-out
- `.grid-tile--selected`: pulsing amber outline + elevated shadow

**Step 4: Add staggered entrance animation**

- `@keyframes fadeSlideUp`: translateY(12px)→0, opacity 0→1, 300ms ease-out
- Apply via `.grid-tile` with `animation-delay` using `calc()` per nth-child (stagger 50ms)

**Step 5: Verify visually**

Expected: Tiles are frosted glass with category-specific color glows. Selected tile pulses amber. Tiles animate in staggered on render.

---

### Task 7: Inspector Panel Glassmorphism

**Files:**
- Modify: `src/style.css:374-560` (`.editor-inspector` and `.insp-*` classes)

**Step 1: Apply glass to inspector**

- Panel: `rgba(15,23,42,0.65)` + `backdrop-filter: blur(16px)`
- Tabs: glow underline on active (teal-400 bloom)
- Input focus: teal glow ring
- Section labels: subtle gradient text (gray→white)
- Add/Remove buttons: `scale(0.95→1)` micro-animation on click (`active` state)

**Step 2: Verify visually**

Expected: Inspector is frosted glass. Active tab glows. Inputs have teal focus rings.

---

### Task 8: Modal — Premium Entrance & Glass Cards

**Files:**
- Modify: `src/style.css:723-851` (`.modal-overlay`, `.modal`, `.catalog-card` classes)

**Step 1: Update modal overlay & entrance**

- Overlay: stronger backdrop blur `blur(8px)`, darker tint
- `@keyframes scaleBlurIn`: scale(0.92→1) + filter:blur(8px→0) + opacity(0→1), 250ms
- Apply animation to `.modal`

**Step 2: Update modal panel**

- Frosted glass: `rgba(15,23,42,0.85)` + `backdrop-filter: blur(20px)`
- Luminous border: `1px solid rgba(255,255,255,0.1)` + glow shadow
- Rich box-shadow with purple tint

**Step 3: Update catalog cards**

- Glass tiles with category tint on hover
- Hover: `translateY(-3px)` + `scale(1.02)` + glow bloom
- Staggered entrance: `fadeSlideUp` with 30ms stagger
- Icon color: gradient teal→cyan

**Step 4: Update divider**

- Animated gradient line (teal→purple→teal, shifting)

**Step 5: Verify visually**

Expected: Modal scales+blurs in smoothly. Catalog cards are glass with staggered entrance. Divider shimmers.

---

### Task 9: JSON Panel Semi-Glass

**Files:**
- Modify: `src/style.css:604-680` (`.editor-json` classes)

**Step 1: Apply semi-glass**

- Background: `rgba(15,23,42,0.75)` + `backdrop-filter: blur(10px)`
- Textarea: deeper glass, refined cyan text
- Tab buttons: glass style
- Toggle: smooth height transition (use `max-height` transition for collapse/expand)

**Step 2: Verify visually**

Expected: JSON panel has subtle glass. Collapse is smooth.

---

### Task 10: Buttons, Scrollbar, & Global Polish

**Files:**
- Modify: `src/style.css:682-721` (`.btn` classes)
- Modify: `src/style.css:853-857` (scrollbar)

**Step 1: Update buttons**

- `.btn--teal`: gradient + subtle glow on hover, `scale(1.02)` transition
- `.btn--danger`: red glow pulse on hover
- `.btn--outline`: glass-styled border, glow on hover
- All buttons: 150ms transition for transform + shadow + background

**Step 2: Update scrollbar**

- Thumb: teal-tinted with rounded corners
- Track: transparent (keep)

**Step 3: Add `prefers-reduced-motion` media query**

Disable all animations and transitions for accessibility.

**Step 4: Final visual verification**

Run: `npm run dev`
Expected: Full premium glassmorphism UI with all effects working. Reduced-motion users get static (but still beautiful) UI.

---

## Execution Notes

- All tasks modify only `src/style.css`
- Tasks are ordered foundation→components so each builds on the last
- Test each task visually with `npm run dev` before moving to next
- No JS changes, no new files, no dependency additions
