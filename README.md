# MAE Time website

The standalone static website for [MAE Time](https://github.com/TheMayukhG/MAE-Time), the terminal-first time suite in the Minimal Audio Engine ecosystem.

## Deploy

This directory has no build step or package dependencies. Publish it as the root of the MAE-Time repository with GitHub Pages, using Deploy from a branch and the root folder.

Before publishing, update the canonical URL, sitemap, and social-card URLs in index.html if the Pages address differs.

## Add future MAE apps

Edit the MAE_APPLICATIONS array in assets/js/apps.js. Each entry needs an id, name, short description, href, mark, and status. The navigation dropdown renders automatically.

The matching array in the MAE Music website is intentionally documented and should be kept in sync until the ecosystem hub is introduced.

## Local preview

Open index.html directly in a modern browser, or use any static-file server. All interactive visuals are client-side simulations; no terminal input is sent anywhere.
