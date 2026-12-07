# 03: Pages Design (Divided into Modules)

> DrinkPure corporate water website. Target: corporate offices.
> All copy, prices, numbers and names are **placeholders**.
> Related files: `01-tech-stack.md`, `02-color-guide-and-css.md`

---

## 1. Project Context

| Item | Details |
|---|---|
| Business | Premium alkaline water supplier |
| Audience | Corporate offices |
| Goal | Get offices to request a quote or start a Business / Business Pro plan |
| Main CTA | "Request a Corporate Quote" |
| Secondary CTA | "Compare Your Savings" |

### The 4 products *(placeholders)*

| # | Name | Slug | Size / Pack | Best for |
|---|---|---|---|---|
| 1 | Pure Alkaline Jar | `20l-jar` | 20L jar | Office dispensers |
| 2 | Pure Alkaline Bottle | `1l-bottle` | 1L, case of 12 | Desks and pantries |
| 3 | Pure Alkaline Bottle | `500ml-bottle` | 500ml, case of 24 | Meetings and visitors |
| 4 | Pure Alkaline Glass Bottle | `glass-bottle` | 330ml, premium | Boardrooms, client hospitality, optional branding |

**Each product has exactly one image.**

### Scope rules
- Included: Home, Products, Product Detail (x4), Corporate Plans, Compare, About, Contact, Privacy and Terms stubs, 404
- Not included: testimonials, FAQ page, Quality and Sourcing page, multi-image galleries

---

## 2. Module Map

Build the modules in this order. Later modules reuse earlier ones.

| Module | Name | Route(s) | Depends on |
|---|---|---|---|
| M0 | Shared Shell and UI | all | |
| M1 | Home | `/` | M0 |
| M2 | Products Overview | `/products` | M0 |
| M3 | Product Detail | `/products/:slug` | M0, M2, M7 form |
| M4 | Corporate Plans | `/plans` | M0 |
| M5 | Compare | `/compare` | M0 |
| M6 | About | `/about` | M0 |
| M7 | Contact and Quote Form | `/contact` | M0 |
| M8 | Legal Stubs and 404 | `/privacy`, `/terms`, `*` | M0 |

Build M7's `QuoteForm` early, since M3, M4 and M5 link to it.

---

## 3. Module M0: Shared Shell and UI

### 3.1 Header
- **Layout:** logo (left), nav links (center or right), "Request a Quote" button (right)
- **Links:** Products, Plans, Compare, About, Contact
- **Behavior:** sticky at top, white background with a subtle shadow after scrolling; active link highlighted (`NavLink`)
- **Mobile (below 1024px):** hamburger button opens a full-width menu panel; closes on route change; the quote button sits at the bottom of the panel
- **Height:** `--header-height` (72px)

### 3.2 Footer
- **Background:** `--bg-dark`, text on dark
- **Columns:** (1) logo and short description, (2) Products (4 links), (3) Company (Plans, Compare, About, Contact), (4) Contact details *(placeholder)*
- **Bottom bar:** copyright, Privacy and Terms links
- **Mobile:** columns stack, with 2 columns for the link groups where space allows

### 3.3 Sticky CTA
- Floating "Request a Quote" button, bottom right on desktop, full-width bar at the bottom on mobile
- Appears after scrolling past the hero; hidden on `/contact`

### 3.4 Other shell pieces
- `Layout`: skip link, header, `<main id="main">`, footer, sticky CTA
- `ScrollToTop`: scrolls to the top on route change
- Suspense loader: simple centered spinner

### 3.5 Shared UI components

| Component | Variants / notes |
|---|---|
| `Button` | primary, outline, ghost, onDark; sm, md, lg; can render as a router link |
| `Card` | plain, interactive (hover lift) |
| `Badge` | info, popular |
| `Input`, `Textarea` | label, helper text, error state |
| `Select` | Radix Select |
| `Checkbox`, `Radio` | styled native inputs |
| `Tooltip` | Radix Tooltip |
| `Tabs` | Radix Tabs |
| `Container`, `Section` | consistent width and spacing (uses classes from file 02) |

**Done when:** every route opens, header and footer show everywhere, shared components render consistently.

---

## 4. Module M1: Home (`/`)

**Purpose:** introduce the brand, show all 4 products, drive quote requests.

