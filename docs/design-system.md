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
| Midnight surface | `#1e1b22` | The dark panels: login side panel, ShowcaseCard, toasts |
| Chartreuse | `#e7ff6e` | Allow-listed highlight only (see §5), never an action fill |
| Primary ink | `#3a1fe0` | Eyebrows, links, lilac pill text |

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
| success solid / bg / fg | `#15803d` / `#e7f6ec` / `#0c5634` |
| warning solid / bg / fg | `#a35a00` / `#fff1e0` / `#8a3b00` |
| danger solid / bg / fg | `#b42318` / `#fdecea` / `#a8201a` |
| info solid / bg / fg | `#1e66c8` / `#e3f1ff` / `#0b4a80` |
| highlight / highlight-foreground / highlight-ink | `#e7ff6e` / `#18161a` / `#2a3300` |
| primary-ink | `#3a1fe0` |
| foreground-soft | `#3f3b4a` (hero sub-copy, idle nav, secondary cells) |
| surface-inverse / -foreground | `#1e1b22` / `#fafaf8` |
| surface-inverse-muted / -eyebrow | `#c9c5d3` / `#b9b4ff` |
| surface-inverse-raised / -track / -border | `#2a2631` / `rgb(255 255 255 / 0.10)` / `transparent` |
| progress-soft | `#7e78ff` |
| avatar-1..5 | `#4823ff` `#1f6fc8` `#c2521c` `#15803d` `#5b54e8` (same in dark) |
| toast-danger | `#ff6b7a` (error icon on the Midnight toast) |
| sidebar / sidebar-foreground | `#fafaf8` / `#18161a` |
| sidebar-primary (active bg) / -foreground | `#ede9ff` / `#2a12b8` |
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
| primary-ink / foreground-soft / highlight-ink | `#b9b4ff` / `#cfcadb` / `#2a3300` |
| surface-inverse / -foreground | `#26222e` / `#fafaf8` (lifted so the card reads on the dark canvas) |
| surface-inverse-border / -raised | `#3a3546` / `#322d3b` |
| surface-inverse-muted / -eyebrow | `#c9c5d3` / `#b9b4ff` |
| progress-soft | `#8f8aff` |
| toast-danger | `#ff6b7a` |

The semantic status tokens in dark are unchanged.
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
| success fg/bg · solid/card · solid/bg | 7.84 · 5.02 · 4.80 | 8.64 · 7.74 · 8.50 |
| warning fg/bg | 6.99 | 9.16 |
| danger fg/bg · solid/card · solid/bg | 6.36 · 6.57 · 6.29 | 8.40 · 6.27 · 6.88 |
| info fg/bg | 7.93 | 8.89 |
| destructive text / danger-bg (button) | 5.75 | 5.78 |
| success solid as dot / success-bg (3.0) | 4.49 | ≥5.63 |
| sidebar-fg/sidebar | 17.20 | 16.15 |
| muted-fg/sidebar | 6.45 | 7.51 |
| active nav fg/bg | 9.43 | 8.46 |
| highlight-fg/highlight · highlight-ink/highlight | 16.20 · 12.04 | 16.20 · 12.04 |
| white/midnight · chartreuse/midnight | 17.00 · 15.32 | 15.55 · 14.01 (on `#26222e`) |
| primary-ink / background · card · secondary | 8.19 · 8.56 · 7.22 | 9.94 · 9.06 · 7.68 |
| foreground-soft / background · card | 10.38 · 10.85 | 11.82 · 10.78 |
| surface-inverse-muted / inverse | 10.05 | 9.19 |
| surface-inverse-eyebrow / inverse | 8.93 | 8.17 |
| progress-soft / midnight | 4.87 | n/a |
| avatar-1..5 with white text | 7.09 5.04 4.65 5.02 5.41 | same |
| toast-danger / midnight | 6.18 | 6.18 |
| active pill tab (white / `#18161a`) | 17.97 | 16.02 (inverted) |
| count chip (ink / chartreuse) | 16.20 | 16.20 |
| idle pill tab fg-soft / card | 10.85 | 10.78 |
| th `#5e596b` / white | 6.74 | n/a |
| KPI icon pairs (lilac · sky · lime · neutral) | 7.22 · 7.93 · 12.04 · 9.56 | n/a |
| violet progress / lilac track | 5.98 | 5.04 (`#8f8aff` on `#2a2540`) |
| chartreuse bar / midnight | 15.32 | n/a |
| chart-1..8 / card (3.0) | 7.09 4.62 4.24 4.16 3.87 5.93 4.22 5.59 | 5.95 5.75 7.93 8.17 6.61 6.68 7.80 6.43 |
| chart-1..8 / muted (event chip, 3.0) | 6.33 4.12 3.78 3.71 3.45 5.28 3.77 4.98 | 5.40 5.22 7.20 7.41 5.99 6.06 7.07 5.83 |

