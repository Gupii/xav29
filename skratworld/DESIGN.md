# SKRATWORLD — Design System & Site Notes

## 1. Brand Direction
- **Identity:** Street-scooter & skate apparel storefront based in Singapore (`SKRATWORLD`).
- **Aesthetic:** Raw street-industrial / VHS tape grit. Sharp square edges (`border-radius: 0`), dark asphalt surfaces, high-contrast hairline borders, technical monospace labels, and a single acid-volt accent.
- **Voice:** Concise, utilitarian, zero studio gloss — spec codes, garment weights, real Singapore skate spots.

---

## 2. Design Tokens

### Color Palette
| Token | Value | Role |
| --- | --- | --- |
| `--asphalt` | `#09090b` | Primary canvas & button ink on acid |
| `--surface` | `rgba(13, 13, 16, 0.92)` | Cards, panels, modals (solid-translucent; avoids heavy per-card blur) |
| `--surface-alt` | `#141418` | Elevated interactive fills & form controls |
| `--ink` | `#f5f5f2` | Primary copy & headings |
| `--muted` | `#a9a9a2` | Secondary copy, spec codes, inactive controls |
| `--line` | `rgba(255, 255, 255, 0.14)` | Structural hairline borders |
| `--line-bright` | `rgba(255, 255, 255, 0.34)` | Hover borders & section dividers |
| `--acid` | `#a8ff2e` | Primary CTA, active states, prices, telemetry accents |
| `--acid-soft` | `rgba(168, 255, 46, 0.12)` | Subscribed / confirmation tints |
| `--danger` | `#ff3b4e` | Destructive bag actions (`REMOVE`) |

### Typography
- **Display (`--display`):** `Chakra Petch` (600, 700, 700 italic) — hero headline, section headers, product titles, modal/drawer headings.
- **Mono (`--mono`):** `Space Mono` (400, 700) — body copy, technical labels, buttons, prices, measurements.
- **Scale:** Fluid hero `clamp(2.6rem, 7vw, 4.9rem)` with tight `0.93` line-height; compact `0.7rem–0.92rem` UI scale with `0.06em–0.12em` uppercase tracking on controls.

### Motion & Interaction Rules
- **No jarring hover zoom on images:** Product and sizing images stay locked at `scale(1)` inside `overflow: hidden` frames on hover. Hover feedback comes from crisp border contrast (`--line-bright` / `--acid`) and subtle control fills.
- **Zero layout shift on image swaps:** Swappable garment views (Front/Back) and sizing previews (S/M/L) share identical normalized canvas dimensions and preloaded stacked/framed stages so switching never shifts size or position.
- **Lightweight rendering:** Avoid per-card `backdrop-filter: blur()` over fixed backgrounds; restrict blur to sticky header and modal/drawer overlays.

---

## 3. Architecture & File Map
- `index.html` — Semantic page markup only (hero, apparel lineup, sizing spotlight + selectors, park log, spec modal, bag drawer).
- `style.css` — Single source of truth for all styling and responsive breakpoints.
- `script.js` — Deferred client logic for lineup filters, Front/Back garment switcher, sizing spotlight, drop alerts, spec modal, and localStorage-backed bag/reservations.
- `DESIGN.md` — This design system and asset specification reference.

---

## 4. Asset & Cloudinary Normalization Spec
All remote media is served from Cloudinary (`dlxpdulh`) with `f_auto,q_auto` optimization and explicit dimensions to eliminate multi-MB 4K downloads and framing mismatches:

| Asset | Source | Normalized Transform | Output |
| --- | --- | --- | --- |
| Brand Logo | `v1795805671/LOGO_DESIGN.png` (`3480×2160`, ~50% vertical padding) | `e_trim/w_360,c_limit/f_auto,q_auto` | `360×120` |
| Hero/Page Backdrop | `v1795806783/cassette_7.jpg` (`735×552`) | `w_1400,c_limit/f_auto,q_auto:eco` | Responsive compressed |
| 1st Come, 1st Serve — Front | `v1796236784/Screenshot_2026-12-03_023627.png` | Direct / `520×520` frame | `520×520` centered |
| 1st Come, 1st Serve — Back | `v1796236794/Screenshot_2026-12-03_023659.png` | Direct / `520×520` frame | `520×520` centered |
| Size S / M / L Visuals | `Size_S_design.png`, `Size_M_Design.png`, `Size_L_Design.png` (`3480×2160`) | `e_trim/c_pad,w_840,h_600,g_center,b_transparent/f_auto,q_auto` | `840×600` identical bounds |

---

## 5. Storefront & Fulfillment Rules
- **Catalog:** 2 live drops (`1ST COME, 1ST SERVE`, S$78, sizes S/M/L, Front/Back toggle) + 4 upcoming pieces with drop alert toggles (no redundant disabled size buttons on upcoming items).
- **Fulfillment:**
  - `SG COURIER` — S$5 flat, FREE at S$100+ subtotal.
  - `SPOT PICKUP` — Free pickup at active Singapore spots only:
    - `East Coast Xtreme SkatePark`
    - `Bishan Skate Plaza`
    - *(Somerset Skate Park removed — permanently closed.)*
- **Checkout:** Lightweight local reservation flow with order ID generation & copy. No payment method selector.