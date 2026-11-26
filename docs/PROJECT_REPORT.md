# Academic Project Report: CINEVERSE

**Project Title:** CINEVERSE – Interactive Movie Review and Discovery Platform  
**Tagline:** *"Every film leaves a different impression."*

---

## 1. Abstract
CINEVERSE is a full-stack web application created from scratch to help cinema enthusiasts discover films across languages and genres, manage personal watchlists, rate films on a 1–10 scale, and publish spoiler-protected reviews. Unlike cluttered commercial aggregators, CINEVERSE employs an original editorial design system with high-contrast typography, asymmetrical collages, and a clean separation between presentation, client interactivity, and relational database persistence.

## 2. Problem Statement & Objectives
- **Problem:** Casual and serious moviegoers often struggle with noisy, ad-heavy platforms that hide regional cinema and spoil plot twists in review feeds.
- **Objectives:**
  1. Design an original, responsive, accessible 12-page web interface using Semantic HTML5 and CSS3.
  2. Build responsive JavaScript interactions for search, multi-criteria filtering, sorting, 1–10 ratings, watchlist state, and live review previews.
  3. Implement a secure PHP 8 + MySQL 8 backend using PDO prepared statements, session cookies, and `password_hash()`.
  4. Maintain clean Git & GitHub version control and deploy to Render / Vercel.

## 3. System Architecture

```
+-------------------------------------------------------------+
|                  Client Browser (12 Pages)                  |
|    Semantic HTML5  |  CSS3 Grid/Flexbox  |  Vanilla ES6+    |
+-----------------------------+-------------------------------+
                              | Fetch JSON (HTTPS / Same-Origin)
                              v
+-------------------------------------------------------------+
|                   PHP 8.2 REST API Layer                    |
|  auth.php | movies.php | reviews.php | watchlist.php | ...  |
|  PDO Prepared Statements | Session Cookies | Input Filters  |
+-----------------------------+-------------------------------+
                              | TCP/IP (PDO MySQL)
                              v
+-------------------------------------------------------------+
|               MySQL 8 Relational Database                   |
|  users | movies | reviews | watchlist | collections | ...   |
+-------------------------------------------------------------+
```

## 4. Database Design & ER Diagram

```mermaid
erDiagram
    USERS ||--o{ REVIEWS : writes
    USERS ||--o{ WATCHLIST : saves
    MOVIES ||--o{ REVIEWS : receives
    MOVIES ||--o{ WATCHLIST : appears_in
    REVIEWS ||--o{ REVIEW_HELPFUL_VOTES : collects
    COLLECTIONS ||--o{ COLLECTION_MOVIES : contains
    MOVIES ||--o{ COLLECTION_MOVIES : belongs_to

    USERS {
        int id PK
        string name
        string username UK
        string email UK
        string password_hash
        string favorite_genre
    }
    MOVIES {
        int id PK
        string slug UK
        string title
        smallint release_year
        string genre
        string language
        decimal base_rating
    }
    REVIEWS {
        int id PK
        int movie_id FK
        int user_id FK
        tinyint rating
        string title
        text body
        boolean is_spoiler
        int helpful_count
    }
    WATCHLIST {
        int id PK
        int user_id FK
        int movie_id FK
        enum status
        tinyint user_rating
    }
```

## 5. Evaluation Rubric Mapping

| Criterion | Weight | Implemented Evidence |
|---|---|---|
| 1. HTML & CSS – Responsive Design | 15 Marks | 12 semantic HTML5 pages (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `table`, accessible `form`s), CSS custom properties, Flexbox, Grid, 4 viewport breakpoints. |
| 2. JavaScript – Interactive Features | 15 Marks | Instant & page search with empty states, 4-dimensional filters + 4 sort modes, 1–10 rating selector, Watchlist add/remove/counter/watched toggle, Review validation/char-count/spoiler-toggle/live-preview. |
| 3. Git & GitHub – Version Control | 10 Marks | Structured repository with `.gitignore`, clean semantic commit history, `README.md`. |
| 4. PHP & MySQL – Backend Implementation | 25 Marks | `database/schema.sql`, `database/seed.sql`, `config/db.php` (PDO), `api/*.php` endpoints with `password_hash()` / `password_verify()`, sessions, prepared statements. |
| 5. Cloud Deployment – Render or Vercel | 10 Marks | `Dockerfile` + `render.yaml` for PHP/Apache deployment on Render; `vercel.json` for instant Vercel deployment. |
| 6. Project Report & Documentation | 15 Marks | `docs/PROJECT_REPORT.md`, `README.md`, and inline `about.html` architecture table. |
| 7. Demonstration & Viva | 10 Marks | Demo login quick-fill (`demo@cineverse.local` / `demo1234`), live preview studio, Grid/Table switcher. |

## 6. Git & GitHub Workflow Guide
1. Check status & commits: `git log --oneline`
2. Connect GitHub remote:
   ```bash
   git remote add origin https://github.com/<your-username>/cineverse.git
   git branch -M main
   git push -u origin main
   ```

## 7. Viva Voce Quick Q&A
1. **Why use PDO prepared statements instead of `mysqli_query` string concatenation?**  
   Prepared statements separate SQL structure from user data, preventing SQL injection attacks.
2. **How are passwords protected in MySQL?**  
   Using PHP's `password_hash($password, PASSWORD_DEFAULT)` (bcrypt) and verified via `password_verify()`.
3. **How does the Genre Explorer work without reloading the page?**  
   JavaScript listens for tab clicks on `#home-genre-pills`, filters the film array dynamically, and updates `#genre-explorer-grid` with `aria-selected` state updates.
4. **How does the Spoiler Toggle protect readers?**  
   When `isSpoiler` is enabled, the review body renders inside a `.spoiler-mask.blurred` container with CSS `filter: blur(6px)` until the user clicks "Reveal Spoiler".
5. **How does CINEVERSE deploy to Render?**  
   Using the included `Dockerfile` (`php:8.2-apache` with `pdo_mysql` and `mysqli`) and `render.yaml` blueprint connected to cloud MySQL credentials via environment variables.
