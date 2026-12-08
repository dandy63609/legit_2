# Legit (Pohon Karier Hukum) — Motion Plan

> **Executable motion specification for coding agents** building the Legit Next.js web application (`D:\dandy_personal\Dandy_College\Lomba\P2MW-LAW\WEB_NEW`), aligned with the **Legit — Tunas Botanical Editorial** design system in Stitch & Figma.
>
> Grounded in **Emil Kowalski's animation vocabulary** and **composite-first web animation performance** principles.

---

## 1. Core Principles & Frame Budget

Every animation in this app must obey these five principles:

1. **Purposeful animation:** Motion exists to orient the student, confirm input, or celebrate a milestone (Hero arrival, Career Tree reveal, Dashboard calm ambience)—never to decorate static content.
2. **Frequency of use:** The more often a student sees an interaction, the shorter and subtler it must be. The **45-scenario quiz** is seen 45 times in one sitting (`<= 160ms`, zero bounce); the **Report Reveal** is seen once (`~900ms` **Orchestration**).
3. **Spatial consistency:** Elements keep clear directional relationships across tabs, quiz steps, and modals so users never lose their place.
4. **Frame budget (`16.7ms` / `8ms`):** Target **60fps (`16.7ms`/frame)** on mid-range Android devices and **120Hz (`8ms`/frame)** on modern displays. Never judge smoothness from a fast desktop laptop alone.
5. **Reduced motion (`prefers-reduced-motion: reduce`):** Every animation must degrade gracefully to instant state swaps or minimal `opacity` **Crossfade**s (`<= 120ms`).

---

## 2. Hard Performance Guardrails (Non-Negotiable for Coding Agents)

Violating any rule below is a bug and must be rejected in code review:

| Rule | Ban (Never Do) | Required Replacement |
| :--- | :--- | :--- |
| **Composite-only properties** | Animating `width`, `height`, `top`, `left`, `margin`, `padding`, `border-width` | Animate `transform` (`translate3d`, `scale`, `scaleX`) and `opacity` |
| **No `transition: all`** | `transition: all 200ms` or Tailwind `transition-all` | Always list exact properties: `transition-[transform,opacity]`, `transition-colors`, `transition-transform` |
| **No repainted shadows** | Animating `box-shadow` on hover/open | Keep static shadow or animate `opacity` on a pseudo-element / use `filter: drop-shadow()` only if needed |
| **No React state per frame** | Calling `setState` inside `pointermove`, `scroll`, `drag`, or `requestAnimationFrame` | Mutate `ref.current.style.transform` directly or use Motion `useMotionValue` |
| **No inherited CSS variable drags** | Updating `--drag-x` on a parent container every frame | Write `transform` directly on the single moving element |
| **No expensive continuous filters** | Animating `filter: brightness()` or SVG `feTurbulence` water filters | Use static base image + GPU-composited `opacity` and `transform` gradient overlay layers |
| **Blur ceiling** | Any animated `filter: blur()` above `5px` (never `> 20px`) | Keep animated `blur()` in `0–4px` range; keep Report Tab 3 locked-card blur **static** |
| **No preemptive `will-change`** | Adding `will-change` globally (`*`), on containers, or "just in case" | Add `will-change: transform` on the exact animating node **only** after observing a 1px shift or dropped frame |
| **Pin Motion version** | `motion` `< 14.2` with `x`/`y`/`scale` shorthands during heavy renders | Use `motion` `>= 14.2` (WAAPI-accelerated shorthands), or animate full `transform` strings |
| **Zero driver collisions** | Letting GSAP and Motion animate the same DOM node | Strict single-driver ownership per element (see Section 3) |

---

## 3. Driver Ownership Matrix (Next.js + CSS + Motion + GSAP + React Bits)

Because four motion tools exist in this stack, every element belongs to **one** owner:

| Driver | Thread | Exclusive Responsibility in Legit | Explicitly Forbidden For |
| :--- | :--- | :--- | :--- |
| **CSS Transitions / `@keyframes` & WAAPI** | Off main thread (GPU composited) | Hover/press feedback, focus rings, route-change **Enter** fades, tab indicator slides during data/hydration, Dashboard top-banner **Idle animation** (water & light wave), **Dashboard Admin** (`07`) | Complex spring interruptions, gesture physics |
| **Motion (`motion/react` `>= 14.2`)** | WAAPI (`transform`/`opacity`) + Main thread (springs/gestures/exits) | **Interruptible** springs, modal/drawer **Enter / Exit** (`AnimatePresence`), 16-tree wheel selection, Opportunity coverflow swipe/drag, Quiz **Direction-aware transition**, Report **"Putar Ulang Reveal"** | Route-level full-page transitions, animating `width`/`height` |
| **GSAP (`gsap` + `ScrollTrigger`)** | Main thread (`requestAnimationFrame`) | **Desktop Hero only:** scroll-linked **Parallax** on `hero_forest.jpg` + Hero load **Orchestration** timeline | Buttons, tabs, hover states, mobile scroll hijacking, Dashboard/Admin screens |
| **React Bits** | Component-specific | **Hero headline only:** one lightweight text **Reveal** / **Stagger** (`blur <= 4px`, transforms + opacity only) | WebGL/Canvas backgrounds, heavy shader loops, body copy, Dashboard/Admin/Quiz |

### Next.js Routing Rule
- **Instant route swaps** between `/`, `/auth`, `/profil`, `/dashboard`, `/kuesioner`, `/hasil`, `/admin` (no full-page curtain **Page transition**).
- Each route root plays a single off-main-thread CSS `@keyframes` **Enter** (`opacity: 0 -> 1`, `translate3d(0, 6px, 0) -> 0`, `180ms ease-out`) so hydration and data fetching never cause jank.

---

## 4. Shared Motion Tokens (`tokens.css` & `motion.ts`)

Preserve and extend the exact tokens from **Legit — Tunas Botanical Editorial**:

```css
/* styles/motion-tokens.css */
:root {
  /* Durations */
  --motion-state-change: 120ms;
  --motion-surface-enter: 280ms;
  --motion-surface-exit: 160ms;
  --motion-tree-grow: 360ms;
  --motion-quiz-step: 150ms;

  /* Easings (Asymmetric easing & Ease-out defaults) */
  --ease-out-ui: cubic-bezier(0.2, 0, 0, 1);
  --ease-in-exit: cubic-bezier(0.3, 0, 1, 1);
  --ease-tree-grow: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-ambient: cubic-bezier(0.45, 0.05, 0.55, 0.95);
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --motion-state-change: 1ms;
    --motion-surface-enter: 1ms;
    --motion-surface-exit: 1ms;
    --motion-tree-grow: 1ms;
    --motion-quiz-step: 1ms;
  }
}
```

```ts
// lib/motion.ts — Shared Motion presets (wrap root app in <MotionConfig reducedMotion="user">)
export const EASE_UI = [0.2, 0, 0, 1] as const;
export const EASE_EXIT = [0.3, 0, 1, 1] as const;
export const EASE_TREE = [0.16, 1, 0.3, 1] as const;

export const SPRING_SNAPPY = { type: "spring", stiffness: 420, damping: 32, mass: 0.9 } as const;
export const SPRING_TUNAS_POP = { type: "spring", stiffness: 320, damping: 22, mass: 0.85 } as const; // subtle Bounce + Follow-through
export const SPRING_WHEEL = { type: "spring", stiffness: 280, damping: 28, mass: 1 } as const;
```

---

## 5. Three Signature Motion Moments

These are the **only** three places in Legit where motion steps forward as a brand-defining experience:

