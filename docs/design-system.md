# UI design system — source of truth

**Purpose:** implementable visual and content rules for this codebase's real stack (Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui on `@base-ui/react`, `style: "base-nova"`). Read it before building or restyling any screen, page, or UI component. Do not invent visual conventions, component variants, or copy tone ad hoc.

The visual language is a calm, flat, financial-tool look: warm bone canvas, one electric violet that drives every filled action, lilac tinted structure, and generous radii. It is derived from an external style reference (a `DESIGN.md` file). That file is design data only; this document is the authority for this project. When they conflict, this file wins.

---

## 0. Scope and sources

- **In scope:** the authenticated app (`src/app/(app)/**`), `/login`, and the public pages (`/precontrato`, `/contracts/view/*`, `/comprobantes/view/*`, plus their not-found pages).
- **Out of scope (own hardcoded palettes, never restyled by tokens):**
  - the contract image generator (`src/lib/contract-template`),
  - the payment receipt image generator (`src/lib/payment-receipt/generate-receipt-image.ts`),
  - the email templates (`src/lib/email/templates`).

  These are generated assets. They stay light-only and must not read CSS variables. A visual redesign must leave those paths unchanged.
- **Marketing components from the style reference are not part of this system** (banners, ratings, review blocks, video/play affordances). Do not build them.
- Tokens live in `src/app/globals.css`; fonts load in `src/app/layout.tsx` via `next/font/google`.

---

## 1. Foundations

### 1.1 Color

Primitives:

| Name | Value | Role |
|---|---|---|
| Electric violet | `#4823ff` | The only filled-CTA color, focus ring, links, key icons |
| Bone canvas | `#fafaf8` | Page background |
| Paper white | `#ffffff` | Card, popover, input surface |
| Lilac wash | `#ede9ff` | Soft fills, subtle separators |
| Periwinkle | `#d9d2ff` | Card and frame borders (decorative) |
| Obsidian ink | `#18161a` | Text |
| Midnight surface | `#1e1b22` | The single dark panel (login side panel) |
| Chartreuse | `#e7ff6e` | Rare highlight only (login eyebrow) |

Magenta and indigo-as-primary are removed. There are no `--brand-*` or `--accent-*` scales; semantic tokens hold literal hex values.

#### Semantic tokens, light (`:root`)

| Token | Value |
|---|---|
| background / foreground | `#fafaf8` / `#18161a` |
| card / card-foreground | `#ffffff` / `#18161a` |
| popover / popover-foreground | `#ffffff` / `#18161a` |
| primary / primary-foreground / primary-hover | `#4823ff` / `#ffffff` / `#3a14e6` |
| secondary / secondary-foreground | `#ede9ff` / `#2f1ab8` |
| muted / muted-foreground | `#f3f1f6` / `#5e596b` |
| accent / accent-foreground | `#f1eeff` / `#18161a` |
| border / border-subtle | `#d9d2ff` / `#ede9ff` |
| input (control edge) / ring | `#8a84a0` / `#4823ff` |
| destructive | `var(--danger-solid)` |
| success solid / bg / fg | `#147a4b` / `#e3f4ea` / `#0c5634` |
| warning solid / bg / fg | `#a35a00` / `#fdf0d5` / `#6f3d00` |
| danger solid / bg / fg | `#c8283b` / `#fde8eb` / `#911a2b` |
| info solid / bg / fg | `#1e66c8` / `#e4f0fe` / `#144c94` |
| highlight / highlight-foreground | `#e7ff6e` / `#18161a` |
| surface-inverse / surface-inverse-foreground | `#1e1b22` / `#fafaf8` |
| sidebar / sidebar-foreground | `#fafaf8` / `#18161a` |
| sidebar-primary (active bg) / -foreground | `#ede9ff` / `#3510e0` |
| sidebar-accent (hover) / -foreground | `#f1eeff` / `#18161a` |
| sidebar-border / sidebar-ring | `#ede9ff` / `#4823ff` |
| shadow-popover | `0 8px 24px -8px rgb(24 22 26 / 0.14), 0 0 0 1px rgb(24 22 26 / 0.04)` |

