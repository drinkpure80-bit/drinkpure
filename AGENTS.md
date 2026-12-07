## Project Architecture

- **Repository:** Avoid rewriting published Git history. Regenerate generated files with their tooling, and keep secret values out of the repository.

- **Routing:** Keep TanStack Start file-based routes under `drinkpure-ui/src/routes/` (with `products.index.tsx` and `products.$slug.tsx` as sibling leaves, and `/contact` typed search prefill for `plan` and `product`), never React Router. Why: this project runs on TanStack Start v1 with automatic code splitting and route-tree generation.
- **Content & Pricing Config:** Centralize brand name, currency, base jar price, and contact details in `drinkpure-ui/src/config/site.ts`, and keep product, plan, partner, and comparison datasets in `drinkpure-ui/src/data/`. Why: lets copy, pricing, or currency change without editing UI components.
- **Design Tokens:** Define all semantic colors (in `oklch`), font families, spacing, and subtle motion rules in `drinkpure-ui/src/styles.css` rather than hardcoding colors in components. Why: ensures a single source of truth for theming and accessibility.
- **Motion Visibility:** Keep shared entrance content visible in its initial render and use only subtle position changes. Why: delayed hydration or reduced-motion preferences must never hide essential page content.