### Signature Moment A — Landing Page Hero (`01 — Landing Page`)
- **Goal:** Warm botanical welcome for students and P2MW judges without delaying First Contentful Paint.
- **Load Orchestration (~650ms total, plays once on mount):**
  1. `0ms` — **Backdrop settle (GSAP):** `hero_forest.jpg` subtle **Scale in** (`1.04 -> 1.0`, `opacity: 0.9 -> 1`, `600ms`, `power2.out`).
  2. `80ms` — **Tunas mascot peek (Motion `SPRING_TUNAS_POP`):** Tunas rises from behind the white card edge (`translateY(24px) scale(0.92) -> 0 / 1`) — **Pop in** with gentle **Follow-through** (leaves settle softly).
  3. `140ms` — **Hero Headline (React Bits lightweight text Reveal):** *"Biar nggak salah jalur, temukan pohon hukummu!"* enters word-by-word via **Stagger** (`35ms`/word, `translateY(10px) -> 0`, `opacity: 0 -> 1`, optional `blur(3px -> 0)` on desktop only).
  4. `320ms` — **CTA & 3 Trust Pills (CSS/Motion):** `Coba Pratinjau Interaktif` + 3 stat pills (`45 Peristiwa`, `16 Profesi`, `100% Gratis`) enter with tight **Stagger** (`45ms`, `translateY(8px) -> 0`, `opacity: 0 -> 1`).
- **Continuous Interactive Effects:**
  - **Desktop Scroll Parallax (GSAP ScrollTrigger, `(min-width: 1024px)` only):** `hero_forest.jpg` translates vertically (`yPercent: 0 -> 12`) scrubbed smoothly (`scrub: 0.4`) while Hero is in viewport. **Disabled on mobile (`< 1024px`)** to protect touch scroll 60fps.
  - **Tunas Cursor Eye-Tracking (Desktop) / Tap Greeting (Mobile):**
    - Desktop: Listen to `pointermove` inside the Hero section only; compute normalized `(dx, dy)` clamped to `±3.5px` and write directly to `pupilsRef.current.style.transform = \`translate3d(\${dx}px, \${dy}px, 0)\`` — **zero React `setState`**.
    - Mobile: Tapping Tunas triggers a quick **Squash & stretch** / **Pop in** (`scale(1.06, 0.95) -> scale(1)`) via `SPRING_TUNAS_POP` + **Crossfade** on the greeting hint text.

### Signature Moment B — Dashboard Pengguna Top Banner Water-and-Light Wave (`04 — Dashboard Pengguna`)
- **Goal:** Make the top botanical forest banner behind *"Selamat Pagi, Alya Putri"* feel calm, sunlit, and alive—like gentle ripples of water and shifting daylight brightening and dimming over the canopy.
- **Exact Vocabulary:** **Idle animation** combining **Pulse** + **Alternate (yoyo)** (light brightening & dimming) with a slow **Translate** / **Float** wave sheen clipped by a soft **Mask** gradient.
- **Performance Architecture (100% GPU Compositor, `0ms` Main Thread):**
  - Keep the base `<img>` completely static (no `filter: brightness()`, no SVG `feTurbulence`).
  - Layer two `aria-hidden="true"` `pointer-events-none` overlays inside the `overflow-hidden` banner container:
    1. **Sunlight Breathing Layer (Pulse + Alternate):** Warm sunlit radial gradient (`rgba(250, 244, 223, 0.42)` to transparent) animating **`opacity: 0.12 -> 0.45`** over `7s var(--ease-ambient) infinite alternate`.
    2. **Water & Light Wave Sheen Layer (Translate + Mask + Alternate):** Wide `200%` soft diagonal luminous wave gradient masked smoothly at edges, drifting via **`transform: translate3d(-18%, -4%, 0) scale(1.02) -> translate3d(14%, 4%, 0) scale(1.06)`** over `10.5s var(--ease-ambient) infinite alternate`.
  - **Viewport Pause Rule:** Attach an `IntersectionObserver` to the banner; when `entry.isIntersecting === false` (student scrolled down to cards), set `data-paused="true"` (`animation-play-state: paused`) so GPU work drops to zero.
  - **Reduced Motion:** Both `@keyframes` are set to `animation: none` under `@media (prefers-reduced-motion: reduce)`.