#### Semantic tokens, dark (`.dark`)

| Token | Value |
|---|---|
| background / foreground | `#121014` / `#f3f1f6` |
| card, popover / foreground | `#1c1a20` / `#f3f1f6` |
| primary / primary-foreground / primary-hover | `#8f8aff` / `#0f0c1f` / `#aaa6ff` |
| secondary / secondary-foreground | `#2a2540` / `#d9d2ff` |
| muted / muted-foreground | `#25222b` / `#aaa4b8` |
| accent / accent-foreground | `#2a2733` / `#f3f1f6` |
| border / border-subtle | `#34304a` / `#2a2733` |
| input / ring | `#6f6987` / `#8f8aff` |
| success solid / bg / fg | `#3dc485` / `#123323` / `#7ee0ae` |
| warning solid / bg / fg | `#f0a73a` / `#3a2808` / `#f8c97a` |
| danger solid / bg / fg | `#ff6b7a` / `#3d151b` / `#ffa3ad` |
| info solid / bg / fg | `#5aa2ff` / `#12284a` / `#a6ccff` |
| highlight / highlight-foreground | `#e7ff6e` / `#18161a` |
| surface-inverse / -foreground | `#1e1b22` / `#fafaf8` (only on the light-only login; unused in dark) |
| sidebar / sidebar-foreground | `#17151b` / `#f3f1f6` |
| sidebar-primary / -foreground | `#2a2540` / `#c4beff` |
| sidebar-accent / -foreground | `#2a2733` / `#f3f1f6` |
| sidebar-border / sidebar-ring | `#2a2733` / `#8f8aff` |
| shadow-popover | `0 8px 24px -8px rgb(0 0 0 / 0.5), 0 0 0 1px rgb(255 255 255 / 0.04)` |

Dark primary is `#8f8aff` with dark text `#0f0c1f`. The light violet `#4823ff` on the dark card is only 2.43:1, so it is not used there.

Borders: `--border` (`#d9d2ff`) for cards, frames, and dividers. `--border-subtle` (`#ede9ff`) for table rows and inner separators. `--input` is a stronger edge for form controls so the control boundary reaches 3:1 (WCAG 1.4.11). Lilac borders are decorative only (1.38:1 on the canvas; dark border on card 1.37:1) and are exempt from 1.4.11.

#### Contrast table

Every ratio was computed with the WCAG 2.x relative-luminance formula. Thresholds: 4.5 for text, 3.0 for UI components and graphics. Re-run the computation if any token value changes.

| Pair | Light | Dark |
|---|---|---|
| foreground/background | 17.20 | 16.87 |
| foreground/card | 17.97 | 15.37 |
| primary-fg/primary | 7.09 | 6.63 |
| primary-fg/primary-hover | 8.67 | 8.79 |
| primary as text / card | 7.09 | 5.95 |
| primary as text / background | 6.79 | 6.53 |
| primary as text / secondary | 5.98 | 5.04 |
| primary as text / muted | 6.33 | 5.40 |
| secondary-fg/secondary | 9.03 | 10.17 |
| muted-fg/background | 6.45 | 7.85 |
| muted-fg/card | 6.74 | 7.15 |
| muted-fg/muted | 6.01 | 6.49 |
| muted-fg/secondary | 5.68 | 6.06 |
| muted-fg/accent | 5.91 | 6.06 |
| accent-fg/accent | 15.76 | 13.03 |
| input edge/card (3.0) | 3.57 | 3.32 |
| input edge/background (3.0) | 3.41 | 3.65 |
| input edge/muted (3.0) | — | 3.01 (borderline, OK) |
| ring/background (3.0) | 6.79 | 6.53 |
| ring/card (3.0) | 7.09 | 5.95 |
| success fg/bg · solid/card · solid/bg | 7.68 · 5.36 · 5.13 | 8.64 · 7.74 · 8.50 |
| warning fg/bg · solid/card · solid/bg | 7.94 · 5.22 · 5.00 | 9.16 · 8.45 · 9.27 |
| danger fg/bg · solid/card · solid/bg | 7.51 · 5.49 · 5.26 | 8.40 · 6.27 · 6.88 |
| info fg/bg · solid/card · solid/bg | 7.30 · 5.54 · 5.30 | 8.89 · 6.61 · 7.25 |
| destructive text / danger-bg (button) | 4.69 | 5.78 |
| status dot (solid) / its bg (3.0) | ≥4.63 | ≥5.63 |
| sidebar-fg/sidebar | 17.20 | 16.15 |
| muted-fg/sidebar | 6.45 | 7.51 |
| active nav fg/bg | 7.69 | 8.46 |
| highlight-fg/highlight | 16.20 | 16.20 |
| inverse-fg/surface-inverse · chartreuse/inverse | 16.27 · 15.32 | n/a |
| chart-1..8 / card (3.0) | 7.09 4.62 4.24 4.16 3.87 5.93 4.22 5.59 | 5.95 5.75 7.93 8.17 6.61 6.68 7.80 6.43 |
| chart-1..8 / muted (event chip, 3.0) | 6.33 4.12 3.78 3.71 3.45 5.28 3.77 4.98 | 5.40 5.22 7.20 7.41 5.99 6.06 7.07 5.83 |

