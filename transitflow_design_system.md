---
name: "TransitFlow"
description: "A bright, friendly, high-clarity design system for the TransitFlow bus ticket booking and fleet administration web application."
---

## Overview

TransitFlow pairs consumer-grade warmth with operational clarity. Designed for both everyday travelers booking intercity bus seats and operations administrators managing routes, schedules, and fleets, the interface feels approachable, fast, and trustworthy rather than sterile or bureaucratic.

The visual direction blends **Modern Minimalism** with **Soft Tonal Layering**: crisp pure-white card surfaces float over a cool periwinkle-tinted canvas, anchored by a deep royal cobalt primary and punctuated by warm golden-amber actions and soft cream callout surfaces. Generous corner radii, diffused blue-tinted shadows, and playful flat-vector illustrations keep complex booking and scheduling workflows calm and scannable.

## Colors

The palette is built around a royal cobalt primary (`#2638B5` / `#001A9E`) that conveys reliability and transit authority, balanced by a warm golden-amber accent (`#FEB700`) reserved for primary calls to action, active selections, and high-priority highlights. Soft periwinkle-tinted neutrals (`#F4F2FD` to `#FBF8FF`) replace harsh gray borders with gentle tonal separation, while a warm cream tint (`#FFEED8`) highlights promotional banners and active contextual badges.

- **Primary:** Royal cobalt used for brand marks, active navigation states, key summary panels, and primary focus rings.
- **Secondary:** Warm golden amber used sparingly for primary conversion buttons, selected date/seat states, and live count badges.
- **Neutral Surfaces:** Crisp white (`#FFFFFF`) elevated cards resting on a soft periwinkle-white canvas (`#FBF8FF` / `#F4F2FD`).
- **Semantic Status:** Dedicated green, amber-brown, and crimson tokens communicate booking status, schedule delays, and form validation errors—never used decoratively.

```yaml
colors:
  amber-tint: "#FFEED8"
  on-amber-tint: "#271900"
  success: "#15803D"
  on-success: "#FFFFFF"
  light:
    primary: "#001A9E"
    on-primary: "#FFFFFF"
    primary-container: "#2638B5"
    on-primary-container: "#FFFFFF"
    secondary: "#7C5800"
    on-secondary: "#FFFFFF"
    secondary-container: "#FEB700"
    on-secondary-container: "#1A1B23"
    tertiary: "#5F1B00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#852900"
    on-tertiary-container: "#FF9F7E"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F4F6FD"
    on-background: "#1A1B23"
    surface: "#FBF8FF"
    surface-dim: "#DBD9E3"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F2FD"
    surface-container: "#EFECF7"
    surface-container-high: "#E9E7F2"
    surface-container-highest: "#E3E1EC"
    on-surface: "#1A1B23"
    surface-variant: "#E2E1F2"
    on-surface-variant: "#454654"
    outline: "#757685"
    outline-variant: "#C5C5D6"
    inverse-surface: "#2F3038"
    inverse-on-surface: "#F1EFFA"
    inverse-primary: "#BCC2FF"
  dark:
    primary: "#BCC2FF"
    on-primary: "#001999"
    primary-container: "#2638B5"
    on-primary-container: "#FFFFFF"
    secondary: "#FFDB9D"
    on-secondary: "#412D00"
    secondary-container: "#FEB700"
    on-secondary-container: "#1A1B23"
    tertiary: "#FFB59C"
    on-tertiary: "#5C1A00"
    tertiary-container: "#852900"
    on-tertiary-container: "#FF9F7E"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#12131A"
    on-background: "#E3E1EC"
    surface: "#12131A"
    surface-dim: "#12131A"
    surface-bright: "#383841"
    surface-container-lowest: "#0D0E15"
    surface-container-low: "#1A1B23"
    surface-container: "#1E1F27"
    surface-container-high: "#292931"
    surface-container-highest: "#34343C"
    on-surface: "#E3E1EC"
    surface-variant: "#454654"
    on-surface-variant: "#C5C5D6"
    outline: "#8F8F9F"
    outline-variant: "#454654"
    inverse-surface: "#E3E1EC"
    inverse-on-surface: "#2F3038"
    inverse-primary: "#4051CC"
```

## Typography

TransitFlow uses a three-family Google Fonts pairing to balance friendly character with operational precision:

- **Mulish** for display and headline levels: its rounded geometric terminals give titles a welcoming, modern transit feel.
- **Instrument Sans** for body copy, form inputs, and UI labels: clean Neo-Grotesque proportions ensure crisp legibility at small sizes in dense schedules and admin tables.
- **Spline Sans Mono** for ticket codes, route IDs, seat numbers, and timestamps, always paired with `tabular-nums` for vertical alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Mulish"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 30px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Mulish"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Mulish"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Mulish"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

The layout follows a **12-column Fixed-Max-Width Grid** (`1280px` max container width) on desktop and a **Fluid 4-column Grid** on mobile (`390px`), built on a strict **4px / 8px** spacing scale.

- **Split-panel workspace pattern:** Primary booking and auth screens pair a clean white operational panel with a royal cobalt (`primary-container`) contextual panel or summary rail, keeping focus on one primary action at a time.
- **Component vs. layout spacing:** Internal component padding uses `gutter-xs` (`4px`) through `gutter-lg` (`24px`), while page-level section gaps and card grids use `gutter-xl` (`32px`), `section` (`48px`), and `page-margin` (`24px` mobile / `40px` desktop).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through **Tonal Layering** and **Soft Ambient Blue-Tinted Shadows** rather than heavy 1px borders:

- **Base Canvas:** Soft periwinkle-tinted background (`background: #F4F6FD`).
- **Primary Containers & Cards:** Crisp pure white (`surface-container-lowest: #FFFFFF`) lifted with a soft diffused shadow (`0 20px 50px -12px rgba(38, 56, 181, 0.10)`).
- **Inset Controls & Secondary Chips:** Subtle tonal fills (`surface-container-low: #F4F2FD`) with `outline-variant` borders only on interactive form inputs to guarantee clear hit targets.
- **Primary Amber CTA Glow:** Selected date chips and primary amber buttons carry a subtle warm ambient glow (`0 8px 20px -4px rgba(254, 183, 0, 0.35)`).

## Shapes

TransitFlow uses friendly, approachable rounded corners that scale proportionally with container size. When nesting a rounded element inside a padded container, step the inner radius down (`inner ≈ outer - padding`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, responsive, and purposeful. Interactive state changes (hover, focus, seat toggle, button press) settle quickly so booking and admin workflows feel immediate, while panels and modals decelerate smoothly into place. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color properties.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, reassuring, and concise. Avoid corporate jargon ("leverage", "synergy") and playful filler; write like a helpful station coordinator.
- **Capitalisation:** Sentence case for headings, form labels, helper text, and navigation items. Title case only for proper nouns (cities, route names, brand).
- **Terminology:** Use **Route** (not "trip" or "journey"), **Coach** (not "vehicle" or "bus unit"), **Seat** (not "spot"), and **Operator** / **Admin** consistently.
- **Button and action labels:** Action-oriented verb phrases naming the outcome (`Sign in to Admin Console`, `Confirm 3 Seats`, `Publish Schedule`) rather than generic `Submit` or `OK`.
- **Numbers, dates, and units:** Use `tabular-nums` for all fares (`$55.50`), seat counts, departure times (`08:30 AM`), and route IDs (`RT-402`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
