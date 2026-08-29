---
name: AttendEase
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45464d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#0058be'
  on-secondary: '#ffffff'
  secondary-container: '#2170e4'
  on-secondary-container: '#fefcff'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#271901'
  on-tertiary-container: '#98805d'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#fcdeb5'
  tertiary-fixed-dim: '#dec29a'
  on-tertiary-fixed: '#271901'
  on-tertiary-fixed-variant: '#574425'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  container-max: 1280px
  gutter: 24px
---

## Brand & Style

The design system is anchored in **Corporate Modernism** with a focus on precision and reliability. It is designed for administrators and employees who require high-density information to be digestible at a glance. The aesthetic leverages a "Software as a Service" (SaaS) visual language: clean interfaces, purposeful whitespace, and a high-contrast hierarchy that minimizes cognitive load.

The UI evokes an emotional response of **composed efficiency**. It avoids decorative flourishes in favor of functional clarity. By utilizing a "Surface" gray scale alongside deep navy tones, the design system establishes an institutional authority while remaining approachable through soft corner radii and fluid transitions.

## Colors

This design system utilizes a tiered color architecture to distinguish between structural elements and interactive cues.

- **Primary (#0F172A):** Used for persistent structural elements like sidebars, primary navigation, and heavy headings to provide a "grounded" feel.
- **Action Blue (#3B82F6):** Reserved exclusively for interactive elements, primary buttons, and active states to guide user intent.
- **Surface Grays:** A neutral scale built on Slate palettes to maintain a cool, professional temperature.
- **Status Semantic Palette:** 
    - **Present (Success):** Emerald green for positive confirmation.
    - **Late (Warning):** Amber for items requiring attention.
    - **Absent (Danger):** Rose/Red for critical gaps in data.

## Typography

The typography system relies on **Inter**, a typeface designed for screens. It utilizes a tight tracking (letter-spacing) for large display headers to maintain a premium "editorial" feel, while body text uses standard spacing for maximum legibility.

Data-heavy views should prioritize `body-sm` and `label-sm` to ensure high information density without clutter. All interactive labels use a medium or semi-bold weight to distinguish them from static content.

## Layout & Spacing

This design system employs a **12-column fluid grid** for main content areas, with a fixed sidebar navigation (280px). 

- **Spacing Rhythm:** Based on a 4px baseline grid. Padding within components should typically be `md` (16px), while section margins should use `2xl` (48px) to create the "premium" airy feel requested.
- **Mobile Adaptation:** On mobile devices, sidebars transition to a bottom-sheet or a full-screen overlay. Margins are reduced from `24px` to `16px` to maximize screen real estate.
- **Content Containers:** Dashboards are grouped into logical card modules with consistent `lg` (24px) spacing between them.

## Elevation & Depth

Hierarchy is established through **Ambient Shadows** and **Tonal Layering**. 

- **Level 0 (Canvas):** The base background (#F8FAFC).
- **Level 1 (Card/Surface):** White surfaces with a very subtle, highly diffused shadow (0px 2px 4px rgba(15, 23, 42, 0.05)).
- **Level 2 (Dropdowns/Modals):** Elevated surfaces with a more pronounced shadow (0px 10px 15px -3px rgba(15, 23, 42, 0.1)) to indicate temporary interaction.

Avoid heavy borders; use light 1px strokes in `#E2E8F0` for structural definition only when necessary to separate two white surfaces.

## Shapes

The shape language is defined by **pronounced roundness** to soften the professional tone. 

- **Main Components:** Buttons, Input fields, and Cards use the `rounded-2xl` (1rem / 16px) standard.
- **Small Elements:** Checkboxes and Chips use `rounded-md` (0.375rem / 6px) to maintain structural integrity at small scales.
- **Status Indicators:** Status "dots" or small badges should be fully circular (pill-shaped).

## Components

- **Buttons:** 
    - *Primary:* Action Blue background, white text, 16px rounded corners.
    - *Secondary:* Transparent background, Action Blue border and text.
- **Input Fields:** Soft gray background (#F1F5F9) or white with a subtle border. Focus states must use a 2px Action Blue ring.
- **Attendance Chips:** Small, high-contrast badges. Example: "Present" uses a light emerald background with dark emerald text.
- **Data Tables:** Clean, no vertical borders. Use horizontal dividers only. The header row should use a subtle gray background (#F8FAFC) and `label-md` typography.
- **Attendance Cards:** The core dashboard element. Must include a prominent status indicator, the user's name in `headline-md`, and a timestamp in `body-sm` (neutral color).
- **Navigation:** Sidebar links use a 4px left-accent bar in Action Blue when active, with a subtle light-blue background tint for the entire row.