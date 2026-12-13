# FoodHub Restaurant Website

Responsive static restaurant website with a persistent browser cart, menu category filtering, and client-side reservation validation.

## Stack
HTML5, Tailwind CSS 3 (CLI build), vanilla JavaScript, GitHub Pages.

## Local setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Run `npm run build` to compile minified CSS.
4. Serve this folder with any static server, for example `npx serve .`.
5. Use `npm run watch` while developing Tailwind classes.

## GitHub Pages deployment
The GitHub Actions workflow in `.github/workflows/deploy.yml` builds Tailwind and deploys the site after each push to `master`.
1. In repository **Settings → Pages**, choose **GitHub Actions** as the build and deployment source.
2. Push to `master` or manually run the deploy workflow from the Actions tab.
3. When the workflow completes, open the URL shown in its deployment environment. The expected URL is https://oohhhyyaa1.github.io/resturant-website/.

## Features
- Cart count, line items, quantities, removal, and subtotal persist in localStorage.
- Menu filters run in the browser without a page reload.
- Reservation form validates name, date, time, party size, and phone. It only confirms locally and does not submit to a backend.
- Production Tailwind CSS is purged and minified during deployment.

## Screenshot
Place a current site screenshot at `docs/screenshot.png` and it will display here:

![FoodHub homepage](docs/screenshot.png)
