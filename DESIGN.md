---
name: Aeme Play
description: The selected mood-led Aeme storefront visual system.
colors:
  play-plum: "#372044"
  play-lime: "#d5f579"
  play-lime-hover: "#c6eb61"
  play-lavender: "#e9dcf6"
  play-muted: "#695675"
  play-line: "#d8cbe0"
  play-soft: "#eee5f5"
  play-stroke: "#947ba8"
  lavender-pale: "#f3eafa"
  warm-white: "#fffdfd"
  white: "#fff"
typography:
  display:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "clamp(3.4rem, 5.6vw, 5.5rem)"
    fontWeight: 650
    lineHeight: 1.02
    letterSpacing: "-.04em"
  display-emphasis:
    fontFamily: "Newsreader, Georgia, serif"
    fontWeight: 500
  wordmark:
    fontFamily: "Newsreader, Bodoni MT, Georgia, serif"
    fontSize: "3.75rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-.035em"
  headline:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "clamp(1.8rem, 3vw, 2.75rem)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-.035em"
  body:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.7
  control:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: ".875rem"
    fontWeight: 650
  product-caption:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: ".875rem"
    lineHeight: 1.5
rounded:
  square: "0"
  card: "14px"
  pill: "99px"
  circle: "50%"
spacing:
  compact: "8px"
  control: "16px"
  board: "20px"
  dialog: "28px"
  section-mobile: "60px"
  section-desktop: "90px"
components:
  primary-button:
    backgroundColor: "{colors.play-lime}"
    textColor: "{colors.play-plum}"
    rounded: "{rounded.pill}"
    padding: "16px 26px"
    typography: "{typography.control}"
  primary-button-hover:
    backgroundColor: "{colors.play-lime-hover}"
  mood-selected:
    backgroundColor: "{colors.play-plum}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "11px 17px"
  product-card:
    rounded: "{rounded.card}"
    textColor: "{colors.play-plum}"
  search-field:
    backgroundColor: "{colors.play-soft}"
    textColor: "{colors.play-plum}"
    rounded: "{rounded.square}"
    padding: "16px"
  newsletter-submit:
    backgroundColor: "{colors.play-plum}"
    textColor: "{colors.white}"
    rounded: "{rounded.square}"
    padding: "15px 20px"
---

# Design System: Aeme Play

## Overview

**Creative North Star: "Play"**

Play is the user-selected visual direction, integrated into the Aeme storefront. Lavender fields, deep plum ink, lime actions, generous sans lettering, and serif emphasis make clothing, jewelry, and beauty feel approachable and expressive. Curved product surfaces and a lightly rotated styling board give the assortment personality while shopping controls remain familiar.

This record describes the selected implementation in `src/styles/global.css`, `src/styles/pages.css`, `src/components/storefront.ts`, `src/layouts/Storefront.astro`, and `src/data/presentation.ts`. The same Play world extends across the ten storefront pages and the openly labeled local admin demo.

**Key Characteristics:**

- Lavender and warm-white surfaces with strong plum text.
- Lime pill actions and explicit selected moods.
- Large Geist headlines with Newsreader italic contrast.
- Asymmetrical styling imagery beside orderly product grids.

## Colors

### Primary

**Plum** is the default text, focus, and selected-control color. **Lime** identifies primary shopping actions; its hover shade supplies immediate feedback.

### Secondary

**Lavender** carries broad branded fields, including the header and hero. **Pale Lavender** supports the closing story and signup area. Keep these tonal surfaces calm enough for the darker ink to lead.

### Neutral

**Warm White** is the catalog and footer surface; **White** supports dialogs and product controls. **Muted Plum** is secondary copy, **Line** separates content, **Soft** fills utility fields, and **Stroke** outlines mood and email controls. Exact primitives are normative in the frontmatter.

**The Plum Ink Rule.** Text and interaction states remain tied to the selected plum/lavender/lime palette.

## Typography

**Display and body:** locally bundled Geist, with Segoe UI and sans-serif fallbacks. **Wordmark and emphasis:** locally bundled Newsreader, with Bodoni MT/Georgia or Georgia fallbacks matching the source roles.

Variable WOFF2 files load with `font-display: swap`: Geist normal (100-900), Newsreader normal and italic (200-800). Geist is preloaded by the page. Font files and SIL Open Font License notices live in `public/assets/fonts/`; provenance is recorded there.

**Availability exception:** Newsreader was the only cached licensed variable serif with both normal and italic available under the restricted network. It preserves the inherited serif contrast. Its use is an explicit exception to Impeccable's default-font warning, not a standing preference for unrelated future designs.

The display is tightly set; its italic word uses Newsreader at a lighter weight. Body descriptions use comfortable line height, typically 1.7-1.8. Product captions remain compact, and prices and bag quantities use tabular numerals. Mobile display sizes reduce at the observed breakpoints; the wordmark becomes 3rem.

## Layout

Merchandising sections use a centered container (maximum 1680px); the full-page shopper surfaces use a tighter container (maximum 1540px). Desktop gutters are proportional (4.2% for broad catalog sections), with generally 5% mobile gutters. The homepage hero places copy beside imagery; its styling board uses a nonoverlapping asymmetrical grid (1.85fr / 1fr), with the main product spanning two rows beside two smaller products. The board gap is 20px on desktop and 18px on mobile.

