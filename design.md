# Ooru Utsava — Design System Document

**Version**: 1.0 | **Updated**: 2026-09-20  
**Source**: Extracted from Stitch UI designs (Project ID: 558098654852126513)

---

## Color Palette

### Primary Colors (Burnt Orange — Temple / Festival warmth)
| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#a23a00` | Primary buttons, active nav, headings accent |
| `primary-container` | `#cb4a00` | Hover states, filled containers |
| `primary-fixed` | `#ffdbce` | Soft backgrounds, tags |
| `primary-fixed-dim` | `#ffb598` | Inverse primary, warm accents |
| `on-primary` | `#ffffff` | Text on primary backgrounds |
| `on-primary-container` | `#fffbff` | Text on primary containers |
| `on-primary-fixed` | `#370e00` | Text on primary-fixed |

### Secondary Colors (Deep Rose — Cultural warmth)
| Token | Hex | Usage |
|-------|-----|-------|
| `secondary` | `#a13c46` | Date badges, announcement bar, sub-accents |
| `secondary-container` | `#fe848c` | Hover variants |
| `secondary-fixed` | `#ffdada` | Soft rose backgrounds, trending chips |
| `on-secondary` | `#ffffff` | Text on secondary |
| `on-secondary-fixed` | `#40000c` | Text on secondary-fixed |

### Tertiary Colors (Teal — Nature / Health / Seva)
| Token | Hex | Usage |
|-------|-----|-------|
| `tertiary` | `#006860` | Health badges, verified icons, teal accents |
| `tertiary-container` | `#248279` | Teal containers |
| `tertiary-fixed` | `#9cf2e8` | Soft teal backgrounds |
| `on-tertiary` | `#ffffff` | Text on tertiary |

### Surface Colors (Warm Cream Foundation)
| Token | Hex | Usage |
|-------|-----|-------|
| `surface` / `background` | `#fff8f5` | Page background |
| `surface-container-lowest` | `#ffffff` | Card backgrounds |
| `surface-container-low` | `#fdf1ec` | Input backgrounds, subtle containers |
| `surface-container` | `#f7ece6` | Separator areas |
| `surface-container-high` | `#f1e6e1` | Hover states, secondary buttons |
| `surface-container-highest` | `#ebe0db` | Active states |
| `on-surface` | `#201b18` | Primary text |
| `on-surface-variant` | `#5a4138` | Secondary text |

### System Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `error` | `#ba1a1a` | Error states, destructive actions |
| `error-container` | `#ffdad6` | Error backgrounds |
| `outline` | `#8e7166` | Placeholder text, borders |
| `outline-variant` | `#e2bfb2` | Subtle dividers |

---

## Typography

### Font Families
| Role | Font | Weights |
|------|------|---------|
| **Headings** (display, headline) | `Epilogue` | 600, 700 |
| **Body** (body, label, title) | `Inter` | 400, 600, 700 |

### Type Scale
| Token | Size | Line Height | Weight | Letter Spacing |
|-------|------|-------------|--------|----------------|
| `display` | 48px | 56px | 700 | -0.02em |
| `display-mobile` | 34px | 42px | 700 | -0.01em |
| `headline-lg` | 32px | 40px | 700 | -0.015em |
| `headline-lg-mobile` | 26px | 32px | 700 | -0.01em |
| `headline-md` | 24px | 32px | 600 | — |
| `headline-sm` | 20px | 28px | 600 | — |
| `title-md` | 18px | 24px | 600 | — |
| `body-lg` | 16px | 24px | 400 | — |
| `body-md` | 14px | 20px | 400 | — |
| `body-sm` | 12px | 16px | 400 | — |
| `label-lg` | 14px | 20px | 600 | 0.01em |
| `label-md` | 12px | 16px | 600 | 0.02em |
| `label-sm` | 11px | 14px | 700 | 0.04em |

---

## Spacing System