Muted text uses `#5e596b` (light). The previous values `#898b91` (3.26:1) and `#9e99ab` (2.64:1) fail AA and must not return.

### 1.2 Status to semantic map

Fixed domain logic, not styling preference. It must match the Prisma enums in spec §6 exactly and must not vary by screen. Info is now **blue**, so `pre_contract` never reads as an action color.

| `ContractStatus` | Semantic | | `PaymentStatus` | Semantic |
|---|---|---|---|---|
| `confirmed` | success | | `paid_in_full` | success |
| `pre_contract` | info | | `deposit_paid` | warning |
| `completed` | success | | `partial` | warning |
| `cancelled` | danger | | `pending` | danger |

Destructive actions (delete, cancel) also use `danger`.

### 1.3 Charts

`chart-1`..`chart-8` have a fixed order; the same index must mean the same series in every chart. `chart-grid` is `#ede9ff` (light) and `#2a2733` (dark).

| Index | Hue | Light | Dark |
|---|---|---|---|
| 1 | violet | `#4823ff` | `#8f8aff` |
| 2 | rose | `#d6336c` | `#f06595` |
| 3 | teal | `#0e8a7d` | `#2fc4b2` |
| 4 | amber | `#c2620a` | `#f59f4c` |
| 5 | blue | `#2f80ed` | `#5aa2ff` |
| 6 | magenta | `#b4179c` | `#e879d6` |
| 7 | green | `#4d8a1f` | `#7cc04a` |
| 8 | slate | `#6b6578` | `#a19bb0` |

`EVENT_TYPE_CHART_TOKEN` in `src/lib/event-type.ts` maps event types to these indices and is unchanged (indices only). `chart-1` equals primary in dark by design (wedding = brand violet). Chart-6 is magenta because a violet there was too close to chart-1. Map any chart library's series colors to `chart-1..8`; never use library defaults.

### 1.4 Typography

| Family | Token | Role |
|---|---|---|
| **Plus Jakarta Sans** | `--font-jakarta`, `font-heading` | Headings, display, KPI values, totals |
| **Inter** | `--font-inter`, `font-sans` | UI, body, labels |
| **Roboto Mono** | `--font-mono` | Folios (`03142`, `PG-0031`), IDs, audit trails |

Load through `next/font/google`. There is no `font-display` token; use `font-heading`. Schibsted Grotesk and Geist are dropped.

App type scale:

| Use | Spec |
|---|---|
| Display (login and public `h1`) | Jakarta 700, 30px, `-0.02em` |
| Page title | Jakarta 700, `text-xl`, `tracking-tight` |
| Card and dialog title | Jakarta 600, 16px |
| Body | Inter 400, 14px |
| Label | Inter 500, 13–14px |
| Eyebrow | Inter 600, 11–12px, uppercase, `0.05em` |
| KPI and totals | Jakarta 700 + `tabular-nums` |
| Mono | Roboto Mono for folios and IDs |

Weights 400/500/600/700. Uppercase only for micro-labels.

### 1.5 Spacing

4px base. Card padding 20px (16px for `size="sm"`). Page gutter 28px, `content-max` 1280px, `report-max` 960px (Reportes, print).

### 1.6 Radii

`--radius: 0.75rem`. Explicit px scale in `@theme inline`:

| Token | px | Applies to |
|---|---|---|
| `sm` | 6 | small chips, checkbox |
| `md` | 8 | |
| `lg` | 12 | Inputs, selects, textareas, nav items |
| `xl` | 16 | Menus, popovers, dropdown, select popup |
| `2xl` | 20 | Cards, dialogs, table frames, KPI cards |
| `3xl` | 24 | |
| `4xl` | 28 | |
| `full` | | Buttons, badges, pills, avatars |

### 1.7 Elevation

**Flat.** Surfaces (cards, tables, KPI cards, calendar) have a border and no shadow. `--shadow-sm` and `--shadow-md` do not exist. Only floating layers (popover, select, dropdown, dialog, tooltip) use `shadow-popover`, which separates menus from white cards beneath them.

### 1.8 Layout

Sidebar 236px (collapsed rail 64px), header 64px.

### 1.9 Motion

Durations: `fast` 120ms, `base` 180ms, `slow` 280ms. Easing `cubic-bezier(0.16, 1, 0.3, 1)` for entrances. `prefers-reduced-motion` disables all motion globally. This is a hard accessibility requirement. No press-translate nudges on buttons; interactive cards do not move on hover.

### 1.10 Numbers

`font-variant-numeric: tabular-nums` applies globally to `body`, not only to `Money`, so every digit aligns. Tables and totals rely on it.

### 1.11 Theming

- Dark mode uses `next-themes` (class attribute), `defaultTheme="system"`, `enableSystem`, persisted in `localStorage`.
- The toggle (Sistema / Claro / Oscuro) lives in the user chip menu in the sidebar.
- **Light-only routes** ignore the stored and system theme: `/login`, `/precontrato`, `/contracts/view/*`, `/comprobantes/view/*` (and their not-found pages). Defined in `LIGHT_ONLY_PREFIXES` in `src/lib/theme.ts`; one root `ThemeProvider` forces `light` there. No toggle is shown on these routes.
- Generated assets (contract image, receipt image, emails) are always light, regardless of theme.
- `suppressHydrationWarning` on `<html>`. Density and accent-color user toggles are not built.

---

## 2. Components

Base every component on shadcn/ui primitives where one exists; extend rather than replace. This project's shadcn install uses `@base-ui/react`, not Radix, so every "Radix" assumption must be checked against Base UI's actual API. Every cva variant name is kept across the redesign.

### Domain components

| Component | Domain rule |
|---|---|
| `StatusPill` | Takes `kind: "contrato" \| "pago"` and a `ContractStatus`/`PaymentStatus`; renders the fixed mapping in §1.2. The two vocabularies are never mixed in one instance. |
| `Money` | Single source of monetary formatting: `Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })`, tabular-nums, `$`/`−$`/`+$` prefixes. Never call `Intl.NumberFormat` ad hoc. |
| `Icon` | Thin wrapper over `lucide-react`, fixed `strokeWidth={1.75}`. |

### Visual components

