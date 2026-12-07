# 02: Color Guide and Common CSS

> DrinkPure corporate water website. All colors, fonts and values are **placeholders** until you share brand assets. Because everything is a CSS variable, changing the brand later means editing one file (`tokens.css`).
> Related files: `01-tech-stack.md`, `03-pages-design-modules.md`

---

## 1. Design Direction

| Trait | Meaning |
|---|---|
| **Clean** | Lots of white space, light backgrounds |
| **Fresh** | Water-inspired blues and aqua |
| **Trustworthy** | Deep navy for text and anchors, no loud colors |
| **Corporate** | Restrained, consistent, rounded but not playful |

Light mode only for v1.

---

## 2. Color Palette

### 2.1 Brand colors

| Token | Hex | Use |
|---|---|---|
| `--color-primary-900` | `#06264A` | Deep navy: headings, footer background |
| `--color-primary-700` | `#0A4A8A` | Hover states, strong accents |
| `--color-primary-600` | `#0B5FAE` | **Main brand color**: primary buttons, links |
| `--color-primary-500` | `#1478CC` | Active and focus accents |
| `--color-primary-100` | `#DCEBFA` | Light tints, badges, icon backgrounds |
| `--color-primary-50` | `#F0F7FE` | Soft section backgrounds |

### 2.2 Accent (aqua)

| Token | Hex | Use |
|---|---|---|
| `--color-accent-600` | `#0E9AA7` | Highlights, checkmarks, small accents |
| `--color-accent-500` | `#14B8C4` | Decorative shapes, gradients |
| `--color-accent-100` | `#D5F3F5` | Light accent backgrounds |

### 2.3 Neutrals

| Token | Hex | Use |
|---|---|---|
| `--color-neutral-900` | `#0F1B2D` | Body text |
| `--color-neutral-700` | `#3B4A5E` | Secondary text |
| `--color-neutral-500` | `#6B7A8F` | Muted text, placeholders |
| `--color-neutral-300` | `#CBD5E1` | Borders |
| `--color-neutral-200` | `#E2E8F0` | Dividers, table lines |
| `--color-neutral-100` | `#F1F5F9` | Subtle backgrounds |
| `--color-white` | `#FFFFFF` | Page and card background |

### 2.4 Status colors

| Token | Hex | Use |
|---|---|---|
| `--color-success-600` | `#15803D` | Success message, "Yes" ticks, savings |
| `--color-success-100` | `#DCFCE7` | Success background |
| `--color-danger-600` | `#C62828` | Errors, "No" crosses |
| `--color-danger-100` | `#FDE8E8` | Error background |
| `--color-warning-600` | `#B45309` | Warnings |
| `--color-highlight-500` | `#F5B301` | "Most Popular" badge accent (use sparingly) |

---

## 3. Semantic Tokens (what components should use)

Components use these names, not raw palette names. This keeps design changes easy.

| Semantic token | Maps to | Used for |
|---|---|---|
| `--bg-page` | white | Page background |
| `--bg-section-alt` | primary-50 | Alternate section background |
| `--bg-card` | white | Cards |
| `--bg-dark` | primary-900 | Footer, dark banners |
| `--text-heading` | primary-900 | Headings |
| `--text-body` | neutral-900 | Body text |
| `--text-muted` | neutral-500 | Captions, helper text |
| `--text-on-dark` | white | Text over dark backgrounds |
| `--text-link` | primary-600 | Links |
| `--border-default` | neutral-300 | Inputs, cards |
| `--border-subtle` | neutral-200 | Dividers |
| `--focus-ring` | primary-500 | Keyboard focus outline |

---

## 4. Usage Rules

| Rule | Detail |
|---|---|
| **Ratio** | About 70% white and neutral, 20% blue, 10% accent |
| **Primary button** | Primary-600 background, white text |
| **One strong CTA per section** | Avoid several competing primary buttons |
| **"Most Popular" plan** | Primary-600 border plus highlight badge |
| **Links** | Primary-600, underline on hover |
| **Dark sections** | Only the footer and the final CTA banner |
| **Gradients** | Only primary-600 to accent-500, and only in the hero or CTA background |
| **Never** | Color alone to show meaning: pair every success or error color with an icon or text |

**Contrast:** the combinations above are chosen to be readable, but verify them with a contrast checker once real brand colors are chosen. Target WCAG AA: 4.5:1 for normal text and 3:1 for large text and UI borders. Avoid `neutral-500` text on tinted backgrounds for important content.

---

## 5. Typography

| Token | Value | Notes |
|---|---|---|
| `--font-heading` | `'Poppins', system-ui, sans-serif` | Placeholder |
| `--font-body` | `'Inter', system-ui, sans-serif` | Placeholder |
| Fallback | `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` | Used if fonts fail |

Load fonts with `<link>` tags in `index.html` and use `font-display: swap`.

### Type scale (fluid)

