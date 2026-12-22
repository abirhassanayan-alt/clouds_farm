# Clouds Farm

Website for Clouds Farm (Birampur, Dinajpur, Bangladesh): a scroll-film landing page and a shop / agri-tourism web app.

- `index.html` is the landing page. The "Enter" button opens `app.html`, the shop and tours app.
- `app.html` is the built single-file shop app (login, wallet, orders, tour bookings, admin).
- `media/` holds the film frames and photos.
- `shop-source/` is the source of the shop app (Vite, React, TypeScript, Tailwind). Run `npm install` then `npm run build` in it, and copy `dist/index.html` to `app.html` in the root.

Shared database: see `SUPABASE_SETUP.md` (about 15 minutes, free). Until then the site runs in demo mode.

Note (demo mode): accounts, orders and wallets are saved in each visitor's own browser (localStorage). The shared database setup fixes this.