- **Button:** `rounded-full font-semibold`, no press nudge, focus `ring-3 ring-ring/30`. Heights kept (default h-8, lg h-9); padding px-3.5 (default/lg), px-3 (sm). Variants: `default` (`bg-primary text-primary-foreground hover:bg-primary-hover`), `outline` (`border-border bg-card hover:bg-accent`), `secondary`, `ghost`, `destructive` (`bg-danger-bg text-danger-fg`), `link` (`text-primary`), and `cobro` (green, "registrar pago" domain action). Violet is the only filled CTA. The `brand` variant is **deprecated and removed in slice 6**: usages migrate to `default`.
- **Card:** `rounded-2xl border border-border bg-card`, no ring and no shadow. `interactive`: `hover:border-primary/50 hover:bg-accent/40`, no translate, only for truly clickable cards. Title `font-heading font-semibold`. Footer `bg-muted/60` with a subtle top border.
- **Input / Select / Textarea / Field:** `rounded-lg border-input bg-card`. Focus `border-primary ring-3 ring-primary/20`. Error `aria-invalid:border-destructive`. Disabled `bg-muted opacity-60`. `FieldError` is `text-destructive`. Checkbox checked is `bg-primary`. Switch thumb uses `ring-1 ring-border`.
- **Table:** head `h-10 bg-muted text-xs font-semibold tracking-wide uppercase text-muted-foreground`; row `border-b border-border-subtle hover:bg-accent/60`; cell `px-4 py-2.5` (about 44px, dense). Wrap every table in `TableFrame` (`overflow-x-auto rounded-2xl border border-border bg-card`), the single owner of the frame. Mandatory Spanish `emptyLabel` per table.
- **Badge:** `h-6 rounded-full px-2.5 text-xs font-semibold`, semantic tones plus `ink` for privileged roles (`Super Usuario`). Status dot uses the solid token.
- **Tabs:** keep the **ink underline** (`data-active:border-foreground`), never primary or accent. This rule is intentional and tested.
- **Dialog:** overlay `bg-foreground/30 backdrop-blur-xs` (dark: `bg-black/60`); popup `rounded-2xl border border-border bg-popover p-5 shadow-popover`; footer `bg-muted/60`, cancel (ghost) left and primary right.
- **Dropdown / Select popup / Tooltip:** `rounded-xl border border-border shadow-popover`.
- **Alert:** `bg-{tone}-bg text-{tone}-fg`. Content rule: state the cause and a suggested action.
- **KpiCard:** `rounded-2xl border border-border`, flat; value `font-heading font-bold`; delta with unicode arrows (▲/▼).
- **EmptyState:** Lucide icon at 26px in a `bg-muted` circle. Never an illustration or emoji.
- **ProgressBar:** `tone: "auto"` steps amber, violet, green by percentage (flat bands).
- **PageHeader:** sticky, 64px, `title`/`subtitle`/`breadcrumb`/`actions`; h1 `font-heading text-xl font-bold tracking-tight`.
- **Sidebar / UserChip:** aside `bg-sidebar border-sidebar-border`; items `rounded-lg`, hover `bg-sidebar-accent`, active `bg-sidebar-primary text-sidebar-primary-foreground`; wordmark `text-primary`. The user chip (initials `bg-secondary text-secondary-foreground`) opens a menu with a "Tema" radio group. Sign-out stays a direct icon action.

---

## 3. Content and voice rules

These apply to every piece of UI copy, equally binding as the visual tokens:

- **Formal address ("usted"), never "tú"** — this refines spec §0's "product-facing text is in Spanish (Mexico)" with a specific register.
- Sentence case on buttons and labels; **UPPERCASE + `caps` tracking only for micro-labels** (table headers, section eyebrows) — never for buttons, titles, or body text.
- Dates: `dd/mm/aaaa`.
- Folios/IDs in the mono family (§1.4). **Correction (2026-09-19)**: contract folios have no prefix — they are a plain 5-digit zero-padded consecutive number starting at `03000` (e.g. `03142`), a code constant (`FOLIO_START` in `src/lib/contracts/folio.ts`) continuing the client's legacy paper numbering. Always display the folio verbatim as stored — never re-pad or strip digits. Payment folios keep the `PG-####` prefix (unaffected by this correction).
- No emoji, anywhere in product UI.
- Tone: concrete and numeric, never alarmist — this directly constrains how `Alert` and `EmptyState` copy should read (state the number/fact, then the action, not a dramatized warning).