```css
/* Reference CSS implementation for coding agent — composite-only (transform + opacity) */
.dashboard-banner {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

.dashboard-banner__light-pulse,
.dashboard-banner__water-wave {
  position: absolute;
  inset: -12%;
  pointer-events: none;
}

.dashboard-banner__light-pulse {
  background: radial-gradient(
    ellipse 65% 70% at 68% 22%,
    rgba(250, 244, 223, 0.52) 0%,
    rgba(161, 212, 141, 0.18) 48%,
    transparent 78%
  );
  mix-blend-mode: soft-light;
  animation: tunas-light-breathe 7s var(--ease-ambient) infinite alternate;
}

.dashboard-banner__water-wave {
  width: 160%;
  left: -30%;
  background: linear-gradient(
    112deg,
    transparent 18%,
    rgba(255, 255, 255, 0.16) 36%,
    rgba(250, 244, 223, 0.24) 48%,
    rgba(255, 255, 255, 0.08) 60%,
    transparent 78%
  );
  mix-blend-mode: overlay;
  animation: tunas-water-wave 10.5s var(--ease-ambient) infinite alternate;
}

.dashboard-banner[data-paused="true"] .dashboard-banner__light-pulse,
.dashboard-banner[data-paused="true"] .dashboard-banner__water-wave {
  animation-play-state: paused;
}

@keyframes tunas-light-breathe {
  from { opacity: 0.14; }
  to   { opacity: 0.52; }
}

@keyframes tunas-water-wave {
  from { transform: translate3d(-14%, -3%, 0) scale(1); opacity: 0.35; }
  to   { transform: translate3d(14%, 3%, 0) scale(1.05); opacity: 0.68; }
}

@media (prefers-reduced-motion: reduce) {
  .dashboard-banner__light-pulse,
  .dashboard-banner__water-wave {
    animation: none;
    opacity: 0.2;
  }
}
```

### Signature Moment C — Report *"Putar Ulang Reveal"* (`06 — Hasil Pohon Karier`)
- **Goal:** Rewarding career-tree discovery moment after completing 45 scenarios, replayable on demand via the **`Putar Ulang Reveal`** button.
- **Orchestration (~900ms total, Interruptible on replay):**
  1. `0ms` — White circular medallion **Scale in** (`0.92 -> 1`, `opacity: 0 -> 1`, `360ms`, `EASE_TREE`).
  2. `140ms` — Pohon Jati illustration inside medallion **Scale in** (`0.94 -> 1`, `opacity: 0 -> 1`, `360ms`, `EASE_TREE`).
  3. `240ms` — Dark forest pill (`86% Cocok · 01 / 16 Pohon`) **Pop in** (`SPRING_TUNAS_POP`, `scale(0.88 -> 1)`).
  4. `260ms` — **Number ticker** (`0% -> 86%`, `520ms`, ease-out) using **Tabular numbers** (`font-variant-numeric: tabular-nums`) updating `scoreRef.current.textContent` via a single `requestAnimationFrame` loop (zero React re-renders).
  5. `400ms` — Heading (`Pohon Jati`, `Advokat Litigasi`), 2-line summary, and `Lihat Statistik & Penjelasan` CTA enter with **Stagger** (`50ms`, `translateY(10px) -> 0`, `opacity: 0 -> 1`).
  6. `560ms` — Bottom summary card + dimension progress bars animate fill via **`transform: scaleX(0 -> target)`** with `transform-origin: left` (`420ms`, `EASE_TREE`, `60ms` **Stagger**).