**Known exception (WCAG 1.4.11):** a violet fill (`#4823ff`) on the Midnight surface is 2.40:1. It is accepted because the white label (7.09:1) identifies the control and the focus ring is the 3:1 indicator.

Muted text uses `#5e596b` (light). The previous values `#898b91` (3.26:1) and `#9e99ab` (2.64:1) fail AA and must not return.

### 1.2 Status to semantic map

Fixed domain logic, not styling preference. It must match the Prisma enums in spec §6 exactly and must not vary by screen. Info is **blue**, so no status reads as an action color. `StatusPill` renders a Badge with no dot.

| `ContractStatus` | Badge tone | | `PaymentStatus` | Badge tone |
|---|---|---|---|---|
| `confirmed` | `lime` (`bg-highlight text-highlight-ink`) | | `paid_in_full` | `success` |
| `pre_contract` | `lilac` (`bg-secondary text-primary-ink`) | | `deposit_paid` | `warning` |
| `completed` | `info` | | `partial` | `warning` ("Pago parcial") |
| `cancelled` | `danger` | | `pending` | `danger` |

The Spanish label for `pre_contract` stays "Pre-contrato" (not "Precontrato"). Destructive actions (delete, cancel) also use `danger`.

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
| Hero `h1` | Jakarta 700, 40px (44px `lg`), leading 1.05, `-0.035em` |
| Hero lede | Inter 300, 17-19px, `text-foreground-soft`, `-0.01em` |
| Section title | Jakarta 700, 20-22px, `-0.02em` |
| Card and dialog title | Jakarta 700, 20px |
| Body | Inter 400, 14-15px |
| Label | Inter 600, 13px |
| Eyebrow | Inter 700, 12px, uppercase, `0.06em`, `text-primary-ink` |
| Table head | Inter 700, 11px, uppercase, `0.06em` |
| KPI value | Jakarta 700, 30px, `-0.03em`, `tabular-nums` |
| Showcase figure | Jakarta 700, 34-38px, `-0.03em` |
| Mono | Roboto Mono for folios and IDs (`tracking-normal`) |

Weights 400/500/600/700. Uppercase only for micro-labels.

### 1.5 Spacing

4px base. Card padding 24px (`--card-spacing` 6; 16px for `size="sm"`). Page gutter 20px mobile, 40px from `md`, `content-max` 1280px, `report-max` 960px (Reportes, print).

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

Sidebar 240px (`md:w-60`; collapsed rail 64px). Pages use `Page` (max 1280px) with a non-sticky `PageHero`.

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

### Visual components (primitives)

