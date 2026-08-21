---
name: Ogilloflex Car Hire
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#43474e'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#74777f'
  outline-variant: '#c4c6cf'
  surface-tint: '#476083'
  primary: '#000613'
  on-primary: '#ffffff'
  primary-container: '#001f3f'
  on-primary-container: '#6f88ad'
  inverse-primary: '#afc8f0'
  secondary: '#705d00'
  on-secondary: '#ffffff'
  secondary-container: '#fcd400'
  on-secondary-container: '#6e5c00'
  tertiary: '#060606'
  on-tertiary: '#ffffff'
  tertiary-container: '#1f1f1f'
  on-tertiary-container: '#878686'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d4e3ff'
  primary-fixed-dim: '#afc8f0'
  on-primary-fixed: '#001c3a'
  on-primary-fixed-variant: '#2f486a'
  secondary-fixed: '#ffe16d'
  secondary-fixed-dim: '#e9c400'
  on-secondary-fixed: '#221b00'
  on-secondary-fixed-variant: '#544600'
  tertiary-fixed: '#e4e2e1'
  tertiary-fixed-dim: '#c8c6c5'
  on-tertiary-fixed: '#1b1c1c'
  on-tertiary-fixed-variant: '#474747'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
typography:
  display-lg:
    fontFamily: Montserrat
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Montserrat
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
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 64px
  stack-sm: 12px
  stack-md: 24px
  stack-lg: 48px
---

## Brand & Style

This design system is built on a foundation of **Corporate Modernism** with a **Minimalist** execution. It targets a premium demographic within the Kenyan market, prioritizing trust, reliability, and local prestige. The visual language conveys the feeling of a high-end concierge service rather than a utility car rental.

The aesthetic is characterized by expansive white space, "surgical" application of high-energy accents, and high-fidelity photography. By utilizing a "clean-luxury" approach, the UI recedes to allow the vehicle inventory to become the primary visual driver. The atmosphere is sophisticated and orderly, ensuring a seamless booking experience that feels both high-tech and dependable.

## Colors

The palette is anchored by **Deep Navy Blue**, representing authority and professional stability. **Bright Gold** is reserved exclusively for high-priority conversion points and active states; it should never exceed 5% of the total screen real estate to maintain its premium impact.

- **Primary (Deep Navy):** Used for navigation backgrounds, primary buttons, and heavy headings.
- **Secondary (Gold):** Used for "Book Now" CTAs, star ratings, and price highlights.
- **Surface:** The primary background is pure white (#FFFFFF), with a very light neutral (#F8F9FA) used for section staggering.
- **Text:** Charcoal (#2C2C2C) provides high legibility without the harshness of pure black.

## Typography

The typography strategy pairs the geometric confidence of **Montserrat** for headings with the systematic clarity of **Inter** for functional text. 

- **Headlines:** Use Montserrat Bold/ExtraBold. Tighten letter-spacing on larger display sizes to create a "locked-in" automotive feel.
- **Body:** Use Inter for all reading contexts. Maintain a generous line-height (1.5x+) to ensure readability during the vehicle selection process.
- **Micro-copy:** Use "label-caps" for technical specifications (e.g., "AUTOMATIC", "DIESEL") to provide a structured, data-rich look.

## Layout & Spacing

The layout follows a **Fixed Grid** model on desktop (12 columns) and a fluid 4-column model on mobile. A strict 8px spacing power-of-two scale is used to define all vertical rhythms.

- **Desktop:** 1280px max-width container with 64px outer margins to evoke a spacious, high-end editorial feel.
- **Vehicle Grids:** Use a 3-column layout on desktop, collapsing to a single-column card view on mobile.
- **Padding:** Use generous internal padding in cards and containers (minimum 24px) to avoid visual clutter and maintain the premium "breathable" aesthetic.

## Elevation & Depth

This design system uses **Tonal Layering** and **Low-Contrast Outlines** rather than heavy shadows. Depth is conveyed through subtle differentiation in surface brightness.

- **Level 0 (Base):** White (#FFFFFF) for the main canvas.
- **Level 1 (Cards):** Use a 1px border (#E9ECEF) with an extremely soft, diffused shadow (0px 4px 20px rgba(0,0,0,0.04)).
- **Level 2 (Sticky Nav/Modals):** A slightly stronger shadow (0px 10px 30px rgba(0,31,63,0.08)) to indicate floating priority.
- **Glassmorphism:** Apply a `backdrop-filter: blur(10px)` to the sticky navigation bar to maintain context while scrolling through vehicle galleries.

## Shapes

The shape language is **Soft (0.25rem)**. This provides a balance between the precision of automotive engineering (sharp lines) and the approachability of a service brand. 

- **Buttons:** Small corner radius (4px) to maintain a professional, architectural look.
- **Vehicle Images:** Use the same 4px radius to ensure the photography feels integrated into the UI.
- **Inputs:** Maintain sharp, clean corners to reflect a "technical" and "trustworthy" data-entry environment.

## Components

### Sticky Navigation
The main navigation is a "Glassmorphism" bar. On scroll, it gains a thin 1px bottom border in Navy at 10% opacity. The logo is consistently placed on the left, with the primary CTA ("Join/Login") using a ghost-button style, and "Rent a Car" using a solid Navy style.

### Vehicle Cards
The most critical component. Features:
- **Aspect Ratio:** 16:9 high-resolution vehicle photography.
- **Title:** Montserrat SemiBold with the price per day floating to the right in Navy.
- **Specs:** A row of icons (Transmission, Fuel, Seats) using Charcoal at 60% opacity.
- **Interaction:** On hover, the image scales subtly (1.05x) and a "View Details" text appears with an arrow.

### Booking Interface
A modern, horizontal search bar anchored at the top of the fold or within a hero section. 
- **Fields:** Pick-up/Drop-off locations and Date Range use clean, minimalist icons.
- **Search Button:** The primary use case for the **Gold (#FFD700)** accent. Use Navy text on the Gold background for maximum contrast and visibility.

### Buttons & Inputs
- **Primary:** Navy background, White text.
- **Secondary (Action):** Gold background, Navy text.
- **Inputs:** 1px border (#CED4DA). On focus, the border changes to Navy with a subtle 2px outer glow.