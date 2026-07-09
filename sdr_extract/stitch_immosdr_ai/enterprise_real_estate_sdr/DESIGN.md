---
name: Enterprise Real Estate SDR
colors:
  surface: '#f9f9ff'
  surface-dim: '#d3daea'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eefe'
  surface-container-high: '#e2e8f8'
  surface-container-highest: '#dce2f3'
  on-surface: '#151c27'
  on-surface-variant: '#444653'
  inverse-surface: '#2a313d'
  inverse-on-surface: '#ebf1ff'
  outline: '#757684'
  outline-variant: '#c4c5d5'
  surface-tint: '#3755c3'
  primary: '#00288e'
  on-primary: '#ffffff'
  primary-container: '#1e40af'
  on-primary-container: '#a8b8ff'
  inverse-primary: '#b8c4ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#4c2e00'
  on-tertiary: '#ffffff'
  tertiary-container: '#6b4200'
  on-tertiary-container: '#ffa929'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dde1ff'
  primary-fixed-dim: '#b8c4ff'
  on-primary-fixed: '#001453'
  on-primary-fixed-variant: '#173bab'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f9f9ff'
  on-background: '#151c27'
  surface-variant: '#dce2f3'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  container-margin: 24px
  gutter: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 24px
  inset-squish-sm: 4px 8px
  inset-squish-md: 8px 16px
---

## Brand & Style
The brand personality is **authoritative, efficient, and transparent**. This design system is built for Sales Development Representatives and Coordinators who manage high volumes of property leads and automated chat interactions. 

The visual style is **Enterprise Modern**. It focuses on high information density without sacrificing clarity. The aesthetic leverages a "Systematic Utility" approach: every visual element serves a functional purpose, using ample whitespace and structural alignment to reduce the cognitive load of data-heavy workflows. The UI should evoke a sense of calm control, ensuring that users can scan complex tables and chat logs to make split-second qualification decisions.

## Colors
The palette is rooted in professional reliability and status-driven communication:
- **Inmobiliaria Blue (Primary):** Used for primary actions, navigation states, and brand-critical elements. It signifies stability and institutional trust.
- **Qualified Green (Success):** Reserved for high-intent leads and successful conversion milestones.
- **Warm Orange (Warning):** Applied to leads requiring immediate follow-up or showing "lukewarm" engagement.
- **Not Qualified Gray (Neutral/Danger):** Used for discarded leads, secondary metadata, and inactive states to de-emphasize low-priority information.
- **Surface Strategy:** Use a very light gray background (`#F9FAFB`) to create a canvas that allows pure white cards to pop with subtle depth.

## Typography
This design system utilizes **Inter** for its exceptional legibility in data-dense environments and its neutral, modern tone. 

- **Hierarchy:** Lead names should always use `headline-sm` or `body-lg` (bold) to anchor the user's eye. 
- **Timestamps & Metadata:** Use `label-md` or `label-sm` in `neutral_color_hex` for secondary information like "Last Active" or "Source ID".
- **Chat Logs:** Interaction text uses `body-md` for optimal reading speed.
- **Numbers:** Data metrics (e.g., Lead Scores) should use `headline-md` with tabular lining figures to ensure vertical alignment in lists.

## Layout & Spacing
The layout follows a **Fixed-Fluid hybrid grid**. Sidebars and inspector panels remain fixed (typically 280px - 320px) to provide a persistent workspace, while the central data table or chat interface is fluid.

- **Rhythm:** Use a 4px baseline grid. Most elements should be separated by 16px (stack-md) to maintain a professional, airy feel despite high density.
- **Table Density:** Use "squished" padding (`inset-squish-sm`) for table rows to maximize the number of leads visible above the fold.
- **Breakpoints:**
  - **Desktop (1440px+):** 12-column grid, full visibility of filters and inspector.
  - **Tablet (768px - 1024px):** Collapse sidebar into a drawer; prioritize the lead list.
  - **Mobile:** Single column flow; use bottom-sheets for lead editing.

## Elevation & Depth
Depth is used sparingly to define hierarchy without cluttering the view.
- **Surface Layer:** The main background is flat.
- **Card Layer:** Lead cards and metric widgets use a very soft, diffused shadow (`0px 1px 3px rgba(0,0,0,0.1)`) and a subtle 1px border (`#E5E7EB`).
- **Interaction Layer:** Modals and dropdown menus use a higher elevation with a more pronounced shadow to suggest they are temporary and actionable.
- **Tonal Tiers:** Use subtle gray fills (`#F3F4F6`) to distinguish table headers from row content.

## Shapes
The shape language is **Soft and Precise**. 
- **Standard Elements:** Buttons, input fields, and lead cards use a `0.25rem` (4px) radius to maintain a professional, architectural feel.
- **Badges:** Status indicators use the `pill-shaped` (full round) style to contrast against the rectangular grid of the dashboard, making them instantly recognizable as status tags.

## Components
- **Buttons:** Primary buttons use `primary_color_hex` with white text. Ghost buttons (border only) are used for secondary actions like "View Archive."
- **Badges (Pill):** 
  - *Qualified:* Green background (10% opacity) + Green text.
  - *Warm:* Orange background (10% opacity) + Orange text.
  - *Discarded:* Gray background (10% opacity) + Gray text.
- **Chat Interface:** 
  - *Digital SDR:* Light blue background (`#EFF6FF`), aligned left.
  - *Lead:* White background with a subtle border, aligned right.
  - *System Events:* Centered, small gray text (e.g., "Lead qualified by AI").
- **Input Fields:** Use a clear 1px border. Focus state uses a 2px `primary_color_hex` ring.
- **Lead Cards:** Include a progress bar for "Profile Completeness" and a prominent "Qualify/Discard" toggle group.
- **Data Tables:** Feature "Sticky Headers" and a highlighted state for the "Active Lead" being reviewed.