- **Button:** `rounded-full font-semibold`, no press nudge, focus `ring-3 ring-ring/30`. Sizes: default `h-10 px-5`, `lg` `h-10.5 px-5.5` (42px), `sm` `h-9 px-4`, `xs` `h-7`; icon sizes `size-10` / `size-9` / `size-7` / `size-10.5`. Variants: `default` (`bg-primary text-primary-foreground hover:bg-primary-hover`), `outline` (1.5px violet border, `text-primary`, hover `bg-secondary`), `secondary`, `ghost`, `destructive` (`bg-danger-bg text-danger-fg`), `link` (`text-primary`), and `cobro` (green, "registrar pago" domain action). Filled buttons are ALWAYS violet; chartreuse is never an action fill. There is no `brand` variant.
- **Card:** `rounded-2xl border border-border bg-card`, no ring and no shadow, `--card-spacing` 6. `interactive`: `hover:border-primary/50 hover:bg-accent/40`, only for truly clickable cards. Title Jakarta 700 20px `-0.02em`. Footer `bg-muted/60` with a subtle top border.
- **Badge:** `h-6 rounded-full px-3 text-xs font-semibold`, semantic tones plus `ink` (privileged roles), `lime` and `lilac` (contract status).
- **Dialog:** overlay `bg-foreground/30 backdrop-blur-xs` (dark: `bg-black/60`); popup `rounded-2xl border border-border bg-popover p-5 shadow-popover`; footer `bg-muted/60`, cancel (ghost) left and primary right.
- **Dropdown / Select popup / Tooltip:** `rounded-xl border border-border shadow-popover`.
- **Alert:** `bg-{tone}-bg text-{tone}-fg`. State the cause and a suggested action. Use for persistent state, never for transient results (see Feedback).
- **EmptyState:** Lucide icon at 26px in a `bg-muted` circle. Never an illustration or emoji.
- **Checkbox / Switch:** checked is `bg-primary`; the switch thumb uses `ring-1 ring-border`.

### Expressive app components

Page-level components live in `src/components/`; primitives in `src/components/ui/`. Evolve existing primitives rather than duplicating them.