- **Replay Contract:** Clicking `Putar Ulang Reveal` cancels any in-flight sequence cleanly and restarts from `t = 0` without double-triggering.

---

## 6. Screen-by-Screen & Tab-by-Tab Execution Spec

### 01 — Landing Page (Desktop & Mobile)

| Section / Element | Animation Vocabulary | Driver | Properties & Timing | Desktop vs. Mobile |
| :--- | :--- | :--- | :--- | :--- |
| **Navbar (`Mulai Gratis`, `ID` toggle)** | **Hover effect**, **Press / Tap feedback** | CSS | `transition-[transform,background-color] 120ms ease-out`; active `scale(0.97)` | Same |
| **Hero section** | **Orchestration**, **Parallax**, **Pop in**, **Follow-through**, **Reveal** | GSAP + Motion + React Bits | See Signature Moment A above | Disable ScrollTrigger **Parallax** & `blur()` on `< 1024px`; tap greeting replaces pointer eye-tracking |
| **Sec 2: Quiz Option Cards (A–D)** | **Press / Tap feedback**, **Hover effect** | CSS | `transition-[transform,border-color,background-color] 120ms ease-out`; press `scale(0.985)` | Same (touch ignores hover) |
| **Sec 2: Question 1→2→3 Step** | **Direction-aware transition** | Motion | `translateX(16px -> 0)` + `opacity`, `180ms` `EASE_UI`, **Interruptible** | Same |
| **Sec 2: Pertumbuhan Pohon (`Tunas -> Batang -> Daun`)** | **Scale in** (`Transform origin: bottom center`), **Line drawing** (SVG stem/roots), **Crossfade** | Motion / CSS | `scaleY(0.85 -> 1) scaleX(0.92 -> 1)` + `opacity`, `360ms` `EASE_TREE`; stage badge pill subtle **Pop in** | Same |
| **Sec 3: 16-Tree Wheel** | **Spring**, **Crossfade**, **Scale in** | Motion | Wheel active pill snaps with `SPRING_WHEEL`; tree illustration **Crossfade** + `scale(0.96 -> 1)` (`260ms`, `EASE_TREE`); trait chips `30ms` **Stagger** | Mobile keeps 3 visible arc labels (`-1, 0, +1`), swipeable via Motion `drag="x"` with **Rubber-banding** |
| **Sec 3: `Lihat detail profesi` Toggle** | **Accordion / Collapse**, **Rotate** (chevron `180deg`) | CSS | Grid row expansion (`grid-template-rows: 0fr -> 1fr`, `240ms`, `EASE_UI`) + inner `opacity: 0 -> 1`; chevron `transform: rotate(180deg)` `160ms` | Same |
| **Sec 4: Opportunity Coverflow Carousel** | **Translate**, **Scale**, **3D tilt** (Desktop), **Drag** + **Momentum** (Mobile) | Motion | Center `scale(1)`, adjacent `scale(0.88)`, outer `scale(0.78)`; `SPRING_WHEEL`; filter pill swap `120ms` CSS + card list **Crossfade** (`180ms`) | **Desktop:** subtle `perspective(1100px) rotateY(±10deg)` allowed. **Mobile:** pure 2D `translateX` + `scale` (NO `rotateY`, NO `perspective`) |
| **Register Modal (`Mulai Pohon Kariermu`)** | **Fade in** (backdrop), **Scale in** (dialog), **Enter / Exit** | Motion (`AnimatePresence`) | Backdrop `opacity 0 -> 1` (`180ms`); card `scale(0.95 -> 1) translateY(8px -> 0)` (`240ms` enter / `160ms` exit) | Mobile slides up slightly (`translateY(16px -> 0)`) |

---

### 02 — Mulai Gratis (Masuk / Daftar — Desktop & Mobile)

