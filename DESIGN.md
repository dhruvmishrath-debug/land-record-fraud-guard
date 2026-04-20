# Land Record Fraud Guard — Design Brief

## Purpose & Tone
Government authority portal for rural land record management and fraud detection. Tone: official, civic-minded, utilitarian. Designed for government officials with limited tech experience—clarity and accessibility prioritized over decorative flourish.

## Aesthetic Direction
Clean government portal—spacious cards, structured data tables, high-contrast typography. No decorative elements or animations. Trust through clarity. Accessible color contrast, large readable type, ample whitespace.

## Palette

| Token | Light OKLCH | Dark OKLCH | Purpose |
|-------|-----------|-----------|---------|
| Primary | 0.35 0.20 255 | 0.65 0.20 255 | Deep navy—governance, authority |
| Success | 0.55 0.15 142 | 0.60 0.15 142 | Deep green—approvals, verified |
| Warning | 0.63 0.20 45 | 0.68 0.20 45 | Amber—fraud alerts, pending |
| Destructive | 0.55 0.22 25 | 0.65 0.19 22 | Deep red—rejections, errors |
| Neutral | 0.90 0.02 70 | 0.25 0.02 70 | Greys—UI, borders, secondary |

## Typography
- **Display**: DM Sans (400) — headings, authority
- **Body**: General Sans (400) — all text, high legibility
- **Mono**: Geist Mono (400) — record IDs, data codes

## Structural Zones
- Header: Primary navy with white text, solid border-b, sticky
- Sidebar: Primary navy with white text, high contrast
- Main content: Light background, card-based layout with subtle borders
- Data tables: Striped rows, clear column headers, mono font for IDs
- Action panels: Elevated cards with card-accent-top border accent
- Footer: Muted background with border-t, text-muted-foreground

## Component Patterns
- Buttons: Primary (navy + white), Secondary (stone + dark text), Danger (red + white), Success (green + white)—all solid, no outlines
- Cards: White bg, subtle border, card-accent-top on important items, hover shadow-sm
- Data inputs: Light grey border, focus:ring-primary, large padding for accessibility
- Status badges: Success (green), Warning (amber), Error (red), Neutral (grey)—small rounded
- Transfer workflow: Progressive disclosure, clear validation states, explicit confirmation dialogs

## Motion
Minimal—focus on function. Smooth 0.3s transitions for interactive states only. No entrance animations.

## Signature Detail
Amber top-border accent (3px) on key cards (pending transfers, flagged records, alerts) to draw attention without being jarring.

## Constraints
- AA+ contrast in both light and dark mode
- Min 16px body text, 24px headings
- Large tap targets (44px minimum)
- High information density where needed (data tables), spacious elsewhere
- Dark mode: government officials working late—same hierarchy, adjusted for eye comfort
- No gradients, no blur effects, no generic AI aesthetic
