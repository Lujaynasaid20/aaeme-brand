# Aeme storefront

A mobile-first hackathon ecommerce frontend for clothing, jewelry, and beauty. The approved Play world uses lavender, plum, lime actions, local Geist/Newsreader fonts, and a shoppable mood board across eleven interactive pages.

Everything currently runs as a browser-local demo: shopper journeys, catalog administration, account details, and simulated checkout. There is no real backend, authentication, payment processor, or shared database. API and service integration belong to the team's later backend work.

## Pages

| Page | Route | Interactive scope |
| --- | --- | --- |
| Home | `/` | Mood selector, shoppable board, new arrivals, featured collections, preview newsletter. |
| Shop | `/shop/` | Search, collection/category/audience/price/availability filters, sorting, wishlist actions. |
| Categories | `/categories/` | Twelve categories with Women, Men, and Kids links and live demo product counts. |
| Collections | `/collections/` | Collection discovery and selected collection products; for example `?collection=everyday`. |
| Product details | `/product/` | Product image views, color/size/quantity selection, availability, add to cart; for example `?id=linen-shirt`. |
| Wishlist | `/wishlist/` | Saved pieces, removal, and links to product details. |
| Shopping cart | `/cart/` | Variant review, quantities, removal, totals, availability checks, checkout link. |
| Checkout | `/checkout/` | Contact/address form, sample delivery fees, simulated payment, demo-order receipt. |
| My account | `/account/` | Demo orders, address management, and profile; `?tab=orders`, `addresses`, or `profile`. |
| About Aeme | `/about/` | Brand story, concept-store context, and shopping links. |
| Admin dashboard | `/admin/` | Openly labeled local demo; overview, products, collections, orders, customers, and settings tabs. |

## Run locally

Use Node.js 22.18 or later. On Windows, double-click `start-aeme.cmd` in the project folder and open the URL printed in its window. The launcher uses Astro when installed and otherwise starts the dependency-free preview.

```sh
npm run preview:local
```

Open http://127.0.0.1:4321/ and keep the terminal open. Restart this preview after source edits. It exports all eleven routes from the same store model, page renderers, styles, and shopping script used by Astro into the ignored `.aeme-preview/` folder.

For Astro development and a production build:

```sh
npm install
npm run dev
npm run build
```

Astro writes output to `dist/`; use `npm run preview` to inspect that build. `npm run build:local` exports the dependency-free preview and does not replace the Astro build.

## Interactive demo

Start in Shop, choose a product's color, size, and quantity, then add it to the shopping cart. Checkout accepts sample contact and delivery information, offers standard/express delivery at sample fees, and lets you select a demo card or simulated pay on delivery. No card number is requested and no money moves. Placing a demo order creates a local receipt, clears the cart, and updates demo inventory. The order appears in My account and Admin.

My account provides local profile, saved-address, and order views without sign-in. Admin is intentionally accessible and visibly labeled a local demo. It provides:

- Product search, creation, editing, deletion, active/hidden visibility, prices, sizes, colors, and stock.
- Product image uploads in PNG, JPG, or WebP format, up to 1 MB each; files are read and stored locally rather than uploaded to a server.
- Collection creation, editing, deletion, and product membership.
- Demo order details and status updates: Processing, Shipped, Delivered, or Cancelled. Cancellation restores reserved local stock.
- A customer overview derived from this device's demo checkouts, plus order-value and inventory summaries.
- Store name, tagline, contact email, and standard/express sample delivery fees.

Availability uses sample stock shared across a product's sizes and colors. Unavailable variants or quantities must be adjusted or removed before checkout. Historical demo orders retain the product details and prices recorded when placed.

## Categories and audiences

The three original categories remain, alongside Phone accessories, Shoes, Bags, Baby & maternity, Home textiles, Toys & games, Office & school supplies, Home decor, and Event & party supplies. Every category exposes Women, Men, and Kids groups. For non-wearable products, these describe the intended users rather than who can wear them.

Use Admin ? Products to choose a category and one or more audiences. Shop filters combine both, and direct links use `/shop/?category=shoes&audience=kids`. Categories without assigned products show zero counts and an honest empty state; this update does not invent products or stock. Existing saved catalog edits, cart entries, and wishlist data are preserved when audience metadata is added.

## Local data and limits

The existing `aeme-bag` and `aeme-favorites` keys remain compatible. Additional browser storage holds catalog edits and images, collections, demo orders, profile/addresses, and settings. These records stay in this browser and are not shared accounts or a central database. Clearing site storage removes saved changes and returns to the seed catalog on reload. Storage failures display a notice; unsaved changes may be lost on navigation or reload.

Use sample customer information. No real orders, payments, deliveries, returns, or warehouse updates occur. Newsletter submission shows preview feedback without sending or subscribing the email address. Product photography, prices, color choices, and inventory are illustrative; local assets, prompts, font provenance, and license notices are under `public/assets/`.

Before a real launch, the integration team must connect authenticated customer/admin services, a shared catalog and inventory database, order and payment APIs, delivery/tax rules, and email delivery, then replace sample data and publish final store policies.

## Verification

```sh
npm run check:source
npm run check:store
npx playwright install chromium
npm test
```

Source checks, strict TypeScript checks, and the stock/order/legacy-bag domain tests passed. Installed Chrome was driven through the DevTools Protocol against the actual UI: all ten pages passed checks at 375px and 1440px, and the shopper, checkout, account, wishlist, and admin flows passed with no console errors. Both independent review findings were fixed and the final review was resolved for shipping. Screenshots and the browser-flow record are in [the verification evidence](docs/verification/storefront.json).

The full Astro build and Playwright runner were not executed because their dependencies/runners were unavailable in this workspace. The Chrome DevTools Protocol suite exercised the working frontend directly.

The category extension separately passed Chrome checks at 375, 768, 1024, and 1440 pixels: twelve category groups, thirty-six audience links, combined filters, admin audience persistence, and saved-catalog migration. [Category verification](docs/verification/categories.json).

## Customize

- `src/data/products.ts`: initial sample products and prices.
- `src/data/categories.ts`: category names and Women/Men/Kids audience definitions.
- `src/data/store.ts`: local store state, storage, stock rules, totals, and demo orders.
- `src/data/presentation.ts`: SVG icons and local image presentation.
- `src/components/storefront.ts`: shared navigation/footer and page markup.
- `src/layouts/Storefront.astro` and `src/pages/`: shared Astro document and eleven routes.
- `src/styles/global.css` and `src/styles/pages.css`: approved Play styling and page layouts.
- `src/scripts/storefront.ts`: shopper, checkout, account, and admin behavior.
- `public/assets/`: local imagery, fonts, licenses, and provenance.
- `DESIGN.md`: approved Play design system.
- `GLOSSARY.md`: product vocabulary, including wishlist, shopping cart, and demo order.

Local exploration screenshots and browser profiles remain in ignored `.scratch/` folders. The compact verification reports in `docs/verification/` are included in the repository.