| Element | Animation Vocabulary | Driver | Properties & Timing | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Auth Card Mount** | **Scale in** + **Fade in** | CSS `@keyframes` | `scale(0.98 -> 1)`, `opacity 0 -> 1`, `240ms` `EASE_UI` | Runs off main thread during route hydration |
| **Input Focus / Password Eye Toggle** | **Hover effect**, **Press / Tap feedback** | CSS | `transition-[border-color,background-color] 120ms ease-out`; eye icon `scale(0.92)` on press | Never `transition: all` |
| **Validation Error** | **Shake / Wiggle** | CSS `@keyframes` | `translateX(0 -> -6px -> 6px -> -4px -> 4px -> 0)` over `280ms` `ease-out` | Clear error signal without shifting layout |
| **Submit -> Success View (`auth-success-view`)** | **Crossfade** + **Pop in** (check icon) | Motion (`AnimatePresence`) | Form exits `160ms` (`EASE_EXIT`), success view enters `240ms` (`EASE_UI`), `check_circle` `SPRING_TUNAS_POP` | Same on Mobile |

---

### 03 — Pilih Profil (Desktop & Mobile)

| Element | Animation Vocabulary | Driver | Properties & Timing | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Profile Cards** | **Stagger** (mount), **Hover effect**, **Press / Tap feedback** | CSS | Mount `40ms` **Stagger** (`translateY(8px -> 0)`, `opacity`); hover `translateY(-2px)` `120ms`; tap `scale(0.98)` | No `box-shadow` transition |
| **`Tambah akun belajar` Modal** | **Fade in** + **Scale in** (`Enter / Exit`) | Motion (`AnimatePresence`) | Backdrop `180ms`, card `scale(0.95 -> 1)` `240ms` enter / `160ms` exit | Same on Desktop & Mobile |

---

### 04 — Dashboard Pengguna (Tab 1: Ringkasan, Tab 2: Peluang, Detail Modal)