| Token | Size | Use |
|---|---|---|
| `--text-xs` | 0.75rem | Fine print |
| `--text-sm` | 0.875rem | Captions, labels |
| `--text-base` | 1rem | Body |
| `--text-lg` | 1.125rem | Lead paragraph |
| `--text-xl` | 1.25rem | Card titles |
| `--text-2xl` | `clamp(1.5rem, 1.2rem + 1vw, 1.875rem)` | Section sub-heading |
| `--text-3xl` | `clamp(1.875rem, 1.4rem + 1.6vw, 2.5rem)` | Section heading (h2) |
| `--text-4xl` | `clamp(2.25rem, 1.6rem + 2.6vw, 3.5rem)` | Hero heading (h1) |

Weights: 400 body, 500 labels, 600 buttons and card titles, 700 headings. Line height: 1.6 body, 1.2 headings.

---

## 6. Spacing, Radius, Shadow, Layout

| Token | Value |
|---|---|
| `--space-1` | 0.25rem |
| `--space-2` | 0.5rem |
| `--space-3` | 0.75rem |
| `--space-4` | 1rem |
| `--space-6` | 1.5rem |
| `--space-8` | 2rem |
| `--space-12` | 3rem |
| `--space-16` | 4rem |
| `--space-24` | 6rem |
| `--radius-sm` | 6px |
| `--radius-md` | 10px |
| `--radius-lg` | 16px |
| `--radius-pill` | 999px |
| `--shadow-sm` | `0 1px 2px rgba(6,38,74,.08)` |
| `--shadow-md` | `0 6px 18px rgba(6,38,74,.10)` |
| `--shadow-lg` | `0 16px 40px rgba(6,38,74,.14)` |
| `--container-max` | 1200px |
| `--header-height` | 72px |

### Breakpoints (reference)
CSS variables can't be used inside media queries, so write these values directly:

| Name | Min width |
|---|---|
| Mobile | default (320px+) |
| Tablet | `640px` and `768px` |
| Laptop | `1024px` |
| Desktop | `1280px` |

Write CSS mobile first with `@media (min-width: ...)`.

---

## 7. `src/styles/tokens.css`

```css
:root {
  /* brand */
  --color-primary-900: #06264a;
  --color-primary-700: #0a4a8a;
  --color-primary-600: #0b5fae;
  --color-primary-500: #1478cc;
  --color-primary-100: #dcebfa;
  --color-primary-50: #f0f7fe;

  /* accent */
  --color-accent-600: #0e9aa7;
  --color-accent-500: #14b8c4;
  --color-accent-100: #d5f3f5;

  /* neutrals */
  --color-neutral-900: #0f1b2d;
  --color-neutral-700: #3b4a5e;
  --color-neutral-500: #6b7a8f;
  --color-neutral-300: #cbd5e1;
  --color-neutral-200: #e2e8f0;
  --color-neutral-100: #f1f5f9;
  --color-white: #ffffff;

  /* status */
  --color-success-600: #15803d;
  --color-success-100: #dcfce7;
  --color-danger-600: #c62828;
  --color-danger-100: #fde8e8;
  --color-warning-600: #b45309;
  --color-highlight-500: #f5b301;

  /* semantic */
  --bg-page: var(--color-white);
  --bg-section-alt: var(--color-primary-50);
  --bg-card: var(--color-white);
  --bg-dark: var(--color-primary-900);
  --text-heading: var(--color-primary-900);
  --text-body: var(--color-neutral-900);
  --text-muted: var(--color-neutral-500);
  --text-on-dark: var(--color-white);
  --text-link: var(--color-primary-600);
  --border-default: var(--color-neutral-300);
  --border-subtle: var(--color-neutral-200);
  --focus-ring: var(--color-primary-500);

  /* typography */
  --font-heading: 'Poppins', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --font-body: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;
  --text-2xl: clamp(1.5rem, 1.2rem + 1vw, 1.875rem);
  --text-3xl: clamp(1.875rem, 1.4rem + 1.6vw, 2.5rem);
  --text-4xl: clamp(2.25rem, 1.6rem + 2.6vw, 3.5rem);

  /* spacing */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-24: 6rem;

  /* shape */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-pill: 999px;
  --shadow-sm: 0 1px 2px rgba(6, 38, 74, 0.08);
  --shadow-md: 0 6px 18px rgba(6, 38, 74, 0.1);
  --shadow-lg: 0 16px 40px rgba(6, 38, 74, 0.14);

  /* layout */
  --container-max: 1200px;
  --header-height: 72px;

  /* motion */
  --transition-fast: 150ms ease;
  --transition-base: 250ms ease;
}
```

---

## 8. `src/styles/globals.css`

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  font-family: var(--font-body);
  font-size: var(--text-base);
  line-height: 1.6;
  color: var(--text-body);
  background: var(--bg-page);
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4 {
  margin: 0 0 var(--space-4);
  font-family: var(--font-heading);
  color: var(--text-heading);
  line-height: 1.2;
  font-weight: 700;
}
h1 { font-size: var(--text-4xl); }
h2 { font-size: var(--text-3xl); }
h3 { font-size: var(--text-2xl); }
h4 { font-size: var(--text-xl); }

