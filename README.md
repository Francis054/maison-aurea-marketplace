# Maison Aurea — Jewellery Marketplace (demo storefront)

A two-sided fine-jewellery marketplace demo, men's collection on one side and women's on the other. It's rebuilt in plain **HTML, CSS and JavaScript** with a clean, marketplace-style interface in a bright four-colour palette. There's no backend, no build step and no package manager. Open it in a browser and it works.

> **Demo disclaimer.** This is a frontend-only demonstration. Products, prices, accounts, orders and chat replies are **simulated in your browser** (localStorage). No payment is taken, no account is created and no message is sent. Simulated features are labelled as such in the UI.

![Desktop, 1440 px](docs/screenshots/desktop-1440-fold.png)

## Contents
- [Features](#features)
- [Design rationale](#design-rationale)
- [Design tokens](#design-tokens)
- [UX decisions](#ux-decisions)
- [Accessibility](#accessibility)
- [Run it](#run-it)
- [File structure](#file-structure)
- [Screenshots](#screenshots)
- [Verification](#verification)

## Features
- **Two-sided market:** the Men's Collection and Women's Collection sit side by side on desktop, and each has its own category chips, sort control and piece count.
- **Mobile Men/Women tabs:** below 900 px the two sides become an accessible tab switcher (ARIA tabs, arrow/Home/End keys).
- **Header filters:** New Arrivals, Best Sellers, Offers and Show all apply across both sides. The active filter shows as a pressed pill.
- **Prominent header search** with a collection scope (All, Men's or Women's). It opens the live search panel with suggestions and results.
- **Offers banner** built from the catalogue data, showing the biggest real discount and how many pieces are reduced.
- **Product cards:** bold price, a struck-through previous price, a red "% off" label, New and discount badges, a wishlist heart, a delivery note and a pill "Add to bag" button.
- **Quick view modal:** a large illustration, description, price block, Add to bag and wishlist toggle. On phones it becomes a bottom sheet.
- **Bag drawer:** quantity stepper (1–10), remove, live subtotal, a free-delivery progress note and a *Checkout (demo)* button that takes no payment.
- **Floating controls:** search (bottom left), owner chat (bottom centre) and account (bottom right).
- **Owner chat (demo):** automated, rule-based replies labelled "Demo assistant (automated)", plus quick-question chips and a typing indicator. `ChatService.reply()` in `app.js` is the single swap point for a real backend.
- **Account (demo):** sign in or register (no real authentication), profile, sample orders, wishlist, bag and settings, plus *Reset demo data*.
- **Utility bar:** greeting with sign-in, Offers, Help & Contact (opens chat), Wishlist count and My orders.
- **Toasts** for every action (at most three on screen at once).
- **Persistence:** bag, wishlist, demo profile and chat history are kept in localStorage under the `ma_` prefix.

## Design rationale
The brief asked for eBay's colour palette. Marketplace shoppers already read these four colours as "busy, trustworthy, everyday marketplace". That suits a store selling everything from a $340 anklet to a $6,800 engagement ring. The palette is used with **strict roles**, so the page stays calm rather than rainbow-coloured:

- **Blue (#0064D2) does the work.** Every primary action (Add to bag, Search, Checkout, Send) and every text link is blue. One action colour means users never have to guess what's clickable.
- **Red marks money and urgency.** It's used for discount badges, the "% off" label and the bag count. Bright red #E53238 is only 4.3:1 on white, which fails AA for small text, so text and small badges use a darker **red-700 (#C4161C, 6.0:1)**. The bright red stays in the wordmark and accent stripes.
- **Yellow and green are accents only.** #F5AF02 and #86B817 both fail AA as text on white, so they never carry words. Yellow marks the offers eyebrow dot and the demo-mode banner. Green is the "free insured delivery" dot.
- **Near-black #191919 on white and light greys** carries all the content, so product art and prices stand out.
- **The brand stays Maison Aurea.** The wordmark sets "Maison Aurea" in the four colours (Mai·son·Au·rea). No third-party logo, name or trademark is used, and there's no claim of affiliation with any marketplace.

Marketplace-style patterns used: a clean white header with a dominant pill search bar, pill buttons and filter chips, card grids with large square images, heavy price typography, struck-through old prices with a red discount, and a slide-in bag drawer.

## Design tokens
All colours, radii, shadows and type live as CSS custom properties at the top of `styles.css`.

| Token | Value | Role | Contrast on white |
|---|---|---|---|
| `--blue` | `#0064D2` | Primary buttons, links, focus ring, selected chip border | 5.6:1 ✅ AA |
| `--blue-700` | `#004CA3` | Hover/pressed blue, selected chip text | 8.2:1 ✅ |
| `--blue-50` | `#EAF2FC` | Selected chip / secondary hover tint | — (background) |
| `--red` | `#E53238` | Wordmark, accent stripes (no small text) | 4.3:1 ⚠️ large/decorative only |
| `--red-700` | `#C4161C` | "% off" text, discount badge, bag count, error toast | 6.0:1 ✅ AA |
| `--yellow` | `#F5AF02` | Accent dots, demo-banner marker (never text) | 1.9:1 ❌ accent only |
| `--green` | `#86B817` | "Free delivery" dot (never text) | 2.4:1 ❌ accent only |
| `--ink` | `#191919` | Body text, headings, prices | 17.6:1 ✅ AAA |
| `--ink-2` | `#5F5F5F` | Secondary text, old prices, meta | 6.4:1 ✅ AA |
| `--line` / `--line-2` | `#E5E5E5` / `#C7C7C7` | Dividers / chip & input borders | — |
| `--surface` | `#F7F7F7` | Image wells, banner, footer, chat log | — |
| `--white` | `#FFFFFF` | Page and card surfaces | — |
| `--r-pill` / `--r-card` / `--r-sm` | `999px` / `16px` / `8px` | Pills / cards & panels / thumbs & inputs | — |
| `--shadow-1` / `--shadow-2` | soft / elevated | Heart button / popovers, drawer, modal | — |
| `--focus` | 2px white + 2px blue ring | Every `:focus-visible` | 3:1+ against any surface |

## UX decisions
- **Search is the hero.** It's a full-width pill with a scope selector and a big blue Search button, the way marketplace shoppers expect. The floating search button stays for one-thumb use on phones.
- **Price first.** Prices are the largest text on a card (800 weight). The old price is struck through in grey with a screen-reader "Was" prefix, and the saving appears as red "% off" text plus a red badge on the image.
- **Real data only.** The offers banner computes its "Up to 19% off" and piece count from `data.js`, so it can't drift from the catalogue.
- **Focus never gets lost.** Re-rendering a grid, bag, quick view or account panel keeps keyboard focus on the same control. Closing any layer returns focus to the control that opened it.
- **Free-delivery nudge.** The bag shows how much more is needed for free insured delivery, using the same $500 threshold as the existing quick-view and chat copy.
- **Mobile:** two-column card grid, horizontally scrollable chips, sticky Men/Women tabs, the quick view as a bottom sheet, toasts above the dock and the chat button collapsed to an icon. There's no horizontal scrolling at 390 px.
- **Guard rails:** the quantity stepper is capped at 10, chat ignores a new message while a reply is pending, and an empty message shows a toast instead of failing silently.

## Accessibility
- **Contrast:** all text meets WCAG 2.1 AA. Yellow and green are never used for text. Bright red is used for text only in the logotype, which WCAG 1.4.3 exempts. axe-core reports only that logotype.
- **Landmarks and structure:** skip link, `header`, `nav`, `main`, labelled `section`s, an `aside` for the floating controls, a `footer` and a single `h1`.
- **Keyboard:** every control is a native `button`, `input`, `select` or link. Visible `:focus-visible` ring everywhere. **Escape** closes any popover, the drawer or the modal.
- **Modal and drawer:** `role="dialog"` and `aria-modal="true"`. Focus moves inside on open, Tab and Shift+Tab are trapped, the background scroll is locked and focus returns to the opener on close.
- **Popovers** (search, chat, account) are labelled dialogs, and their trigger buttons expose `aria-expanded` and `aria-controls`.
- **State:** chips, header filters, account sections and wishlist hearts use `aria-pressed`. The mobile tabs use `aria-selected` with roving `tabindex`.
- **Announcements:** toasts, search results, the piece count and the chat log (`role="log"`) are live regions. The bag button announces "Bag, N items".
- **Names:** icon-only buttons have `aria-label`s. Repeated buttons carry the product name for screen readers (e.g. "Add to bag: Signet Ring"). Decorative SVGs are `aria-hidden`.
- **Motion:** `prefers-reduced-motion: reduce` turns off animations, transitions, image zoom and smooth scrolling.
- **Escaping:** everything user-typed (search, chat, name, email, phone) goes through `esc()` before it reaches the HTML. This is tested with `<img onerror>` and `<b>` payloads.

## Run it
```bash
python3 -m http.server 8003     # then open http://localhost:8003
# or
./serve.sh
```
There's nothing to install or build. Edit a file and refresh. GitHub Pages also serves it as is.

## File structure
```
index.html        Markup shell: header, search, nav, market, dock, popovers, drawer, modal, toasts
styles.css        Design tokens (CSS custom properties) + components + responsive + reduced motion
data.js           Product catalogue and sample orders (data only, no presentation; swap for an API later)
art.js            SVG product illustrations (window.jewelArt), unique gradient ids per render
app.js            Components as small functions: ProductCard, PriceBlock, CollectionSection, PromoBanner,
                  CartLine, ProductQuickView, SearchWidget, OwnerChatWidget (ChatService), UserAccountWidget,
                  layer manager (focus trap / restore / Escape), toasts, localStorage store (ma_ prefix)
serve.sh          Local server on port 8003
CLAUDE.md         Working notes and ground rules for AI assistants and contributors
docs/screenshots/ Screenshots used in this README
```

## Screenshots
| Desktop 1440: quick view | Desktop 1440: bag drawer |
|---|---|
| ![Quick view](docs/screenshots/desktop-1440-quickview.png) | ![Bag drawer](docs/screenshots/desktop-1440-cart.png) |

| Tablet 768 | Mobile 390: home | Mobile 390: chat | Mobile 390: search |
|---|---|---|---|
| ![Tablet](docs/screenshots/tablet-768-fold.png) | ![Mobile home](docs/screenshots/mobile-390-home.png) | ![Mobile chat](docs/screenshots/mobile-390-chat.png) | ![Mobile search](docs/screenshots/mobile-390-search.png) |

Full-page desktop: [docs/screenshots/desktop-1440-full.png](docs/screenshots/desktop-1440-full.png)

## Verification
I tested it in headless Chromium with Playwright at 1440, 768 and 390 px: **104 automated checks passed**. They cover every header filter, chip and sort, the empty state and reset, wishlist, bag add/quantity/remove/subtotal/checkout, quick view (keyboard open, focus trap, Escape, backdrop, focus restore), header and floating search (scope, suggestions, no-results, XSS escaping), chat (replies, quick chips, escaping, empty message), every account tab, demo sign-in/register/settings/sign-out, *Reset demo data*, the mobile tab switcher with arrow keys, no horizontal overflow, no duplicate ids, reduced motion and **zero console errors or warnings**. axe-core (WCAG 2.1 A/AA + best practice) reports no issues apart from the exempt logotype colours.

---
Maison Aurea is a fictional demo brand. This project is not affiliated with, endorsed by or connected to eBay Inc. or any other marketplace. The colour palette is used for visual inspiration only.