| # | Section | Layout | Content | Motion |
|---|---|---|---|---|
| 1 | **Hero** | Two columns on desktop (text left, product visual right), stacked on mobile | h1 "Premium alkaline water for high-performing workplaces", subline, two buttons (Request a Corporate Quote, Compare Your Savings), small trust line | Fade up, staggered |
| 2 | **Our 4 Products** | 4-column grid on desktop, 2 on tablet, 1 on mobile | `ProductCard` x4: one image, name, one-line benefit, "View details" link | Stagger slide up |
| 3 | **Why Choose Us** | 5 feature cards (3 + 2 on desktop) | Purity, pH balance, essential minerals, reliable delivery, custom branding, each with a Lucide icon | Scroll reveal |
| 4 | **How It Works** | 3 steps in a row with connecting line, stacked on mobile | 1 Choose your products, 2 Schedule deliveries, 3 We deliver to your office | Simple stagger |
| 5 | **Our App** | Two columns: phone mockup and text | h2 "Manage your water supply from one app", 4 features (one-tap reorder, delivery tracking, invoices, consumption reports), App Store and Google Play buttons *(placeholder)* | Mockup floats gently |
| 6 | **Trusted By** | Single row of logos and company names, wraps on mobile | 8 company logos with names *(placeholder)*. **No testimonials.** | Marquee, pauses on hover |
| 7 | **Stats Bar** | 4 numbers in a row, 2 x 2 on mobile | e.g. 500+ offices served, 99% on-time delivery, 4 products, 24h support *(placeholder)* | Count-up |
| 8 | **Final CTA** | Full-width dark banner | Heading, one line of text, "Request a Corporate Quote" button | None |

**Background rhythm:** white, white, alt, white, alt, white, brand, dark (alternate to separate sections).
**Done when:** all 8 sections render, links to product pages work, layout holds from 320px to 1440px.

---

## 5. Module M2: Products Overview (`/products`)

| # | Section | Content |
|---|---|---|
| 1 | **Page header** | h1 "Our Products", short intro line |
| 2 | **Product grid** | 4 `ProductCard`: image, name, size, best use case, "View details" |
| 3 | **Comparison table** | Columns = 4 products; rows = size, pH, packaging, best for |
| 4 | **CTA strip** | "Not sure what you need?" with a button to `/contact` |

**Responsive:** the table scrolls horizontally inside its own container on small screens (keep the first column sticky).
**Done when:** each card opens its detail page.

---

## 6. Module M3: Product Detail (`/products/:slug`)

One template, four products, driven by `data/products.ts`. Unknown slug shows the 404 page.

| # | Section | Content |
|---|---|---|
| 1 | **Breadcrumb** | Home / Products / Product name |
| 2 | **Hero** | **One image only** (left), name, pitch, size badge, "Request quote for this product" button to `/contact?product=<slug>` (right) |
| 3 | **Key specs** | Cards or table: volume, pH, TDS, packaging, with tooltips *(placeholder values)* |
| 4 | **Benefits and ideal use cases** | Two columns: benefits list and use-case list |
| 5 | **Pricing** | Bulk and tier table (quantity, price per unit) *(placeholder)* |
| 6 | **Related products** | The other 3 products as a simple grid |
| 7 | **Bottom CTA** | Quote button |

**Done when:** all four slugs render correct data, the quote button pre-ticks the matching product on the contact form.

---

## 7. Module M4: Corporate Plans (`/plans`)

Two plans only.

| # | Section | Content |
|---|---|---|
| 1 | **Header** | h1 "Plans built for offices", intro |
| 2 | **Plan cards** | Two cards side by side (stacked on mobile, Pro first on mobile is optional) |
| 3 | **Bottom note** | "Need something custom?" with a link to `/contact` |

### Plan comparison

| Feature | Business | Business Pro |
|---|---|---|
| Scheduled deliveries | Yes | Yes |
| Monthly quantity | Standard | Higher |
| Dedicated account manager | Yes | Yes |
| Invoicing | Yes | Yes |
| Custom branding | Optional | Optional |
| **Water dispenser** | No | **Yes** |
| **Dispenser maintenance** | No | **Yes, regular servicing** |
| Priority delivery | No | Yes |
| Premium support | No | Yes |
| Price | *(placeholder)* | *(placeholder)* |

### Card design
- **Business Pro** carries the **"Most Popular"** badge, a primary-600 border, larger shadow, and a slight scale-up on desktop.
- Included features show a check icon. Missing features show a dimmed cross with muted text.
- Buttons: "Get this plan" goes to `/contact?plan=business` or `/contact?plan=pro`. Pro uses the primary button, Business uses outline.

**Done when:** the two cards are visibly different and the buttons prefill the contact form.

---

## 8. Module M5: Compare (`/compare`)

| # | Section | Content |
|---|---|---|
| 1 | **Header** | h1 "See how much you could save", intro |
| 2 | **Savings calculator** | Form and results (below) |
| 3 | **Benefits comparison** | Other Suppliers vs DrinkPure table |
| 4 | **CTA** | "Get this price: Request a Quote" to `/contact` |

### 8.1 Calculator layout
- Desktop: inputs in the left card, results in the right card. Mobile: stacked.

**Inputs**

| Input | Rule |
|---|---|
| Jars needed per day | Required, greater than 0 |
| Cost of 1 jar you pay now | Required, greater than 0 |
| Working days per month | Optional, default 26, range 1 to 31 |

**Results** (Tabs: Monthly / Yearly)

| Card | Shows |
|---|---|
| **Your cost** | What they pay now |
| **Our cost** | Based on `ourPricePerJar` from config |
| **You save** | Amount and percentage, highlighted in success green, count-up animation |

**Formulas**
```
yourCost  = jarsPerDay * currentCostPerJar * period
ourCost   = jarsPerDay * ourPricePerJar    * period
saving    = yourCost - ourCost
savingPct = saving / yourCost * 100
```
`period`: monthly = `workingDaysPerMonth`, yearly = `workingDaysPerMonth * 12`.

