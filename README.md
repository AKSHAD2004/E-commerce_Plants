# Sahara Social Foundation – Plant Store (React + Vite)

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # production build in /dist (works from any folder or static host)

## Features
Home (hero, categories, bestsellers, mission), Shop (category/price/sort/search/wishlist),
Product page, slide-out cart with free-shipping bar, checkout (demo, no real payment), About page.
Cart and wishlist persist in localStorage. Responsive for mobile.

## Customise
- Products & categories: `src/data/products.js`
- Colours: CSS variables at the top of `src/index.css`
- Plant illustrations are SVG (`src/components/PlantArt.jsx`); to use real photos, add an `image` field
  to products and render an <img> in ProductCard / Product pages.
