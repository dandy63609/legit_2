---
name: "Legit — Tunas Botanical Editorial"
description: "A friendly, clean-white editorial design system for Legit (Pohon Karier Hukum), anchored by the Tunas sprout mascot, botanical leaf green, and law-book terracotta."
---

## Overview

**Legit — Tunas Botanical Editorial** is a warm, approachable design system built for Indonesian law students (*mahasiswa hukum*) discovering their legal career path through **Pohon Karier Hukum**. Inspired by the calm, human-centered editorial clarity of `heyaristotle.com`, it pairs a **clean white background** (`#FFFFFF`) and generous breathing room with the friendly personality of **Tunas**—a curious, bespectacled sprout mascot carrying a terracotta law book.

The visual language blends **Minimalism** (clean white canvas, crisp editorial hierarchy, unhurried whitespace) with **Organic Editorial Warmth** (softly rounded shapes, botanical green primary actions, and warm terracotta accents). Rather than feeling like an intimidating legal textbook or a cold psychometric test, every surface feels like an encouraging study companion—culminating in an interactive **Pohon Karier Hukum** preview right on the landing page.

## Colors

The palette is anchored on a **clean white canvas** (`#FFFFFF`) so Tunas illustrations, 16 native Indonesian Career Tree cards, and interactive quiz previews stand out effortlessly. Colors are derived directly from the Tunas mascot:

- **Primary (Botanical Leaf Green — `#26521A` / `#3E6B30`):** Drawn from Tunas's sprouting leaves and bandana. Represents growth, clarity, and primary calls to action.
- **Secondary (Law Book Terracotta — `#A53C1A`):** Drawn from Tunas's hardcover law book. Used for warm editorial highlights, active season badges, and secondary actions.
- **Tertiary (Golden Scales Ochre — `#664000` / `#C98A2C`):** Drawn from the golden scales of justice on Tunas's book. Used for match percentages, milestones, and achievement callouts.
- **Clean White & Warm Stone Surfaces:** Light mode uses pure `#FFFFFF` for `background` and `surface`, with subtle warm-tinted containers (`#F9F7F3`, `#F4F1EA`) to separate interactive cards without visual clutter.

```yaml
colors:
  tunas-leaf: "#3E6B30"
  tunas-book: "#B84A27"
  tunas-gold: "#C98A2C"
  tunas-cream: "#FAF4DF"
  light:
    primary: "#26521A"
    on-primary: "#FFFFFF"
    primary-container: "#3E6B30"
    on-primary-container: "#FFFFFF"
    secondary: "#A53C1A"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFEDE8"
    on-secondary-container: "#6E1B00"
    tertiary: "#664000"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEEDD"
    on-tertiary-container: "#462B00"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFFFFF"
    on-background: "#1E1B16"
    surface: "#FFFFFF"
    surface-dim: "#EFECE6"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FAF8F5"
    surface-container: "#F4F1EA"
    surface-container-high: "#EEE9DF"
    surface-container-highest: "#E8E2D9"
    on-surface: "#1E1B16"
    surface-variant: "#E6ECE1"
    on-surface-variant: "#42493E"
    outline: "#72796D"
    outline-variant: "#D5DBD0"
    inverse-surface: "#33302A"
    inverse-on-surface: "#F6F0E7"
    inverse-primary: "#A1D48D"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#A1D48D"
    on-primary: "#0C3903"
    primary-container: "#3E6B30"
    on-primary-container: "#E2FAD7"
    secondary: "#FFB59F"
    on-secondary: "#5E1600"
    secondary-container: "#872705"
    on-secondary-container: "#FFDAD0"
    tertiary: "#FFB958"
    on-tertiary: "#462B00"
    tertiary-container: "#865600"
    on-tertiary-container: "#FFE8CC"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#15130E"
    on-background: "#E8E2D9"
    surface: "#15130E"
    surface-dim: "#15130E"
    surface-bright: "#3C3933"
    surface-container-lowest: "#100E09"
    surface-container-low: "#1E1B16"
    surface-container: "#221F1A"
    surface-container-high: "#2C2A24"
    surface-container-highest: "#37342F"
    on-surface: "#E8E2D9"
    surface-variant: "#42493E"
    on-surface-variant: "#C2C9BA"
    outline: "#8C9386"
    outline-variant: "#42493E"
    inverse-surface: "#E8E2D9"
    inverse-on-surface: "#33302A"
    inverse-primary: "#3C692E"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

A warm editorial pairing that balances scholarly credibility with student-friendly readability:

- **Crimson Pro** (Headline): An expressive Old Style Garalde serif for hero statements, Career Tree species titles, and season headings.
- **Recursive** (Body): A friendly, open-aperture humanist sans-serif for narrative quiz events, opportunity descriptions, and UI controls—legible in both Bahasa Indonesia and English.
- **Spline Sans Mono** (Mono): Used with tabular numerals for 12-dimension scores, match percentages (`79%`), and deadline counters.

```yaml
typography:
  display-lg:
    fontFamily: "Crimson Pro"
    fontSize: 52px
    fontWeight: 600
    lineHeight: 58px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.4px
  display-md:
    fontFamily: "Crimson Pro"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 46px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Crimson Pro"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.15px
  headline-md:
    fontFamily: "Crimson Pro"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Recursive"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Recursive"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Recursive"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Recursive"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0.1px
  body-sm:
    fontFamily: "Recursive"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Recursive"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.15px
  label-sm:
    fontFamily: "Recursive"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **Fluid Grid** on mobile (`< 768px`, 16px–20px page margins) and a **Fixed-Max-Width Grid** (`max-width: 1200px`) on tablet and desktop, built on an **8px base spacing unit** (with a 4px half-step for compact badge and icon padding).

