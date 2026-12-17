# FoodHub Restaurant Website

A static restaurant site with a scroll-driven 3D plate, a 33-dish menu, a saved order and a reservation form.

## Stack
HTML, CSS and vanilla JavaScript with [three.js](https://threejs.org), [GSAP](https://gsap.com) (ScrollTrigger, SplitText, Flip) and [Lenis](https://lenis.darkroom.engineering). The libraries are committed to the repo, so no build step is needed to run or deploy it.

## Run locally
Serve the folder with any static server, for example `npx serve .`.

## Editing
- Dishes, prices and photos: `assets/js/dishes.js`.
- 3D scene: edit `src/scene.js`, then run `npm install && npm run build` to regenerate `assets/js/scene.bundle.js`.

## Deployment
Pushing to `master` publishes the site to GitHub Pages through `.github/workflows/deploy.yml`.

## Notes
- The reservation, checkout and newsletter forms have no backend. They say so to the visitor.
- Dish photos that are not in `assets/images` load from Unsplash under the Unsplash License.
