# CINEVERSE – Interactive Movie Review and Discovery Platform

> *"Every film leaves a different impression."*

**CINEVERSE** is an original, responsive, editorial movie review and film discovery web application built from scratch using **Semantic HTML5**, **Responsive CSS3**, **Vanilla JavaScript**, **PHP 8.2 (PDO)**, and **MySQL 8**.

---

## Key Features

- **Original Editorial Visual Identity**: Custom `#F7F5FF` / `#29234D` / `#FF6B6B` / `#D8F36A` color system with *Space Grotesk* + *Inter* typography and 16 bespoke SVG film posters.
- **12 Semantic HTML5 Pages**:
  1. `index.html` — Home (Hero collage, Trending Movies, Featured Review, Recent Reviews, Genre Explorer, Curated Collections)
  2. `discover.html` — Discover Movies (Live search, Genre/Year/Language/Rating filters, 4 sort modes, Grid & Table toggle)
  3. `movie.html` — Movie Details (Specs table, 1–10 quick rating widget, score histogram, reviews)
  4. `reviews.html` — Reviews & Community (Search/filter reviews, spoiler toggle, helpful counter, Top Voices)
  5. `write-review.html` — Write a Review (Validation, 1–10 selector, live character counter, spoiler switch, real-time Live Preview card)
  6. `collections.html` — Curated Collections (Hidden Gems, Weekend Watch, Masterpieces, Mind-Bending Movies, Comfort Films, Indian Cinema)
  7. `watchlist.html` — Watchlist (Counter badge, To Watch / Watched status toggle, runtime remaining)
  8. `login.html` — Member Login (with Demo Account quick-fill: `demo@cineverse.local` / `demo1234`)
  9. `register.html` — Member Registration (validation + password strength indicator)
  10. `profile.html` — User Profile (stats, published reviews table, profile editor)
  11. `about.html` — About, Architecture Table, Privacy Policy & Terms
  12. `contact.html` — Contact Desk Form
- **Dual-Mode Persistence**: Automatically detects a live PHP + MySQL backend via `api/health.php`; seamlessly falls back to `localStorage` when previewed as a static site (e.g., Vercel or local static HTTP server).

---

## Local Setup (XAMPP / WAMP / Laragon + MySQL)

1. Copy the project folder to `htdocs/cineverse` (or point Apache VirtualHost to this directory).
2. Open **phpMyAdmin** or MySQL CLI and import:
   - `database/schema.sql`
   - `database/seed.sql`
3. Verify database credentials in `config/db.php` (defaults: `127.0.0.1:3306`, `cineverse_db`, user `root`, empty password).
4. Visit `http://localhost/cineverse/` and check `api/health.php` returns `{"ok":true,"db":true}`.

---

## Cloud Deployment

### Option A: Render (Full PHP 8.2 + Apache + MySQL)
1. Push this repository to GitHub.
2. Provision a managed MySQL database (e.g., Aiven / Railway / Filess.io) and run `database/schema.sql` + `database/seed.sql`.
3. On **Render**, create a **New Blueprint** or **Web Service** using the included `Dockerfile` and `render.yaml`.
4. Set environment variables: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS` (or `DATABASE_URL`).

### Option B: Vercel (Instant Static Frontend Deployment)
1. Import the GitHub repository into **Vercel** (`vercel.json` is pre-configured).
2. All 12 pages and JavaScript interactive features work immediately via the built-in `CineverseStore` local persistence layer.

---

## Documentation
- Full Academic Project Report & Viva Preparation: [`docs/PROJECT_REPORT.md`](docs/PROJECT_REPORT.md)