- **Landing Hero & Interactive Preview:** Centered editorial hero with Tunas mascot illustration, followed immediately by an interactive **Pohon Karier Hukum** preview card framed with generous vertical whitespace (`64px`–`96px` section gaps) so the clean white background never feels cramped.
- **Assessment & Directory Grids:** Quiz views constrain narrative reading width to `680px` for effortless focus; the 16-tree Forest Explorer and Opportunities directory use a responsive 1 / 2 / 3-column grid with `24px` gutters.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

On a clean white background, hierarchy relies on **tonal surface shifts and delicate 1px hairline borders** (`outline-variant` `#D5DBD0`) rather than heavy drop shadows.

- **Cards & Panels:** Rest flat on `#FFFFFF` or `#FAF8F5` with a crisp `1px solid` `outline-variant` border.
- **Interactive Preview & Elevated Popovers:** Use a soft, warm-tinted ambient shadow (`0 12px 32px -8px rgba(30, 27, 22, 0.08)`) to lift the interactive **Pohon Karier Hukum** landing preview and active quiz cards gently off the white page.
- **Mascot Framing:** Tunas illustrations (`tunas-hero.png`, `tunas-reading.png`, `tunas-avatar.png`) sit directly on the clean white background or inside soft `#FAF4DF` (`tunas-cream`) circular/arched medallions—echoing the architectural arch motif of `heyaristotle.com` in a light, airy register.

## Shapes

Shapes are **softly rounded and organic**, echoing Tunas's round eyeglasses and leaf silhouette. Sharp 90-degree corners are avoided on interactive elements.

- **Buttons & Pills:** `full` (`9999px`) for primary CTAs, cluster filter chips, and status badges.
- **Cards & Interactive Preview Containers:** `lg` (`20px`) or `xl` (`28px`) for generous, friendly framing.
- **Inputs & Option Rows:** `md` (`14px`) for tactile, approachable tap targets.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 14px
  lg: 20px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Motion feels **organic and unhurried**—like a sprout turning toward sunlight—while keeping UI feedback crisp and immediate.

- **Interactive controls** (quiz option selection, filter pills, buttons) respond within `120ms` using `ease-out` on `transform` and `background-color`.
- **Surface transitions & tree growth stages** (`seed` -> `sprout` -> `trunk` -> `canopy`) enter smoothly over `320ms` with a decelerating cubic-bezier curve.
- **Restraint:** Respect `prefers-reduced-motion`; never loop decorative animations or animate layout-thrashing properties.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  tree-grow:
    duration: 360ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
```

## Voice & Content Strategy

Legit speaks like **Tunas—a warm, observant senior law student and mentor** who makes career reflection feel encouraging rather than daunting.

- **Tone:** Friendly, clear, and grounded; never bureaucratic, clinical, or salesy.
- **Bilingual Parity (ID / EN):** Every label, narrative event, and disclaimer supports seamless switching between Bahasa Indonesia and English.
- **Capitalisation:** Sentence case for headings, buttons, and option cards; Title Case only for proper nouns (*Pohon Karier Hukum*, *Fakultas Hukum*, Career Tree species like *Pohon Kenari*).
- **Action Labels:** Outcome-oriented verb phrases (*"Mulai Pohon Karier"* / *"Start Career Tree"*, *"Lihat Peluang"* / *"Explore Opportunities"*).
- **Transparency:** Always frame assessment results as reflective guidance (*"Alat refleksi minat berbasis literatur"* / *"Literature-based career reflection tool"*), never a clinical diagnosis.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
