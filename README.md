# Capstone Store

A front-end e-commerce web app with a simulated login, a live product catalog, a cart, and a page to add, edit and delete your own products.

**Live demo:** PASTE-LIVE-LINK-HERE
**Demo login:** username `demo`, password `demo123` (simulated login, not a real account)

## Features
- Login simulation with a session saved in the browser
- Product catalog from FakeStoreAPI with search, category filter and sorting
- Loading placeholders and an error message if the API cannot be reached
- Shopping cart with quantities and total, saved after refresh
- Create, read, update and delete (CRUD) for your own products, saved in localStorage
- Responsive layout with accessible, keyboard-friendly forms

## Architecture
```mermaid
flowchart LR
  User[Browser] --> UI[index.html and style.css]
  UI --> App[js/app.js]
  App --> Auth[js/auth.js login simulation]
  App --> Store[js/store.js cart and CRUD]
  App --> API[js/api.js]
  API --> FakeStore[FakeStoreAPI]
  Auth --> LS[(localStorage)]
  Store --> LS
```

## Project structure
```
index.html
style.css
js/
  api.js     fetch products and categories
  auth.js    login simulation
  store.js   cart and product CRUD (localStorage)
  app.js     page logic and rendering
```

## Run locally
1. Download or clone this repository.
2. Open a terminal in the project folder and run `python -m http.server 8000`.
3. Open `http://localhost:8000` in your browser and log in with the demo account.

## Deployment
The site is deployed on Vercel from this GitHub repository. Every push to the `main` branch updates the live site.

## Notes
Authentication is simulated for learning. Real apps must check passwords on a server. Data you add is stored only in your own browser.