| Element | Animation Vocabulary | Driver | Properties & Timing | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Top Forest Banner** | **Idle animation** (**Pulse** + **Alternate (yoyo)** + **Translate**/**Mask** wave) | CSS `@keyframes` | See Signature Moment B above (`7s` + `10.5s`, `opacity` + `translate3d` only, off-screen pause) | Same on Desktop & Mobile |
| **Tab Switch (`Ringkasan` ↔ `Peluang`)** | **Continuity transition** (indicator), **Crossfade** (panel) | CSS / WAAPI | Indicator slides via `transform: translateX(...)` (`200ms`, `EASE_UI` — never `layoutId` if tab fetches data); panel **Crossfade** + `translateY(6px -> 0)` (`180ms`) | Same on Mobile |
| **Tab 1: Tree Stage Progress Bar (`Batang 65%`)** | **Reveal** (`scaleX`) | CSS | `transform: scaleX(0 -> 0.65)` with `transform-origin: left`, `420ms` `EASE_TREE` on initial reveal | Never animate `width` |
| **Tab 1: To-Do Checkbox Toggle** | **Pop in** (check icon), **Fade out** (opacity on completed text) | CSS | Check circle `scale(0.85 -> 1.05 -> 1)` `180ms` `ease-out`; text `opacity: 1 -> 0.6` `120ms` | Instant feel (**Frequency of use**) |
| **Tab 2: Filter Pills (`Semua / Sertifikasi / Beasiswa / Lomba / Magang`)** | **Press / Tap feedback**, **Crossfade** (filtered grid) | CSS | Pill `transition-[background-color,color,transform] 120ms`; filtered cards subtle `opacity` **Fade in** (`160ms`) | Avoid heavy `layout` thrashing on 6-card grid on mobile |
| **Tab 2: Opportunity Cards** | **Hover effect**, **Press / Tap feedback** | CSS | Desktop hover `translateY(-2px)` `140ms ease-out`; press `scale(0.985)` `120ms` | Static shadows only |
| **Opportunity Detail Modal (`opp-modal`)** | **Scale in** + **Fade in** (`Enter / Exit`) | Motion (`AnimatePresence`) | `scale(0.96 -> 1)` `220ms` enter / `160ms` exit; mobile optional **Swipe to dismiss** (`drag="y"`, `transform` only) | Never animate inherited CSS vars on drag |

---

### 05 — Kuesioner 45 Skenario (Desktop & Mobile)

> **Critical `Frequency of use` rule:** Students interact with this screen **45 consecutive times**. Every animation must be **<= 160ms**, **Interruptible**, and **zero-bounce**.

| Element | Animation Vocabulary | Driver | Properties & Timing | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Progress Bar (`1 / 45`)** | **Interpolation / Tween** (`scaleX`), **Tabular numbers** | CSS | `transform: scaleX(step / 45)`, `transform-origin: left`, `180ms` `EASE_UI`; counter uses `tabular-nums` | Never animate `width` |
| **Option Selection** | **Press / Tap feedback** | CSS | `scale(0.985)` on `:active`, `transition-[transform,border-color,background-color] 100ms ease-out` | Immediate tactile confirmation |
| **Next / Previous Question** | **Direction-aware transition**, **Interruptible animation** | Motion (`AnimatePresence mode="popLayout"`) | Forward: enter `translateX(18px -> 0)`, exit `translateX(0 -> -18px)`; Back: reversed. `150ms` `EASE_UI` | Rapid clicking must skip cleanly without queuing delays |

---

### 06 — Hasil Pohon Karier / Report (Desktop + Mobile Medallion, All 3 Tabs)

| Element | Animation Vocabulary | Driver | Properties & Timing | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Medallion & Score (`Putar Ulang Reveal`)** | **Orchestration**, **Scale in**, **Pop in**, **Number ticker** + **Tabular numbers**, **Stagger** | Motion + `rAF` ref ticker | See Signature Moment C above (`~900ms` total, replayable via `Putar Ulang Reveal`) | Identical timing on Desktop & Mobile Medallion |
| **3-Tab Segmented Switch** (`Ringkasan & Dimensi / Peta 16 Pohon / Aksi & Peluang` · Mobile: `Profil / Pohon / Aksi & Event`) | **Continuity transition** (pill), **Crossfade** (panel) | CSS / WAAPI | Active dark-green pill `transform: translateX(...)` `200ms` `EASE_UI`; panel **Crossfade** + `translateY(6px -> 0)` `180ms` | No main-thread block |
| **Tab 1: Dimension Bars (`88%`, `84%`, `72%`)** | **Reveal** (`scaleX`) + **Stagger** | CSS | `transform: scaleX(0 -> value)` `380ms` `EASE_TREE`, `60ms` stagger | Never animate `width` |
| **Tab 2: Top 3 Trees & `"Lihat 13 pohon lainnya"`** | **Stagger** (top 3), **Accordion / Collapse** (13 trees) | CSS | Top 3 cards `40ms` **Stagger** (`opacity` + `translateY(6px)`); expandable list `grid-template-rows: 0fr -> 1fr` `240ms` + chevron `rotate(180deg)` `160ms` | Cap stagger on expanded 13 items at `15ms` each (max `180ms`) |
| **Tab 3: `Perlu Diasah / Perlu Ditumbuhkan` & Opportunity Preview Cards** | **Stagger** + **Fade in**, **Hover effect** (`Lihat Selengkapnya`) | CSS | Soft `45ms` **Stagger** (`opacity` + `translateY(6px)`); blurred preview overlay remains **static CSS `blur()`** (never animated!) | Protects Safari & mid-range Android |

---

### 07 — Dashboard Admin (Desktop + Mobile Tab 1: Analitik Web & Tab 2: Input & Program)

> **Utility-first rule:** Zero GSAP, zero React Bits, zero scroll reveals, zero idle animations.

| Element | Animation Vocabulary | Driver | Properties & Timing | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Mobile Tab Switch (`Analitik Web` ↔ `Input & Program`)** | **Crossfade** | CSS | `opacity` `140ms ease-out`, tab button `transition-[background-color,color] 120ms` | Instant response |
| **Form Controls, Publish CTA, Delete (`Hapus`)** | **Press / Tap feedback**, **Fade out** (deleted row) | CSS | Button press `scale(0.98)` `120ms`; deleted card `opacity: 1 -> 0` + `scale(0.98)` `160ms` `EASE_EXIT` | Zero decorative bounce |
| **Analytics Bars / KPI Cards** | **Reveal** (`scaleX` / `scaleY`) on initial mount only | CSS | `transform: scaleY(0 -> 1)` `300ms` `EASE_UI` once on mount; KPIs use **Tabular numbers** | Never re-animate on scroll |

---

## 7. Mobile vs. Desktop Adaptation Summary

| Effect | Desktop (`>= 1024px`) | Mobile (`< 1024px`) | Reason (`animation-performance`) |
| :--- | :--- | :--- | :--- |
| **Hero background Parallax** | Enabled (GSAP ScrollTrigger, `yPercent`) | **Disabled** (static image) | Preserves native touch momentum & `8ms`/`16.7ms` budget |
| **Hero Tunas eye-tracking** | `pointermove` → `ref.current.style.transform` | **Replaced** with tap **Pop in** greeting | No hover cursor on touch |
| **Hero headline text blur** | Optional `blur(3px -> 0)` | **`opacity` + `translateY` only** (no animated blur) | Avoids mobile GPU blur cost |
| **Sec 4 Coverflow 3D tilt** | `perspective(1100px) rotateY(±10deg)` | **Pure 2D** `translateX` + `scale` | Matches mobile Figma design & eliminates 3D layer cost |
| **Dashboard Top Banner wave** | Enabled (`opacity` + `translate3d`, pauses off-screen) | Enabled (`opacity` + `translate3d`, pauses off-screen) | Composite-only; pauses when scrolled out of view |
| **Report `"Putar Ulang Reveal"`** | Full ~900ms **Orchestration** | Full ~900ms **Orchestration** | Signature celebration on both platforms |

---

## 8. Coding-Agent Verification Checklist (Run Before Merging)

Before marking motion implementation complete, run these checks:

1. **Static code audit:**
   - [ ] Zero occurrences of `transition-all` or `transition: all` in the codebase.
   - [ ] Zero `setState` calls inside `pointermove`, `scroll`, `drag`, or `requestAnimationFrame` handlers (verified for Tunas eyes, Report number ticker, and carousel drag).
   - [ ] Zero animated layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`) in `@keyframes`, CSS transitions, Motion `animate`, or GSAP tweens.
   - [ ] Zero animated `filter: brightness()`, SVG turbulence filters, or `blur() > 5px`.
   - [ ] Root app wrapped in `<MotionConfig reducedMotion="user">` and CSS includes `@media (prefers-reduced-motion: reduce)` overrides.
   - [ ] GSAP and Motion never target the same DOM element; GSAP ScrollTrigger instances clean up via `gsap.context()` / `useGSAP()` on unmount.
   - [ ] Dashboard top-banner wave pauses via `IntersectionObserver` when scrolled out of view.
2. **Real-device & DevTools profiling (do not trust desktop laptop feel alone):**
   - [ ] Record a DevTools **Performance** trace during: (a) Hero load & scroll, (b) rapid clicking through 5 questions in `05 — Kuesioner`, (c) Dashboard top-banner idle wave + tab switch, and (d) Report `Putar Ulang Reveal`.
   - [ ] Confirm **0 Layout shifts / layout thrashing** bars during active motion and sustained **60fps** on a real mid-range Android phone over remote debugging.
   - [ ] Verify with OS **Reduce Motion** enabled: Hero, Dashboard banner, Quiz, and Report Reveal all work cleanly with no motion sickness triggers.