- **Inputs / Select trigger / Textarea:** `h-11` (login `h-11.5`), `px-3.5`, 15px, `rounded-lg border-input bg-card`. Focus `border-primary inset-ring-[0.5px] inset-ring-primary ring-4 ring-secondary` (1.5px violet edge plus a 4px lilac halo, no layout shift). Error `aria-invalid:border-destructive aria-invalid:inset-ring-[0.5px] aria-invalid:inset-ring-destructive`. Label 13px 600; `FieldError` 13px 500 `text-destructive`. In-table editors pass `className="h-9"`.
- **Table:** head `h-10 text-[11px] font-bold tracking-[0.06em] uppercase text-muted-foreground`, no fill, `border-y border-border-subtle`; cell `px-3 py-3 first:pl-6 last:pr-6`; row `border-b border-border-subtle hover:bg-accent/60`. Wrap in `TableFrame` (`overflow-x-auto rounded-2xl border border-border bg-card`). Mandatory Spanish `emptyLabel`.
- **Page** (`page.tsx`): `{ children; className? }`. Container `mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-5 pt-6 pb-10 md:px-10 md:pt-9 md:pb-14`. Single owner of page padding.
- **PageHero** (`page-hero.tsx`): `{ eyebrow?; eyebrowIcon?; title; description?; meta?; back?: { href; label }; actions?; size?: "default" | "lg" }`. Not sticky. Back link 14px 500 `text-primary-ink` ("← Contratos"). Eyebrow per §1.4; a folio inside it is `font-mono tracking-normal`. Layout `flex flex-wrap items-end justify-between gap-5`. Replaces `PageHeader`.
- **AlertBar** (`alert-bar.tsx`): `{ children; action?: { label; href } }`. `role="status"`, `bg-highlight text-highlight-foreground`, min-h-10, 13px 500, centered, 6px ink dot, underlined 600 action link. Dashboard only; real alerts only.
- **ShowcaseCard** (`showcase-card.tsx`): `{ eyebrow: string; aside?; children; className? }`. `<section aria-label={eyebrow}>`, `rounded-2xl bg-surface-inverse text-surface-inverse-foreground border border-surface-inverse-border p-6 gap-4`. Eyebrow `text-surface-inverse-eyebrow`, secondary text `text-surface-inverse-muted`, figures per §1.4. **Maximum one per page.** Filled buttons inside stay violet.
- **TintedSection** (`tinted-section.tsx`): `{ eyebrow?; title; action?: { label; href }; children }`. `rounded-2xl bg-secondary p-6 gap-4`, h2 Jakarta 700 22px; inner tiles `bg-card rounded-2xl p-4.5`, no border.
- **AvatarTile** (`avatar-tile.tsx`): `{ name; size?: "sm" | "md" | "lg" }` (32/34/36px). `rounded-full text-white text-xs font-semibold`, bg `bg-avatar-{1..5}`. Initials from `src/lib/initials.ts`; tone from `avatarToneFor` in `src/lib/avatar-tone.ts` (djb2 hash of the trimmed, lowercased, NFC-normalized name, mod 5), so a name always gets the same color. `aria-hidden` because the name is always adjacent.
- **Tabs:** `TabsList variant="pill"` for section and filter tabs. List `flex flex-wrap gap-1.5`; tab `h-9.5 rounded-full` 13px 600; idle `bg-card border border-border text-foreground-soft`; active `bg-foreground text-background`; count chip 22px, idle `bg-secondary text-primary-ink`, active `bg-highlight text-highlight-foreground`. The ink underline remains the default and is used for nested tabs.
- **ChoicePills** (`ui/choice-pills.tsx`): `{ value; onValueChange; options; name?; invalid?; aria-label?; aria-labelledby? }` on Base UI `radio-group`. Pill `h-10 px-4.5 rounded-full` 14px 600; unchecked `bg-card border border-input`, checked `bg-primary text-primary-foreground`; invalid `border-destructive`.
- **Stepper (pills):** `rounded-full` pills `h-9.5` with a 26px number circle, no connector lines. Done `bg-secondary` with a Check circle; current `bg-foreground text-background` with a chartreuse number and `aria-current="step"`; pending `bg-card border border-border`.
- **KpiCard:** `rounded-2xl border bg-card p-5`. Optional `iconTone` (`lilac` | `sky` | `lime` | `neutral`) in a 36px circle. Value Jakarta 700 30px; label 13px 500 muted below it. Delta with ▲/▼.
- **DeliveryRow** (`delivery-row.tsx`): `{ label; note; state: "ok" | "error"; action? }`. 28px dot (ok: success + Check; error: danger + "!"), note muted or `text-danger` on error, rows `border-t border-border-subtle py-2.5`. The error action is the retry button.
- **StatusPill:** Badge per §1.2, `kind: "contrato" | "pago"`, no dot.
- **Progress:** `surface?: "light" | "dark"`, `tone: "auto"`. Light: under 100% `accent` (violet), 100% and over `success`, track `bg-secondary`. Dark: 50% and over `highlight`, under 50% `soft`, track `bg-surface-inverse-track`. Height h-2 (h-2.5 in the showcase).
- **Sidebar / UserChip:** brand mark is a 32px violet circle "T" plus a two-line wordmark. Items `h-10 rounded-full px-3.5 gap-3` 14px 500 `text-foreground-soft`; active `bg-sidebar-primary text-sidebar-primary-foreground font-semibold`. Group labels are 11px eyebrows. UserChip is `rounded-2xl border border-border bg-card p-2.5` with an AvatarTile and the "Tema" radio menu. Sign-out stays a direct icon action.

### Feedback

`src/lib/notify.ts` is the single owner of toast rules. No component imports `sonner` directly; ESLint `no-restricted-imports` allows it only in `src/components/ui/sonner.tsx` and `src/lib/notify.ts`.

```ts
notify.success(message: string, opts?: { description?: string }): void // 4000 ms
notify.error(message: string, opts?: { description?: string }): void   // persistent, closeButton
```

A single `<Toaster />` is mounted in the root layout. Toasts are always the dark Midnight style (`theme="dark"`, bottom-right, `containerAriaLabel="Notificaciones"`): chartreuse success icon, `toast-danger` error icon. Copy is past tense with a period, no "¡", no emoji.