**States**

| State | Behavior |
|---|---|
| Empty | Results show a prompt: "Enter your numbers to see your savings" |
| Invalid | Inline error under the field, no results |
| Negative saving | Friendly message ("You're already paying less than our listed price. Contact us for a custom quote") with no negative number shown |
| Positive saving | Full results with count-up |

### 8.2 Benefits comparison table
Two columns, **Other Suppliers** and **DrinkPure**, with check and cross icons *(placeholder rows)*:

| Benefit | Other Suppliers | DrinkPure |
|---|---|---|
| Consistent alkaline pH | Varies | Yes |
| Reliable scheduled delivery | Inconsistent | Yes |
| Dispenser and maintenance | Extra cost | Included in Business Pro |
| Custom branding | Rare | Yes |
| App and tracking | No | Yes |
| Monthly invoicing | Limited | Yes |

Mobile: each benefit becomes a stacked card showing both values.

**Done when:** calculator results match the formulas and every state above works.

---

## 9. Module M6: About (`/about`)

| # | Section | Content |
|---|---|---|
| 1 | **Header** | h1 "About DrinkPure" |
| 2 | **Story** | Two columns: text and one image *(placeholder)* |
| 3 | **Mission and values** | 3 or 4 value cards with icons |
| 4 | **Team** | Optional grid of 3 to 4 people *(placeholder)* |
| 5 | **CTA** | Quote button |

---

## 10. Module M7: Contact and Quote Form (`/contact`)

**Layout:** two columns on desktop (form left, contact details right), stacked on mobile.

### 10.1 QuoteForm fields

| Field | Type | Validation |
|---|---|---|
| Company name | Text | Required |
| Contact person | Text | Required |
| Work email | Email | Required, valid email |
| Phone | Text | Optional, simple pattern |
| Number of employees | Number | Required, min 1 |
| Products of interest | 4 checkboxes | At least one |
| Preferred plan | Radio: Business, Business Pro | Required |
| Delivery frequency | Select: Weekly, Bi-weekly, Monthly | Required |
| Message | Textarea | Optional, max length |

### 10.2 Behavior
- **Prefill from URL:** `?plan=business|pro` sets the plan, `?product=<slug>` ticks that product. Ignore unknown values.
- **Submit:** validates with Zod, logs the values, shows an **inline success message** and resets the form. No backend yet.
- **Errors:** shown under each field with an icon or text, never by color alone.
- **Loading state:** the button shows "Sending..." while submitting. The Vercel server submits to the Render API. The form confirms success after the quote and its email job are stored in Postgres. On failure it preserves the entered values. See [Authentication and Email](14-authentication-and-email.md).

### 10.3 Contact details panel
Phone, email, address, working hours and a map placeholder *(placeholder)*.

**Done when:** the form validates, prefill works from plan and product links, and success appears.

---

## 11. Module M8: Legal Stubs and 404

| Page | Route | Content |
|---|---|---|
| Privacy | `/privacy` | Placeholder headings and text |
| Terms | `/terms` | Placeholder headings and text |
| 404 | `*` | Friendly message, buttons to Home and Products |

---

## 12. Cross-Page Design Rules

| Topic | Rule |
|---|---|
| **Layout** | Use the `container` and `section` classes from file 02 |
| **Section rhythm** | Alternate white and `--bg-section-alt` backgrounds |
| **Headings** | One h1 per page, h2 for sections |
| **CTAs** | One primary button per section |
| **Motion** | Fade and slide only, once per element, disabled under reduced motion |
| **Images** | One image per product, explicit width and height, alt text |
| **Icons** | Lucide only, consistent size and stroke |
| **Responsive** | Mobile first, test at 320, 375, 768, 1024 and 1440px |
| **Accessibility** | Semantic landmarks, visible focus, labelled inputs, error text not color only |
| **Page titles** | `usePageTitle` on every page |

---

## 13. Placeholder Content Checklist

- [ ] Brand name, logo, colors, fonts
- [ ] 4 product names, slugs, specs, prices and images
- [ ] Plan prices and feature wording
- [ ] 8 company logos and names
- [ ] Stats numbers
- [ ] Our price per jar and currency
- [ ] App features and store links
- [ ] About text and team
- [ ] Contact details and map
- [ ] Privacy and Terms text

---

## 14. Suggested Build Order and Timeline

| Step | Modules | Time |
|---|---|---|
| 1 | M0 shell, UI components, tokens and global CSS | 1 day |
| 2 | Data, types, placeholder assets, config | 0.5 day |
| 3 | M7 form and schema, M1 Home | 1.5 days |
| 4 | M2 and M3 products | 1 day |
| 5 | M4 plans, M5 compare | 1.25 days |
| 6 | M6 About, M8 legal and 404 | 0.5 day |
| 7 | Animation, accessibility and QA | 1 day |
| 8 | Content handoff | 0.5 day |
| | **Total** | **~6.75 days** |