p { margin: 0 0 var(--space-4); }

a {
  color: var(--text-link);
  text-decoration: none;
}
a:hover { text-decoration: underline; }

img, svg, video {
  display: block;
  max-width: 100%;
  height: auto;
}

ul, ol { margin: 0; padding: 0; list-style: none; }

button, input, select, textarea {
  font: inherit;
  color: inherit;
}

button { cursor: pointer; }

:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 2px;
}

/* respect reduced motion */
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 9. `src/styles/utilities.css`

Small global helpers used across pages. Everything else stays in CSS Modules.

```css
.container {
  width: 100%;
  max-width: var(--container-max);
  margin-inline: auto;
  padding-inline: var(--space-4);
}
@media (min-width: 768px) {
  .container { padding-inline: var(--space-8); }
}

.section {
  padding-block: var(--space-12);
}
@media (min-width: 1024px) {
  .section { padding-block: var(--space-24); }
}
.sectionAlt { background: var(--bg-section-alt); }

.sectionHeader {
  max-width: 720px;
  margin: 0 auto var(--space-12);
  text-align: center;
}

.eyebrow {
  display: inline-block;
  margin-bottom: var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-accent-600);
}

.lead {
  font-size: var(--text-lg);
  color: var(--color-neutral-700);
}

.srOnly {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.skipLink {
  position: absolute;
  left: var(--space-4);
  top: -100px;
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary-600);
  color: var(--color-white);
  border-radius: var(--radius-sm);
  z-index: 1000;
}
.skipLink:focus { top: var(--space-4); }

/* responsive grids */
.grid { display: grid; gap: var(--space-6); }
.grid2, .grid3, .grid4 { grid-template-columns: 1fr; }
@media (min-width: 640px) {
  .grid2, .grid4 { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1024px) {
  .grid3 { grid-template-columns: repeat(3, 1fr); }
  .grid4 { grid-template-columns: repeat(4, 1fr); }
}
@media (min-width: 640px) and (max-width: 1023px) {
  .grid3 { grid-template-columns: repeat(2, 1fr); }
}

.textCenter { text-align: center; }
```

Import order in `main.tsx`:
```ts
import '@/styles/tokens.css';
import '@/styles/globals.css';
import '@/styles/utilities.css';
```

---

## 10. Shared Component Styles (CSS Modules patterns)

### Button (`Button.module.css`)
```css
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: 0.75rem 1.5rem;
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
  transition: background var(--transition-fast), color var(--transition-fast),
    border-color var(--transition-fast), transform var(--transition-fast);
}
.button:hover { text-decoration: none; transform: translateY(-1px); }
.button:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }

.primary { background: var(--color-primary-600); color: var(--color-white); }
.primary:hover { background: var(--color-primary-700); }

.outline { background: transparent; color: var(--color-primary-600); border-color: var(--color-primary-600); }
.outline:hover { background: var(--color-primary-50); }

.ghost { background: transparent; color: var(--color-primary-600); }
.ghost:hover { background: var(--color-primary-50); }

.onDark { background: var(--color-white); color: var(--color-primary-900); }

.sm { padding: 0.5rem 1rem; font-size: var(--text-sm); }
.lg { padding: 1rem 2rem; font-size: var(--text-lg); }
```

### Card (`Card.module.css`)
```css
.card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
}
.interactive { transition: transform var(--transition-base), box-shadow var(--transition-base); }
.interactive:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); }
```

### Badge (`Badge.module.css`)
```css
.badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: var(--radius-pill);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.info { background: var(--color-primary-100); color: var(--color-primary-700); }
.popular { background: var(--color-highlight-500); color: var(--color-primary-900); }
```

### Input (`Input.module.css`)
```css
.field { display: grid; gap: var(--space-2); }
.label { font-size: var(--text-sm); font-weight: 500; color: var(--text-body); }
.input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  background: var(--color-white);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.input::placeholder { color: var(--text-muted); }
.input:focus { border-color: var(--color-primary-500); outline: none; box-shadow: 0 0 0 3px var(--color-primary-100); }
.invalid { border-color: var(--color-danger-600); }
.error { font-size: var(--text-sm); color: var(--color-danger-600); }
.helper { font-size: var(--text-sm); color: var(--text-muted); }
```

---

## 11. Adding Dark Mode Later (optional)

Because components use semantic tokens, dark mode needs only an override block:
```css
[data-theme='dark'] {
  --bg-page: #0b1626;
  --bg-section-alt: #10213a;
  --bg-card: #132844;
  --text-heading: #ffffff;
  --text-body: #e2e8f0;
  --text-muted: #94a3b8;
  --border-default: #2a3f5e;
  --border-subtle: #1f3452;
}
```
Not part of v1.

---

## 12. Checklist When Real Brand Assets Arrive

- [ ] Replace primary, accent and neutral values in `tokens.css`
- [ ] Replace `--font-heading` and `--font-body` and the `<link>` tags
- [ ] Re-check contrast for text, buttons and badges
- [ ] Swap logo and favicon
- [ ] Review the hero and CTA gradient
