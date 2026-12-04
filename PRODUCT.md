# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Mobile-first fashion and beauty shoppers browsing clothing, jewelry, and beauty products. Hackathon reviewers evaluate shopper journeys and the openly labeled local admin demo on desktop and mobile.

## Product Purpose

Aeme brings everyday clothing, jewelry, and beauty into one storefront. The user approved Play, and its mood-led visual world now extends across eleven interactive frontend pages: Home, Shop, Categories, Collections, Product details, Wishlist, Shopping cart, Checkout, My account, About Aeme, and Admin dashboard.

## Operating Context

The user is the frontend member of a hackathon team. Their teammates own the later API, backend, authentication, and payment integrations. The current implementation demonstrates complete browser-local journeys without a shared database or real commerce services.

The original `aeme-bag` and `aeme-favorites` storage keys are preserved. Catalog changes, uploaded product images, collections, demo orders, profile/addresses, and settings are also saved in this browser. They are not shared with other devices or users.

## Capabilities and Constraints

The shopper frontend supports mood discovery, collections, catalog search, category/audience/price/availability filters, sorting, product image views, size/color/quantity selection, wishlist actions, and cart editing. It starts with eight sample products and USD prices; the local admin can change the catalog.

Checkout collects sample contact and delivery details, offers standard/express delivery with configurable sample fees, and simulates payment choices without collecting card details. Completing it creates a demo order, clears the cart, and reduces local demo stock. Account pages show these orders and allow profile and address management. Order statuses are Processing, Shipped, Delivered, and Cancelled; these describe simulated progress, and cancellation restores reserved demo stock.

The admin dashboard is explicitly labeled a local demo. It supports product creation, editing, deletion, visibility and stock changes; PNG/JPG/WebP image uploads up to 1 MB; collection creation, editing, deletion, and product membership; order status updates; a customer overview derived from demo checkouts; and store/contact/shipping settings. Demo stock is shared across a product's size and color choices.

There is no real backend, customer/admin authentication, payment processing, order fulfillment, live inventory, or shared customer database. No real order, charge, delivery, or return is created. Newsletter feedback remains preview-only. Form data and image uploads stay on this device; use sample information. Browser storage limits can prevent changes from persisting.

The approved Play world retains lavender, plum, lime, bundled Geist/Newsreader fonts, and local illustrative catalog imagery under `public/assets/`. Asset provenance and font licenses accompany them. These images and sample quantities do not represent real inventory. The selected visual system remains documented in `DESIGN.md` and `.impeccable/design.json`.

## Brand Commitments

The name is Aeme, including the About Aeme page. Its tagline is "A little more you." Its assortment includes clothing, jewelry, and beauty. Preserve the approved Play identity and established brand spelling as the frontend grows.

## Evidence on Hand

- `src/data/products.ts`: seed catalog, prices, descriptions, and sizes.
- `src/data/store.ts`: local store model, storage keys, availability, cart totals, and demo orders.
- `src/data/presentation.ts`: imagery and SVG icon markup.
- `src/components/storefront.ts`: shared shell and eleven page renderers.
- `src/layouts/Storefront.astro` and `src/pages/`: Astro document and routes.
- `src/styles/global.css` and `src/styles/pages.css`: approved visual world and page layouts.
- `src/scripts/storefront.ts`: shopper, account, checkout, and admin interactions.
- `public/assets/`: local imagery, fonts, provenance, and license notices.
- `README.md`: routes, local setup, validation commands, and demo limits.
- `GLOSSARY.md`: shopper and demo-store terminology.

## Product Principles

- Let shoppers explore before asking them to commit.
- Keep core shopping controls familiar and accessible.
- Make interactive frontend demonstrations explicit about their local scope.
- Preserve the approved Play world, original browser-state keys, and established Aeme name.
- Keep later service integrations separate from simulated orders, availability, and account data.

## Categories and Audiences

The catalog supports Clothing, Jewelry, Beauty, Phone accessories, Shoes, Bags, Baby & maternity, Home textiles, Toys & games, Office & school supplies, Home decor, and Event & party supplies. Every category can be browsed for Women, Men, or Kids. Products can belong to multiple audiences; for non-wearable items, audience describes intended users. Admin assigns these groups, and old saved products receive compatible audience metadata without resetting catalog edits or shopper data. New categories remain empty until products are assigned.
