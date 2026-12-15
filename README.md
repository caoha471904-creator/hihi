# Maison Véra — Handmade Leather Wallets for Women (SPA)

A pure **HTML + CSS + JavaScript** Single Page Application (zero TypeScript, zero build step required) crafted for direct deployment on **GitHub Pages (Deploy from a branch)**.

## Directory Structure

```text
├── index.html               # Pure HTML5 SPA shell
├── styles/
│   └── main.css             # Pure CSS design tokens & responsive layout
├── scripts/
│   ├── data.js              # Wallet catalog, leather swatches, craft & care content
│   └── app.js               # Hash SPA router, filtering, monogramming, bag & checkout
├── assets/
│   └── images/              # Local wallet & atelier photography
└── .nojekyll                 # Ensures GitHub Pages serves all static files as-is
```

## Deploy to GitHub Pages (Deploy from a branch)

1. Push all files (`index.html`, `styles/`, `scripts/`, `assets/`, `.nojekyll`) to your GitHub repository branch (e.g. `main`).
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **Deploy from a branch**.
4. Under **Branch**, select `main` and folder `/ (root)`, then click **Save**.
5. After ~1 minute, your live storefront will be published at `https://<your-username>.github.io/<repo-name>/`.