The product catalog uses four square-image columns on desktop and two at 800px and below. At that boundary, the header reduces from 94px to 78px, desktop links become a menu, the mood board moves beneath copy, and product detail, cart/checkout, address, and About layouts stack. Order summaries stop sticking on narrow screens. At 480px form grids become one column, cart totals wrap beneath item details, dialog padding tightens, and the newsletter submit button spans the row.

The existing hero/navigation breakpoint is 1150px. Page-specific layouts also adapt at 1100px: shop filters use three columns, collection tiles use two, and admin metrics reduce to two columns. At 800px shop filters use two columns and admin navigation wraps above the content. The signup area becomes one column at 800px.

**Admin Operate surface:** retain the selected fonts, plum ink, lavender tonal surfaces, and familiar actions while prioritizing aligned tables, compact headings, labeled fields, and quiet summary cards. A desktop sidebar supports task switching; mobile moves it above the content. Dense data tables remain inside horizontal scrolling containers. The styling board's rotations remain a merchandising treatment rather than a task-layout device.

## Elevation & Depth

Most catalog and task surfaces are flat and separated with whitespace, tonal fields, and fine dividers. Styling cards use a soft ambient shadow beneath their gentle rotations. Search, admin editing, and contextual information use dialogs with a stronger shadow and dark translucent backdrop. Product details, shopping cart, checkout, and account are full pages. The mobile menu has a restrained soft shadow.

The selected header is lavender. Reduced-transparency removes blur; increased-contrast strengthens the header divider and secondary text. Motion is brief: dialog reveal (220ms), small product-image transitions, and immediate press feedback (scale 0.97). Reduced-motion removes transitions, animation, and smooth scrolling.

## Shapes

Primary shopping actions and category/mood controls are pill-shaped. Product images and styling cards have gently curved corners. Search and newsletter email fields retain square edges; the page forms use gently curved controls and panels. Hearts, bag counts, and color swatches are circular. The tilted board uses small rotations (-4, +5, +3 degrees) and straightens slightly on hover while preserving separate readable labels.

## Components

- **Navigation:** Newsreader wordmark, page links, search, wishlist, account, and shopping-cart controls. Current page links expose `aria-current`; the mobile menu uses `aria-expanded` and includes account, wishlist, and admin destinations.
- **Actions:** lime primary buttons use plum text; signup uses a square plum action with white text. Outline actions retain a pill shape. Keyboard focus has a visible plum outline (3px, offset 4px); core controls remain touch-sized.
- **Mood selector:** native buttons for the first three editable collections expose `aria-pressed`. Choosing a mood replaces the three-piece board, announces its description, and updates the Shop your mood destination to the chosen collection.
- **Product cards and details:** square local illustrations, visible names and USD prices, independent wishlist buttons, and links to full product pages. Quick view remains visible on mobile. Product pages provide full/detail image crops, native color and size choices, quantity, and explicit demo availability.
- **Shopping cart and checkout:** full pages for variant review, quantity/removal actions, availability feedback, totals, contact/address fields, delivery selection, and simulated payment choices. Checkout produces a local demo-order receipt; it never collects real payment.
- **Account:** page tabs expose orders, editable profile, and address management. Order summaries and details retain clear dates, status, quantities, and totals, with explicit local-demo context.
- **Forms and dialogs:** button, input, select, and textarea controls share inherited typography. Inputs and textareas use the theme caret; every control type receives the visible focus outline. Native browser validation is accompanied by field feedback. Search and admin product/collection editors use labeled native dialogs; contextual information and order details can also open dialogs. Escape dismisses an open dialog or menu.
- **Admin:** a visibly labeled local demo uses tabs/sidebar navigation, product and order tables, stock/visibility controls, collection editors, customer overview, settings, and image upload controls. It extends the existing visual world in Operate mode; task clarity takes priority over merchandising expression.
- **Local continuity:** wishlist and cart retain the original `aeme-favorites` and `aeme-bag` browser-storage keys. Demo catalog, orders, profile, addresses, and settings are also local to the browser.
- **Signup:** labeled email input uses browser validation, and its status message explicitly describes preview-only behavior; mailing delivery is not connected.
- **Imagery:** `public/assets/catalog-sheet.png` (1774 x 887; four columns by two rows) supplies eight illustrative product crops. The native image generation tool created it; full source prompts and usage notes remain in `public/assets/provenance.json`. Local admin uploads can replace product imagery in this browser. These images do not represent actual inventory.

## Do's and Don'ts

### Do

- **Do** preserve the approved lavender/plum/lime palette and Geist/Newsreader relationship.
- **Do** keep mood cards readable and separately shoppable when imagery rotates.
- **Do** preserve keyboard focus, labeled controls, mobile shopping actions, and reduced-motion behavior.
- **Do** ship local assets with their provenance and font license notices.

### Don't

- **Don't** import the discarded comparison palettes or prototype picker into the selected storefront.
- **Don't** hide prices, sizes, or important shopping actions behind hover on mobile.
- **Don't** imply connected checkout, payments, live inventory, or newsletter delivery.


## Homepage action colors

The homepage shop action and Meet Aeme button use plum (`#372044`) with white text. Hover uses a lighter plum (`#513460`). Their pill shape and existing focus and press feedback remain part of the Play system.
