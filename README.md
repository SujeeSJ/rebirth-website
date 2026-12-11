# Re Birth Creators

A React sculpture storefront built with Vite and React Router. The navigation and shopping flows take inspiration from Silaii. The visual design, sample catalog and imagery use the Re Birth Creators brand.

## Open in VS Code

Open the project folder in VS Code. Use Node.js 22.12 or newer (or Node.js 20.19 or newer within the 20.x release line). In the VS Code terminal:

```sh
npm ci
npm run dev
```

For a production build, run `npm run build`. To preview that build locally, run `npm run preview`. Open `http://localhost:3000` in your browser. Both local servers use port 3000. On a static host, configure an SPA fallback to `index.html` for routes such as `/products/nataraja`.

## Content and demo behaviour

- `catalog.js` contains the collections, sample products, prices and journal articles.
- `src/content.js` contains studio and customer support content.
- `public/assets` contains the site imagery and fonts.

Search, filters, product quick view, image enlargement, wishlist, the cart drawer, checkout, and order lookup work in the browser. The cart, wishlist and demo order history persist on the current device. Checkout collects no payment. Enquiry and newsletter forms provide local preview feedback.

## Reference coverage

Silaii’s public sitemap listed 205 product URLs, 73 collection URLs, 58 general pages, 3 blog indexes and 14 articles at the time of review. This React project uses original Re Birth Creators content: 12 sample products, 8 subject collections, 3 journal articles and dedicated routes for the storefront, studio, customer support, and commerce flows.

| Area | What works in this sample | What requires store data or integration |
| --- | --- | --- |
| Shopping | Home, collection navigation, featured carousel, filters, search, sorting, product details, zoom and quick view | Full Re Birth Creators inventory, product variants, licensed merchandise, pricing and assets |
| Checkout | Wishlist sharing, bag, bundle selection, demo orders, order history and device-local order lookup | Customer authentication, payments, tax, delivery rates, shipping and shared order records |
| Studio | Projects, appointments, careers, events, customer stories, commissions, gifting and studio journal | Actual venues and dates, job listings, appointment booking, form delivery and uploads |
| Loyalty | Device-local demo points and storefront sharing | Account-linked rewards, discounts, referral attribution and payout |
| Support | Contact, FAQ, care, shipping, returns, privacy, terms, intellectual property and site directory | Approved business policies and support team inbox |

Silaii-specific product listings, promotions, licensed titles, store addresses, articles and third-party app pages are outside this sample. The site directory at `/pages/sitemap` lists the Re Birth Creators pages.