---

## 4. Screen reference

| Screen | Spec §13 sprint | Real tables | Notes |
|---|---|---|---|
| `AppShell` | Cross-cutting | — | Sidebar: unlabeled top items, "Catálogo" group, "Administración" group; footer user chip with role and theme menu |
| `Login` | Sprint 2 | `users` | Light-only split layout. Form on the card style, email + password only (no Google sign-in). Side panel `bg-surface-inverse` with a chartreuse eyebrow and a Jakarta display headline |
| `Dashboard` | Sprint 8 | `contracts`, `payments`, `price_lists` | 4 KPIs, near-event unpaid alert, recent-contracts table, revenue by price list chart |
| `Contratos` (list) | Sprint 4 or 8 | `contracts` | Tabs by `contract_status` with counts, filters, `TableFrame`, both status pills shown separately |
| `ContratoDetalle` | Same | `contracts`, `contract_packages`, `payments`, `notes` | Internal tabs; balance card with `ProgressBar` and "Registrar pago" |
| `RegistrarPagoDialog` | Same | `payments` | Alert states the spec §8 rule: first payment moves status to `confirmed` |
| `Pagos` (list) | Sprint 8 | `payments` | 3 KPIs, global payments table |
| `Calendario` | Sprint 6 | `contracts` | Flat month grid, events colored by `event_type` via `chart-N` |
| `Reportes` | Sprint 8 | `contracts`, `payments`, `users` | Width capped at `report-max` |
| `Configuracion` | Sprint 6 / 2 | `google_connection`, `users` | Connection card shows `last_error` (spec §6.13); `ink` badge for `super` |
| Public pages | — | — | `/precontrato`, viewer, receipt: light-only; the contract/receipt image frame is `rounded-2xl border border-border`, neutral, no shadow |

---

## 5. Rules (do / don't)

- Do use semantic Tailwind classes (`bg-primary`, `text-muted-foreground`, `border-border`). Don't write `var(--x)` arbitrary classes.
- Do use `font-heading` for display. Don't use `font-display` (it no longer exists).
- Violet is the **only** filled CTA. Don't add a second filled action color.
- Chartreuse only for the login eyebrow and rare highlights. Never for data, status, or buttons.
- Flat surfaces: no `shadow-sm`/`shadow-md` or `ring-foreground/10` on cards, tables, or KPI cards. `shadow-popover` is for floating layers only.
- Wrap tables in `TableFrame`; don't copy the class string.
- Don't use text colors below AA. Muted text is `text-muted-foreground`.
- Info is blue, never violet.
- Tabs keep the ink underline.
- Don't mix `ContractStatus` and `PaymentStatus` vocabularies.
- No emoji in product UI.
- Don't restyle the generated assets (contract image, receipt image, emails) from tokens.

---

## 6. Open decisions

Resolved:

1. Mono font stays Roboto Mono.
2. Chart palette rebuilt around violet, AA-checked (§1.3).
3. Dark mode defaults to the system setting; the toggle is in the user chip menu.
4. Cards are white on the bone canvas with lilac borders, no shadows.
5. The `brand` button variant is removed in slice 6.
6. The login side panel is Midnight Surface with a chartreuse eyebrow, not violet.

Pending:

1. `Select`: shadcn Base UI combobox vs a styled native `<select>`, decided per screen (default to the Base UI one).
2. `DataTable` pagination and sorting: decide on real data volume.
3. Chart library: chosen in the Dashboard sprint; map to `chart-1..8`.
4. Verify Plus Jakarta Sans exposes the `tnum` feature for KPIs and totals; if not, set those numbers in Inter and record the fallback here.

---

## Provenance

- Style reference: an external `DESIGN.md` (colors, type, radii, layout), used as design data only.
- Rewritten: 2026-12-08, replacing the earlier version of this document. The §3 voice rules and the status-to-Prisma-enum map carry over unchanged in substance.
- This file is the *implementation rules* source for this stack. Stack-specific choices (font loading, component library) are defined here.