| Situation | Channel |
|---|---|
| Transient action success (guardado, enviado, copiado, reintento ok) | `notify.success` |
| Action or server failure outside a dialog | `notify.error` (persistent); the retry button stays in place |
| Field validation | Inline `FieldError` under the field |
| Form-level error inside a dialog | Inline in the dialog |
| Persistent state (delivery row "WhatsApp enviado", payments due, Google disconnected, edit blocked) | Inline row, `AlertBar` or `Alert` |
| Not-found or empty | `EmptyState` |

A toast announces an event; inline text describes a state.

### Domain components

| Component | Domain rule |
|---|---|
| `StatusPill` | Takes `kind: "contrato" \| "pago"` and a `ContractStatus`/`PaymentStatus`; renders the fixed mapping in §1.2. The two vocabularies are never mixed in one instance. |
| `Money` | Single source of monetary formatting: `Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })`, tabular-nums, `$`/`−$`/`+$` prefixes. Never call `Intl.NumberFormat` ad hoc. |
| `Icon` | Thin wrapper over `lucide-react`, fixed `strokeWidth={1.75}`. |

---

## 3. Content and voice rules

These apply to every piece of UI copy, equally binding as the visual tokens:

- **Formal address ("usted"), never "tú"** — this refines spec §0's "product-facing text is in Spanish (Mexico)" with a specific register.
- Sentence case on buttons and labels; **UPPERCASE + `caps` tracking only for micro-labels** (table headers, section eyebrows) — never for buttons, titles, or body text.
- Dates: `dd/mm/aaaa`, always through `formatDateShort` / `formatDateTimeShort` in `src/lib/dates.ts` (es-MX, 2-digit day and month, UTC for date-only values). Never use `dateStyle: "short"` (2-digit year). Hero meta may prefix a long weekday ("Sábado 13/12/2026").
- Event times: 12-hour (`8:30 p.m.`) via `formatEventTime` on reading surfaces (contract detail, calendar popover); 24-hour `HH:mm` via `formatEventTimeCompact` only where space is tight (calendar chips). Both live in `src/lib/dates.ts` and read `eventTime` in UTC.
- Folios/IDs in the mono family (§1.4). **Correction (2026-09-19)**: contract folios have no prefix — they are a plain 5-digit zero-padded consecutive number starting at `03000` (e.g. `03142`), a code constant (`FOLIO_START` in `src/lib/contracts/folio.ts`) continuing the client's legacy paper numbering. Always display the folio verbatim as stored — never re-pad or strip digits. Display it in `font-mono tabular-nums`, never as "#03241" or "C-". Payment folios keep the `PG-####` prefix (as stored by `nextPaymentFolio`), also mono.
- The label "Pre-contrato" is kept as in the code (not "Precontrato").
- Event types come from `EVENT_TYPE_LABEL` only.
- Toast copy: past tense plus a period.
- No emoji, anywhere in product UI.
- Tone: concrete and numeric, never alarmist — this directly constrains how `Alert` and `EmptyState` copy should read (state the number/fact, then the action, not a dramatized warning).

---

## 4. Screen reference

Derived from the five approved mockups (InicioLinea, ContratosLinea, NuevoContratoLinea, DetalleLinea, LoginLinea).

