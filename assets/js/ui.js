/* ==========================================================================
   CINEVERSE – Shared UI Components (Header, Footer, Cards, Toasts, Ratings)
   ========================================================================== */

window.CineverseUI = {
  RATING_LABELS: {
    1: 'Unwatchable',
    2: 'Deeply Flawed',
    3: 'Weak',
    4: 'Below Average',
    5: 'Mixed Feelings',
    6: 'Watchable',
    7: 'Solid Craft',
    8: 'Memorable',
    9: 'Extraordinary',
    10: 'Masterpiece'
  },

  escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  initials(name) {
    return String(name || 'CV')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0] ? p[0].toUpperCase() : '')
      .join('') || 'CV';
  },

  toast(message, isError = false) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast${isError ? ' toast-error' : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  },

  renderHeader(activePage) {
    const header = document.getElementById('site-header');
    if (!header) return;

    const user = window.CineverseStore.getCurrentUser();
    const watchlistCount = window.CineverseStore.getWatchlistSync().length;
    const navItems = [
      { id: 'home', label: 'Home', href: 'index.html' },
      { id: 'discover', label: 'Discover', href: 'discover.html' },
      { id: 'reviews', label: 'Reviews', href: 'reviews.html' },
      { id: 'collections', label: 'Collections', href: 'collections.html' },
      { id: 'community', label: 'Community', href: 'index.html#community' }
    ];

    const linksHTML = navItems
      .map(
        (item) =>
          `<a class="nav-link${activePage === item.id ? ' active' : ''}" href="${item.href}">${item.label}</a>`
      )
      .join('');

    const profileHref = user ? 'profile.html' : 'login.html';
    const profileLabel = user ? this.escapeHTML(user.name.split(' ')[0]) : 'Login';

    header.innerHTML = `
      <div class="container nav-shell">
        <a class="brand-logo" href="index.html" aria-label="CINEVERSE Home">
          <span class="brand-mark" aria-hidden="true">&#9654;</span>
          <span>CINEVERSE</span>
        </a>

        <nav class="nav-links" aria-label="Primary navigation">
          ${linksHTML}
        </nav>

        <div class="nav-tools">
          <div class="nav-search">
            <span class="nav-search-icon" aria-hidden="true">&#128269;</span>
            <label for="global-nav-search" class="sr-only">Search movies</label>
            <input id="global-nav-search" type="search" placeholder="Search films..." autocomplete="off">
            <div id="global-search-results" class="nav-search-results" role="listbox"></div>
          </div>

          <a class="watchlist-nav-btn" href="watchlist.html" aria-label="Watchlist">
            <span>Watchlist</span>
            <span class="watchlist-count" id="nav-watchlist-count">${watchlistCount}</span>
          </a>

          <a class="btn btn-outline btn-sm desktop-only" href="${profileHref}">${profileLabel}</a>
          <a class="btn btn-accent btn-sm desktop-only" href="write-review.html">Write Review</a>

          <button type="button" class="nav-toggle" id="nav-toggle-btn" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Toggle navigation menu">
            &#9776;
          </button>
        </div>
      </div>

      <div class="mobile-drawer" id="mobile-drawer">
        <nav class="mobile-drawer-links" aria-label="Mobile navigation">
          ${navItems.map((item) => `<a class="${activePage === item.id ? 'active' : ''}" href="${item.href}">${item.label}</a>`).join('')}
          <a href="watchlist.html">Watchlist (${watchlistCount})</a>
          <a href="${profileHref}">${user ? 'My Profile (' + this.escapeHTML(user.name) + ')' : 'Login / Register'}</a>
          <a href="about.html">About</a>
          <a href="contact.html">Contact</a>
        </nav>
        <a class="btn btn-accent" href="write-review.html" style="width:100%;">Write a Review</a>
      </div>
    `;

    this.bindHeaderEvents();
  },

  bindHeaderEvents() {
    const toggleBtn = document.getElementById('nav-toggle-btn');
    const drawer = document.getElementById('mobile-drawer');
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    const searchInput = document.getElementById('global-nav-search');
    const resultsBox = document.getElementById('global-search-results');
    if (searchInput && resultsBox) {
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        if (!q) {
          resultsBox.classList.remove('open');
          resultsBox.innerHTML = '';
          return;
        }
        const matches = window.CINEVERSE_DATA.movies
          .filter((m) => m.title.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q))
          .slice(0, 5);
        if (matches.length === 0) {
          resultsBox.innerHTML = `<p style="padding:0.6rem; margin:0; font-size:0.85rem; color:var(--muted);">No films found for "${this.escapeHTML(q)}"</p>`;
        } else {
          resultsBox.innerHTML = matches
            .map(
              (m) => `
              <a class="nav-search-item" href="movie.html?slug=${encodeURIComponent(m.slug)}">
                <img src="${m.poster}" alt="${this.escapeHTML(m.title)} poster">
                <div>
                  <strong style="display:block; font-size:0.88rem;">${this.escapeHTML(m.title)}</strong>
                  <span style="font-size:0.75rem; color:var(--muted);">${m.year} &middot; ${this.escapeHTML(m.genre)} &middot; &#9733; ${m.rating}</span>
                </div>
              </a>`
            )
            .join('');
        }
        resultsBox.classList.add('open');
      });

      document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !resultsBox.contains(e.target)) {
          resultsBox.classList.remove('open');
        }
      });

      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && searchInput.value.trim()) {
          e.preventDefault();
          window.location.href = `discover.html?q=${encodeURIComponent(searchInput.value.trim())}`;
        }
      });
    }
  },

  syncWatchlistBadge() {
    const el = document.getElementById('nav-watchlist-count');
    if (el) {
      el.textContent = String(window.CineverseStore.getWatchlistSync().length);
    }
  },

  renderFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a class="brand-logo" href="index.html" style="color:#FFFFFF; margin-bottom:0.85rem;">
              <span class="brand-mark" aria-hidden="true">&#9654;</span>
              <span>CINEVERSE</span>
            </a>
            <p style="max-width:34ch; font-size:0.92rem;">
              Every film leaves a different impression. An original editorial platform for thoughtful movie reviews, curated collections, and personal watchlists.
            </p>
          </div>

          <div>
            <h4>Explore</h4>
            <ul class="footer-links">
              <li><a href="discover.html">Discover Movies</a></li>
              <li><a href="reviews.html">Movie Reviews</a></li>
              <li><a href="collections.html">Collections</a></li>
              <li><a href="write-review.html">Write a Review</a></li>
            </ul>
          </div>

          <div>
            <h4>Platform</h4>
            <ul class="footer-links">
              <li><a href="about.html">About CINEVERSE</a></li>
              <li><a href="watchlist.html">My Watchlist</a></li>
              <li><a href="profile.html">Member Profile</a></li>
              <li><a href="contact.html">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4>Legal &amp; Trust</h4>
            <ul class="footer-links">
              <li><a href="about.html#privacy">Privacy Policy</a></li>
              <li><a href="about.html#terms">Terms and Conditions</a></li>
              <li><a href="login.html">Sign In</a></li>
              <li><a href="register.html">Create Account</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; 2026 CINEVERSE — Interactive Movie Review and Discovery Platform.</span>
          <span>Built with Semantic HTML5, Responsive CSS, JavaScript, PHP &amp; MySQL.</span>
        </div>
      </div>
    `;
  },

  movieCardHTML(movie) {
    const saved = window.CineverseStore.isInWatchlist(movie.slug);
    return `
      <article class="movie-card">
        <div class="movie-poster-wrap">
          <a href="movie.html?slug=${encodeURIComponent(movie.slug)}">
            <img src="${movie.poster}" alt="${this.escapeHTML(movie.title)} movie poster" loading="lazy">
          </a>
          <div class="movie-poster-badges">
            <span class="rating-pill">&#9733; ${Number(movie.rating).toFixed(1)}</span>
            <button type="button"
              class="movie-watchlist-fab${saved ? ' saved' : ''}"
              data-watchlist-toggle="${this.escapeHTML(movie.slug)}"
              aria-label="${saved ? 'Remove from watchlist' : 'Add to watchlist'}"
              title="${saved ? 'In Watchlist (click to remove)' : 'Add to Watchlist'}">
              ${saved ? '&#10003;' : '+'}
            </button>
          </div>
        </div>
        <div class="movie-card-body">
          <div class="movie-meta-line">
            <span class="badge">${this.escapeHTML(movie.genre)}</span>
            <span>${movie.year}</span>
            <span>&middot;</span>
            <span>${this.escapeHTML(movie.language)}</span>
          </div>
          <h3 class="movie-title">
            <a href="movie.html?slug=${encodeURIComponent(movie.slug)}">${this.escapeHTML(movie.title)}</a>
          </h3>
          <p style="font-size:0.86rem; color:var(--muted); margin:0;">Dir. ${this.escapeHTML(movie.director)} &middot; ${movie.runtime} min</p>
          <div class="movie-card-actions">
            <span style="font-size:0.78rem; color:var(--muted);">${movie.reviewCount} reviews</span>
            <a class="btn btn-primary btn-sm" href="movie.html?slug=${encodeURIComponent(movie.slug)}">View Details</a>
          </div>
        </div>
      </article>
    `;
  },

  reviewCardHTML(review, movieTitleMap = {}) {
    const movieTitle = movieTitleMap[review.movieSlug] || review.movieSlug;
    const voted = window.CineverseStore.hasVotedHelpful(review.id);
    const bodyHTML = review.isSpoiler
      ? `
        <div class="spoiler-mask blurred" data-spoiler-box>
          <div class="spoiler-bar">
            <span>&#9888; Spoiler Alert</span>
            <button type="button" class="btn btn-outline btn-sm" style="padding:0.25rem 0.6rem; font-size:0.72rem;" data-reveal-spoiler>Reveal Spoiler</button>
          </div>
          <p class="review-excerpt spoiler-text">${this.escapeHTML(review.body)}</p>
        </div>`
      : `<p class="review-excerpt">${this.escapeHTML(review.body)}</p>`;

    return `
      <article class="review-card">
        <div class="review-card-top">
          <div class="reviewer-chip">
            <span class="avatar-circle" aria-hidden="true">${this.initials(review.author)}</span>
            <div>
              <strong style="display:block; font-size:0.92rem;">${this.escapeHTML(review.author)}</strong>
              <a class="review-movie-tag" href="movie.html?slug=${encodeURIComponent(review.movieSlug)}">${this.escapeHTML(movieTitle)}</a>
            </div>
          </div>
          <span class="rating-pill">${review.rating}/10</span>
        </div>

        <h3 class="review-title">${this.escapeHTML(review.title)}</h3>
        ${bodyHTML}

        <div class="review-card-footer">
          <time datetime="${this.escapeHTML(review.date)}">${this.escapeHTML(review.date)}</time>
          <button type="button" class="helpful-btn${voted ? ' voted' : ''}" data-helpful-id="${review.id}" ${voted ? 'disabled' : ''}>
            &#9650; Helpful (<span>${review.helpful}</span>)
          </button>
        </div>
      </article>
    `;
  },

  bindGlobalCardInteractions(root = document) {
    root.addEventListener('click', async (e) => {
      const wlBtn = e.target.closest('[data-watchlist-toggle]');
      if (wlBtn) {
        const slug = wlBtn.getAttribute('data-watchlist-toggle');
        const result = await window.CineverseStore.toggleWatchlist(slug);
        wlBtn.classList.toggle('saved', result.added);
        wlBtn.innerHTML = result.added ? '&#10003;' : '+';
        wlBtn.setAttribute('aria-label', result.added ? 'Remove from watchlist' : 'Add to watchlist');
        this.syncWatchlistBadge();
        this.toast(result.added ? 'Added to your Watchlist.' : 'Removed from your Watchlist.');
        return;
      }

      const revealBtn = e.target.closest('[data-reveal-spoiler]');
      if (revealBtn) {
        const box = revealBtn.closest('[data-spoiler-box]');
        if (box) {
          const isBlurred = box.classList.toggle('blurred');
          revealBtn.textContent = isBlurred ? 'Reveal Spoiler' : 'Hide Spoiler';
        }
        return;
      }

      const helpfulBtn = e.target.closest('[data-helpful-id]');
      if (helpfulBtn && !helpfulBtn.disabled) {
        const id = Number(helpfulBtn.getAttribute('data-helpful-id'));
        const res = await window.CineverseStore.toggleHelpful(id);
        if (!res.alreadyVoted) {
          helpfulBtn.classList.add('voted');
          helpfulBtn.disabled = true;
          const span = helpfulBtn.querySelector('span');
          if (span) span.textContent = String(res.helpful);
          this.toast('Marked review as helpful.');
        }
      }
    });
  }
};