| Token | Value | Usage |
|-------|-------|-------|
| `space-xs` | 0.25rem (4px) | Tight gaps |
| `space-sm` | 0.5rem (8px) | Small gaps |
| `space-md` | 1rem (16px) | Default spacing |
| `space-lg` | 1.5rem (24px) | Section gaps |
| `space-xl` | 2rem (32px) | Large gaps |
| `margin` | 1rem | Mobile page margin |
| `margin-tablet` | 2rem | Tablet page margin |
| `margin-desktop` | 3rem | Desktop page margin |
| `gutter` | 1rem | Grid gutter mobile |
| `gutter-tablet` | 1.5rem | Grid gutter tablet |
| `gutter-desktop` | 2rem | Grid gutter desktop |

---

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `DEFAULT` | 0.25rem (4px) | Small elements, tags |
| `lg` | 0.5rem (8px) | Buttons, inputs |
| `xl` | 0.75rem (12px) | Cards, panels |
| `2xl` | 1rem (16px) | Large cards |
| `3xl` | 1.5rem (24px) | Hero cards, modals |
| `full` | 9999px | Pills, chips, avatars |

---

## Component Patterns

### Event Card (from Stitch)
- **Container**: `bg-surface-container-lowest rounded-2xl shadow-sm hover:shadow-xl`
- **Image**: `h-48 object-cover` with `group-hover:scale-105` zoom
- **Gradient overlay**: `bg-gradient-to-t from-black/60 via-transparent to-transparent`
- **Date badge**: `bg-secondary text-on-secondary rounded-md px-2.5 py-1` (top-left)
- **Category pill**: `bg-surface-container-lowest/90 backdrop-blur-sm rounded-full` (top-right)
- **Title**: `font-title-md text-on-surface font-bold group-hover:text-primary`
- **Footer**: Organizer avatar + verified badge + bookmark button

### Category Chip
- **Active**: `bg-primary text-on-primary shadow-sm rounded-full`
- **Inactive**: `bg-surface-container-low text-on-surface hover:bg-surface-container rounded-full`
- **Icon**: Material Symbols Outlined, `text-base`

### Button Variants
| Variant | Classes |
|---------|---------|
| **Primary** | `bg-primary text-on-primary hover:bg-primary-container rounded-xl` |
| **Secondary** | `bg-surface-container-high text-on-surface hover:bg-surface-container-highest rounded-xl` |
| **Outline** | `border border-outline text-on-surface hover:bg-surface-container-low rounded-xl` |
| **Icon** | `p-2 rounded-full text-on-surface-variant hover:bg-surface-container-high` |

### Announcement Bar
- `bg-secondary text-on-secondary py-1.5 text-center text-label-sm`
- Fixed at top, part of the sticky header

### Navbar
- `bg-surface/90 backdrop-blur-xl` with `shadow-[0_1px_8px_rgba(0,0,0,0.04)]`
- Height: `h-16`
- Max-width: `max-w-7xl mx-auto`

---

## Icons

**Library**: Google Material Symbols Outlined  
**Import**: `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined`  
**Usage**: `<span class="material-symbols-outlined">icon_name</span>`

### Key Icons Used
| Context | Icon Name |
|---------|-----------|
| Search | `search` |
| Location | `location_on`, `location_city`, `pin_drop` |
| Calendar | `calendar_month`, `event_available`, `schedule` |
| Category | `temple_hindu`, `theater_comedy`, `sports_volleyball`, `health_and_safety`, `storefront`, `school` |
| Actions | `bookmark`, `bookmark_add`, `notifications`, `add`, `share` |
| Verification | `verified` |
| Navigation | `arrow_forward`, `arrow_drop_down`, `home` |

---

## Responsive Breakpoints

| Breakpoint | Width | Columns | Margin |
|------------|-------|---------|--------|
| Mobile | < 640px | 1 | 1rem |
| Tablet (sm) | ≥ 640px | 2 | 2rem |
| Desktop (lg) | ≥ 1024px | 3-4 | 3rem |
| Wide (xl) | ≥ 1280px | 4+ | 3rem |

---

**Status**: 🟢 Finalized — Tokens integrated into `tailwind.config.js`
