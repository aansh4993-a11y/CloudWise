---
name: "CloudWise Enterprise SaaS"
description: "Bright, precision-engineered enterprise SaaS design system inspired by Linear, Vercel, and Stripe for CloudWise."
---

## Overview

CloudWise is an intelligent cloud service-model recommendation and cost estimation platform ("Smarter Cloud. Better Decisions."). The design system embodies a **Corporate / Modern** and **Minimalist** technical aesthetic inspired by Linear, Vercel, and Stripe: crisp hairline borders, bright alabaster and pure white surfaces, restrained indigo and sky accents, and high-legibility typography built for engineering leaders, cloud architects, and FinOps teams.

The interface avoids excessive glassmorphism and generic decorative clutter. Hierarchy is established through subtle tonal surface stepping, tabular numerical alignment, and generous negative space.

## Colors

The palette anchors on a bright slate-white canvas (`#F8FAFC`) and pure white cards (`#FFFFFF`), paired with an indigo primary (`#4F46E5` / `#6366F1`), a deep sky secondary accent (`#0369A1`), and emerald green (`#15803D`) strictly for positive/success states.

- **Primary & Primary Accent:** `#4F46E5` serves as the accessible filled button background paired with `#FFFFFF` text (`on-primary`), while `#6366F1` (`primary-accent`) highlights active borders, focus rings, and chart series.
- **Secondary Accent:** `#0369A1` highlights secondary data series, links, and informational callouts with high contrast on light surfaces.
- **Success:** `#15803D` is reserved for positive savings, optimal suitability badges, and completion states.
- **Text Hierarchy:** `#0F172A` (`on-surface`) for primary headings and data values; `#475569` (`on-surface-variant`) for secondary labels, captions, and metadata.

```yaml
colors:
  primary: "#4F46E5"
  on-primary: "#FFFFFF"
  primary-accent: "#6366F1"
  primary-container: "#EEF2FF"
  on-primary-container: "#312E81"
  secondary: "#0369A1"
  on-secondary: "#FFFFFF"
  secondary-container: "#E0F2FE"
  on-secondary-container: "#0C4A6E"
  surface: "#F8FAFC"
  surface-container-low: "#F1F5F9"
  surface-container: "#FFFFFF"
  surface-container-high: "#E2E8F0"
  on-surface: "#0F172A"
  on-surface-variant: "#475569"
  outline: "#CBD5E1"
  outline-variant: "#E2E8F0"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#D97706"
  on-warning: "#2A2A2A"
  error: "#DC2626"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#7F1D1D"
```

## Typography

**Inter** is used across all display, headline, title, body, and UI label roles for its crisp geometric proportions and tabular numeral support. **Spline Sans Mono** is used for technical identifiers, region codes, pricing breakdowns, and configuration parameters.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.6px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.6px
  headline-md:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.4px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

CloudWise uses a **Desktop-First Responsive Grid**:
- **Authenticated App Shell:** A persistent `240px` left sidebar (`surface-container-low`) paired with a fluid main workspace (`max-w-7xl`) and a `64px` top header bar. On tablet/mobile viewports, the sidebar collapses behind a clean header drawer toggle.
- **Marketing & Auth Pages:** Centered container (`max-w-6xl` for landing, `max-w-md` for auth) with generous vertical breathing room.
- **Spacing Scale:** Built on an `8px` base unit (`4px` micro half-step) to keep card padding, form rows, and grid gutters aligned.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

Depth is communicated through **Tonal Layering** and **Low-Contrast Outlines** rather than heavy drop shadows or frosted-glass blurs:
- Base canvas sits at `#0B0F19` (`surface`), sidebars at `#0F1422` (`surface-container-low`), cards at `#111827` (`surface-container`), and interactive hover or elevated controls at `#1E293B` (`surface-container-high`).
- Cards and inputs carry crisp `1px` borders using `outline-variant` (`#1E293B`) or `outline` (`#334155`).
- Subtle top-to-bottom surface gradients (`from-surface-container to-surface`) may be used sparingly on hero or featured recommendation cards, never with neon glow blobs or excessive blur.

## Shapes

Corners are cleanly rounded to balance technical precision with modern SaaS warmth:
- Inputs, buttons, and small badges use `8px` (`DEFAULT`).
- Cards, modals, and data panels use `12px` (`md`) or `16px` (`lg`).
- Pills and status chips use `9999px` (`full`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, fast, and purposeful. Hover states and focus transitions respond within `120ms`; panel transitions and step changes decelerate smoothly over `220ms`. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color properties.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Clear, analytical, and direct—written for engineers, architects, and technical decision-makers. No marketing fluff or buzzwords.
- **Capitalisation:** Sentence case for headings, form labels, and table headers; Title Case for brand/product navigation items (e.g., Cloud Advisor, Cost Calculator, Provider Comparison).
- **Numbers & Estimates:** All currency values, percentages, and compute metrics use `tabular-nums`. All cost calculator figures are explicitly labeled as illustrative estimates.
- **Action Labels:** Verb-object phrasing (`Generate Recommendation`, `Save Estimate`, `Create Account`, `Compare Providers`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
