# Maison Aurea — Jewellery Marketplace (Francis)

A demonstration website built for the student **Francis**. Brand: **Maison Aurea**. Redesigned in December 2026 with a marketplace-style UI in a four-colour palette (red, blue, yellow, green on white). The design inspiration is eBay's colours, but there's no affiliation and no third-party logos or names.

## Run it
```bash
./serve.sh    # serves this folder at http://localhost:8003
```
Or run `python3 -m http.server 8003` in this folder.

## Stack
Plain HTML, CSS and JavaScript, split into small files. No framework, no build step.

## Files
- index.html: markup shell (utility bar, header with search, nav, promo, market, dock, popovers, drawer, modal, toasts)
- styles.css: **design tokens first** (CSS custom properties in `:root`), then components, responsive rules (1100 / 900 / 600 px) and `prefers-reduced-motion`
- data.js: product catalogue and sample orders. Kept separate from presentation; replace it with an API later
- art.js: SVG product illustrations (`jewelArt`). Each call gets unique gradient ids
- app.js: components as functions: PriceBlock, ProductCard, CollectionSection, PromoBanner, CartLine, ProductQuickView, SearchWidget, OwnerChatWidget (ChatService), UserAccountWidget. Also the layer manager (open/close, Escape, focus trap, focus restore), `keepFocus()` for re-renders, and toasts
- serve.sh: port 8003
- docs/screenshots: README images

## Design system (keep it consistent)
- Colours only through tokens: `--blue` #0064D2 for every primary action and link; `--red-700` #C4161C for discount text, badges and the bag count; `--red` #E53238, `--yellow` #F5AF02 and `--green` #86B817 are **accents only** (wordmark, stripes, dots), never body text, because they fail AA on white. Text is `--ink` #191919 or `--ink-2` #5F5F5F on white or `--surface` #F7F7F7.
- Pill buttons: `.btn-primary` (blue fill) and `.btn-secondary` (blue outline). Filters use `.chip` and `.nav-pill` with `aria-pressed`.
- Prices: `PriceBlock()` renders a bold current price, a struck-through old price (with a screen-reader "Was") and red "% off".
- Wordmark: "Maison Aurea" in four colours (`.wm-r/.wm-b/.wm-y/.wm-g`). Never use eBay's logo, name or trademarks, and never imply affiliation.

## Behaviour and design decisions
- Two-sided marketplace: men's on the left, women's on the right, each with its own category chips and sort. Below 900 px a Men/Women ARIA tab switcher is used (arrow keys supported).
- Header filters (New Arrivals, Best Sellers, Offers, Show all) apply across both sides. The header search (with a scope select) opens the search panel.
- Floating controls: search (bottom left), owner chat (bottom centre), account (bottom right). The utility bar also opens the account, wishlist, orders and chat.
- Chat replies are automated and labelled as a demo. `ChatService.reply()` in `app.js` is the single place to swap in a real AI or owner-messaging backend.
- Account sign-in/register is a demo form with no real authentication.
- localStorage prefix `ma_`.

## Accessibility rules
- Every popup closes on Escape. The modal and drawer trap focus and lock scrolling, and every layer returns focus to its opener.
- Re-render through `keepFocus(root, render, fallback)` so keyboard focus survives.
- Icon-only buttons need an `aria-label`; decorative SVGs are `aria-hidden`.
- Keep the `:focus-visible` ring (`--focus`) and the reduced-motion block.

## Ground rules
- This is a **frontend-only demonstration**. Do not add a backend, real payments, real authentication or real messaging. Anything simulated must stay clearly labelled as simulated in the UI.
- No build step and no package manager. Edit the files directly and refresh the browser.
- Keep every visible button and icon functional (unless the project says otherwise).
- Escape any user-typed text before inserting it into HTML (an `esc()` helper exists in the JS).
- Product images are SVG illustrations, not photographs. To use real photos, replace the image source for a product with a file path or URL.
