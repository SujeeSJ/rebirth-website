# Re Birth Creators

A full-stack sculpture store with React, React Router, Vite, a Node.js API and SQLite. The catalog starts with 12 sample sculptures across eight collections.

## Open in VS Code

Use Node.js 22.13 or newer. From the cloned project folder:

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. The dev server runs React and the API together. The production build uses the same API:

```sh
npm run build
npm start
```

The database defaults to `data/store.sqlite`. Set `REBIRTH_DB` to an absolute path on a persistent volume for deployment, and back it up. Set `PORT` on the production server if needed. Use HTTPS for hosted access and set `REBIRTH_SECURE_COOKIE=1` behind an HTTPS reverse proxy.

## Create an administrator

Set `REBIRTH_ADMIN_EMAIL` and `REBIRTH_ADMIN_PASSWORD` in your terminal or secret manager, then run `npm run admin:create`. Use a unique password of at least 10 characters. If you configured `REBIRTH_DB`, use the same value here as for the server. The command creates an administrator for a new email address. It never resets a password or promotes an existing customer account.

Sign in at `/account`, then open `/admin`. The dashboard manages product details, stock, collection membership and store visibility. It also lists order and delivery details, lets administrators advance or cancel eligible orders, and shows studio enquiries. Product creation can reuse the supplied catalog images. Orders reserve stock at submission. Cancellation returns the stock.

## What works

- Customer registration, sign-in and sign-out with a server-side session
- Database-backed catalog, stock, customer accounts, orders and enquiry inbox
- Search, filters, quick view, image enlargement, wishlist sharing, bag and bundles
- Account-specific order history and tracking
- Admin product management and order status updates

Checkout records an order and reserves stock. The studio arranges payment and delivery separately. Payment processing, carrier tracking, password reset and newsletter delivery are not connected. The wishlist and shopping bag stay on the current browser. The shipped catalog and brand content are samples. Database files and credentials are excluded from Git.

The React storefront uses Silaii’s public shopping structure as a reference and provides original Re Birth Creators branding and imagery. The directory at `/pages/sitemap` lists the implemented Re Birth Creators pages.

## Storefront screenshots

- [Desktop storefront](docs/ui/storefront-desktop.jpg)
- [Mobile storefront](docs/ui/storefront-mobile.jpg)
- [Desktop product page](docs/ui/product-desktop.jpg)