| Screen | Spec §13 sprint | Real tables | Notes |
|---|---|---|---|
| `AppShell` | Cross-cutting | — | 240px sidebar: brand mark, pill nav items, "Catálogo" and "Administración" group eyebrows; footer user chip with AvatarTile, role and theme menu |
| `Login` | Sprint 2 | `users` | Light-only split. Left: bone, brand mark, eyebrow, hero `h1`, lede, form (email + password only, `h-11.5` inputs, full-width `lg` submit, footnote "¿No tiene cuenta? Un administrador debe crearla por usted."). Right: full-bleed Midnight panel, chartreuse eyebrow, Jakarta 44 line, decorative `aria-hidden` mini collections card (generic initials and bars, no names or amounts), check bullets in violet circles |
| `Dashboard` | Sprint 8 | `contracts`, `payments`, `price_lists` | `AlertBar` for near-event unpaid (dashboard only); `PageHero` lg with greeting; ShowcaseCard "Cobranza en vivo" (confirmed, balance due, upcoming, soonest first, top 4) next to a 2x2 KpiCard grid; TintedSection "Próximos eventos"; recent contracts and revenue cards |
| `Contratos` (list) | Sprint 4 or 8 | `contracts` | Pill tabs by status with counts, rounded-full search, filter row, table: Cliente (AvatarTile, mono folio · phone), Pagado (light Progress + %), Saldo, Anticipo acordado; footer "Mostrando {n} de {total} contratos" |
| `ContratoDetalle` | Same | `contracts`, `contract_packages`, `payments`, `notes` | `PageHero` with back link, eyebrow "Contrato {folio} · {tipo}", two StatusPills and date · time · place; pill tabs; right column ShowcaseCard "Estado de cuenta" (balance, dark Progress, PG- list, register payment) and Card "Documento y respaldos" of DeliveryRows |
| `Nuevo contrato` (wizard) | Sprint 4 | `contracts` | Hero eyebrow "Nuevo contrato · Paso n de N", Stepper pills, Card sections, event type as ChoicePills, ShowcaseCard "Resumen del pedido" with a lime Anticipo chip, outline "Atrás" and `lg` "Continuar" |
| `RegistrarPagoDialog` | Same | `payments` | Alert states the spec §8 rule: first payment moves status to `confirmed`. Errors inline in the dialog; success via `notify.success` |
| `Pagos` (list) | Sprint 8 | `payments` | 3 KPIs, global payments table |
| `Calendario` | Sprint 6 | `contracts` | Flat month grid, events colored by `event_type` via `chart-N`. Each chip is a `<button>` that opens an event popover (`Popover`, `rounded-2xl`, `shadow-popover`, max 320px): mono folio · type eyebrow, client name, contract StatusPill, date · time, place, Total / Saldo pendiente `Money`, Pagado `Progress` and a full-width "Ver contrato" button |
| `Reportes` | Sprint 8 | `contracts`, `payments`, `users` | Width capped at `report-max`; KpiCards with `iconTone` |
| `Configuracion` | Sprint 6 / 2 | `google_connection`, `users` | Connection card shows `last_error` (spec §6.13); `ink` badge for `super` |
| Public pages | — | — | `/precontrato`, viewer, receipt: light-only; hero type and `formatDateShort`; no ShowcaseCard on viewer and receipt; the contract/receipt image frame is `rounded-2xl border border-border`, neutral, no shadow |

---

## 5. Rules (do / don't)

- Do use semantic Tailwind classes (`bg-primary`, `text-muted-foreground`, `border-border`). Don't write `var(--x)` arbitrary classes.
- Do use `font-heading` for display. Don't use `font-display` (it no longer exists).
- Violet is the **only** filled CTA. Don't add a second filled action color.
- Chartreuse is allow-listed: AlertBar, the Confirmado pill, the active tab count chip, the current step number, dark-surface progress, ShowcaseCard chips, the login eyebrow, and the toast success icon. Never an action fill, never text on a light surface.
- Filled means violet.
- One ShowcaseCard per page.
- Feedback goes through `notify` (see Feedback); never import `sonner` directly.
- Flat surfaces: no `shadow-sm`/`shadow-md` or `ring-foreground/10` on cards, tables, or KPI cards. `shadow-popover` is for floating layers only.
- Wrap tables in `TableFrame`; don't copy the class string.
- Dates are `dd/mm/aaaa` via `formatDateShort`; copy uses "usted".
- Don't use text colors below AA. Muted text is `text-muted-foreground`.
- Info is blue, never violet.
- Section and filter tabs use `variant="pill"`; the ink underline remains for nested tabs.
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
5. The `brand` button variant was removed; use `default`.
6. The login side panel is Midnight Surface with a chartreuse eyebrow, not violet.
7. Expressive layer adopted from the five mockups: pill tabs and steppers, ShowcaseCard, PageHero, toasts via `notify`.
8. "Pre-contrato" label kept; the login mini card is decorative; the AlertBar is dashboard-only.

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
