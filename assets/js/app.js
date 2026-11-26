/* ==========================================================================
   CINEVERSE – Page Initializers & Interactive Feature Controllers
   ========================================================================== */

(function () {
  const UI = window.CineverseUI;
  const Store = window.CineverseStore;

  function movieTitleMap(movies) {
    return Object.fromEntries(movies.map((m) => [m.slug, m.title]));
  }

  /* 1. HOME PAGE ---------------------------------------------------------- */
  async function initHome() {
    const movies = await Store.getMovies();
    const reviews = await Store.getReviews();
    const map = movieTitleMap(movies);

    const mFilms = document.getElementById('metric-films');
    const mReviews = document.getElementById('metric-reviews');
    if (mFilms) mFilms.textContent = String(movies.length);
    if (mReviews) mReviews.textContent = `${reviews.length}+`;

    const trendingGrid = document.getElementById('trending-movies-grid');
    if (trendingGrid) {
      const trending = movies.filter((m) => m.trending).slice(0, 4);
      trendingGrid.innerHTML = trending.map((m) => UI.movieCardHTML(m)).join('');
    }

    const featuredContainer = document.getElementById('featured-review-container');
    if (featuredContainer && reviews.length > 0) {
      const topReview = [...reviews].sort((a, b) => b.helpful - a.helpful)[0];
      const film = movies.find((m) => m.slug === topReview.movieSlug) || movies[0];
      featuredContainer.innerHTML = `
        <article class="featured-review-card">
          <div class="featured-review-media">
            <img src="${film.poster}" alt="${UI.escapeHTML(film.title)} poster">
          </div>
          <div class="featured-review-content">
            <div style="display:flex; gap:0.6rem; align-items:center; flex-wrap:wrap;">
              <span class="badge badge-lime">${UI.escapeHTML(film.genre)} &middot; ${film.year}</span>
              <span class="badge badge-accent">Score ${topReview.rating}/10</span>
            </div>
            <h3>${UI.escapeHTML(film.title)}</h3>
            <p style="color:rgba(255,255,255,0.72); font-weight:600; margin:0;">"${UI.escapeHTML(topReview.title)}"</p>
            <blockquote class="featured-quote">${UI.escapeHTML(topReview.body)}</blockquote>
            <div class="featured-reviewer-row">
              <div class="reviewer-chip">
                <span class="avatar-circle" style="background:var(--secondary-accent); color:var(--text);">${UI.initials(topReview.author)}</span>
                <div>
                  <strong style="display:block;">${UI.escapeHTML(topReview.author)}</strong>
                  <span style="font-size:0.8rem; color:rgba(255,255,255,0.68);">Published ${UI.escapeHTML(topReview.date)} &middot; ${topReview.helpful} found helpful</span>
                </div>
              </div>
              <a class="btn btn-lime" href="movie.html?slug=${encodeURIComponent(film.slug)}">Read Full Review</a>
            </div>
          </div>
        </article>
      `;
    }

    const recentGrid = document.getElementById('recent-reviews-grid');
    if (recentGrid) {
      recentGrid.innerHTML = reviews.slice(0, 3).map((r) => UI.reviewCardHTML(r, map)).join('');
    }

    const genrePills = document.getElementById('home-genre-pills');
    const genreGrid = document.getElementById('genre-explorer-grid');
    if (genrePills && genreGrid) {
      const genres = window.CINEVERSE_DATA.genres;
      let activeGenre = genres[0];

      const renderGenreMovies = () => {
        const matched = movies.filter((m) => m.genre === activeGenre);
        genreGrid.innerHTML = matched.length
          ? matched.map((m) => UI.movieCardHTML(m)).join('')
          : `<div class="empty-state" style="grid-column:1/-1;"><p>No films in this genre yet.</p></div>`;
      };

      genrePills.innerHTML = genres
        .map(
          (g) =>
            `<button type="button" role="tab" aria-selected="${g === activeGenre}" class="genre-pill${g === activeGenre ? ' active' : ''}" data-genre="${UI.escapeHTML(g)}">${UI.escapeHTML(g)}</button>`
        )
        .join('');

      genrePills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-genre]');
        if (!btn) return;
        activeGenre = btn.getAttribute('data-genre');
        genrePills.querySelectorAll('.genre-pill').forEach((el) => {
          const isAct = el.getAttribute('data-genre') === activeGenre;
          el.classList.toggle('active', isAct);
          el.setAttribute('aria-selected', String(isAct));
        });
        renderGenreMovies();
      });

      renderGenreMovies();
    }

    const collectionsGrid = document.getElementById('home-collections-grid');
    if (collectionsGrid) {
      collectionsGrid.innerHTML = window.CINEVERSE_DATA.collections
        .map((c) => {
          const thumbs = c.movieSlugs
            .map((slug) => movies.find((m) => m.slug === slug))
            .filter(Boolean)
            .slice(0, 4)
            .map((m) => `<img src="${m.poster}" alt="${UI.escapeHTML(m.title)} miniature poster" loading="lazy">`)
            .join('');
          return `
            <article class="collection-card" style="--collection-accent:${c.accent};">
              <div>
                <span class="badge" style="margin-bottom:0.75rem;">${c.movieSlugs.length} Films</span>
                <h3>${UI.escapeHTML(c.name)}</h3>
                <p style="color:var(--muted); font-size:0.92rem; margin:0;">${UI.escapeHTML(c.subtitle)}</p>
              </div>
              <div style="display:flex; align-items:center; justify-content:space-between; gap:1rem;">
                <div class="collection-thumbs">${thumbs}</div>
                <a class="btn btn-outline btn-sm" href="collections.html#${encodeURIComponent(c.slug)}">Open &rarr;</a>
              </div>
            </article>
          `;
        })
        .join('');
    }
  }

  /* 2. DISCOVER PAGE ------------------------------------------------------ */
  async function initDiscover() {
    const searchEl = document.getElementById('filter-search');
    const genreEl = document.getElementById('filter-genre');
    const yearEl = document.getElementById('filter-year');
    const langEl = document.getElementById('filter-language');
    const ratingEl = document.getElementById('filter-rating');
    const sortEl = document.getElementById('filter-sort');
    const resetBtn = document.getElementById('reset-filters-btn');
    const viewBtn = document.getElementById('toggle-view-btn');
    const gridView = document.getElementById('discover-grid-view');
    const tableView = document.getElementById('discover-table-view');
    const tableBody = document.getElementById('discover-table-body');
    const countEl = document.getElementById('discover-count');

    window.CINEVERSE_DATA.genres.forEach((g) => {
      genreEl.insertAdjacentHTML('beforeend', `<option value="${UI.escapeHTML(g)}">${UI.escapeHTML(g)}</option>`);
    });
    window.CINEVERSE_DATA.languages.forEach((l) => {
      langEl.insertAdjacentHTML('beforeend', `<option value="${UI.escapeHTML(l)}">${UI.escapeHTML(l)}</option>`);
    });

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('q')) searchEl.value = urlParams.get('q');
    if (urlParams.get('genre')) genreEl.value = urlParams.get('genre');

    let isTable = false;

    async function render() {
      const results = await Store.getMovies({
        q: searchEl.value,
        genre: genreEl.value,
        year: yearEl.value,
        language: langEl.value,
        minRating: ratingEl.value,
        sort: sortEl.value
      });

      countEl.textContent = `Showing ${results.length} film${results.length === 1 ? '' : 's'}`;

      if (results.length === 0) {
        gridView.hidden = false;
        tableView.hidden = true;
        gridView.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1;">
            <h3>No movies match your filters</h3>
            <p style="color:var(--muted);">Try clearing one or more filters or searching another film title.</p>
            <button type="button" class="btn btn-primary btn-sm" id="inline-clear-filters">Reset All Filters</button>
          </div>
        `;
        const inlineClear = document.getElementById('inline-clear-filters');
        if (inlineClear) inlineClear.addEventListener('click', resetAll);
        return;
      }

      gridView.innerHTML = results.map((m) => UI.movieCardHTML(m)).join('');
      tableBody.innerHTML = results
        .map(
          (m) => `
          <tr>
            <td><strong><a href="movie.html?slug=${encodeURIComponent(m.slug)}">${UI.escapeHTML(m.title)}</a></strong></td>
            <td>${m.year}</td>
            <td><span class="badge">${UI.escapeHTML(m.genre)}</span></td>
            <td>${UI.escapeHTML(m.language)}</td>
            <td>${UI.escapeHTML(m.director)}</td>
            <td><span class="rating-pill">&#9733; ${Number(m.rating).toFixed(1)}</span></td>
            <td>${m.reviewCount}</td>
            <td><a class="btn btn-primary btn-sm" href="movie.html?slug=${encodeURIComponent(m.slug)}">Details</a></td>
          </tr>
        `
        )
        .join('');

      gridView.hidden = isTable;
      tableView.hidden = !isTable;
    }

    function resetAll() {
      searchEl.value = '';
      genreEl.value = '';
      yearEl.value = '';
      langEl.value = '';
      ratingEl.value = '0';
      sortEl.value = 'highest';
      render();
    }

    [searchEl, genreEl, yearEl, langEl, ratingEl, sortEl].forEach((el) => {
      el.addEventListener('input', render);
      el.addEventListener('change', render);
    });
    resetBtn.addEventListener('click', resetAll);

    viewBtn.addEventListener('click', () => {
      isTable = !isTable;
      viewBtn.textContent = isTable ? 'Grid View' : 'Table View';
      viewBtn.setAttribute('aria-pressed', String(isTable));
      render();
    });

    await render();
  }

  /* 3. MOVIE DETAILS PAGE ------------------------------------------------- */
  async function initMovieDetails() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug') || 'the-glass-meridian';
    const movie = await Store.getMovieBySlug(slug);
    const movies = await Store.getMovies();
    const map = movieTitleMap(movies);
    document.title = `${movie.title} — CINEVERSE`;

    const saved = Store.isInWatchlist(movie.slug);
    const heroEl = document.getElementById('movie-hero-container');
    heroEl.innerHTML = `
      <div class="movie-detail-hero">
        <div class="movie-detail-poster">
          <img src="${movie.poster}" alt="${UI.escapeHTML(movie.title)} official poster">
        </div>
        <div>
          <div style="display:flex; flex-wrap:wrap; gap:0.55rem; margin-bottom:1rem;">
            <span class="badge badge-lime">${UI.escapeHTML(movie.genre)}</span>
            <span class="badge badge-accent">${movie.year}</span>
            <span class="badge">${UI.escapeHTML(movie.language)}</span>
            <span class="badge">${movie.runtime} min</span>
          </div>
          <h1>${UI.escapeHTML(movie.title)}</h1>
          <p style="font-size:1.08rem; margin:1rem 0 1.5rem; max-width:58ch;">${UI.escapeHTML(movie.synopsis)}</p>
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.9rem;">
            <span class="rating-pill" style="font-size:1.1rem; padding:0.5rem 1rem; background:var(--secondary-accent); color:var(--text);">
              &#9733; ${Number(movie.rating).toFixed(1)} / 10
            </span>
            <button type="button" id="detail-watchlist-btn" class="btn ${saved ? 'btn-lime' : 'btn-outline-light'}">
              ${saved ? '&#10003; In Watchlist' : '+ Add to Watchlist'}
            </button>
            <a class="btn btn-accent" href="write-review.html?movie=${encodeURIComponent(movie.slug)}">Write a Review</a>
          </div>
        </div>
      </div>
    `;

    const wlBtn = document.getElementById('detail-watchlist-btn');
    wlBtn.addEventListener('click', async () => {
      const res = await Store.toggleWatchlist(movie.slug);
      wlBtn.className = `btn ${res.added ? 'btn-lime' : 'btn-outline-light'}`;
      wlBtn.innerHTML = res.added ? '&#10003; In Watchlist' : '+ Add to Watchlist';
      UI.syncWatchlistBadge();
      UI.toast(res.added ? 'Saved to your Watchlist.' : 'Removed from your Watchlist.');
    });

    const specsTable = document.getElementById('movie-specs-table');
    specsTable.innerHTML = `
      <tr><th scope="row">Director</th><td>${UI.escapeHTML(movie.director)}</td></tr>
      <tr><th scope="row">Principal Cast</th><td>${UI.escapeHTML(movie.cast)}</td></tr>
      <tr><th scope="row">Cinematography</th><td>${UI.escapeHTML(movie.cinematography)}</td></tr>
      <tr><th scope="row">Original Score</th><td>${UI.escapeHTML(movie.scoreComposer)}</td></tr>
      <tr><th scope="row">Country</th><td>${UI.escapeHTML(movie.country)}</td></tr>
      <tr><th scope="row">Language &amp; Runtime</th><td>${UI.escapeHTML(movie.language)} &middot; ${movie.runtime} minutes</td></tr>
    `;

    const writeLink = document.getElementById('movie-write-review-link');
    if (writeLink) writeLink.href = `write-review.html?movie=${encodeURIComponent(movie.slug)}`;

    const reviews = await Store.getReviews({ movieSlug: movie.slug });
    const reviewsList = document.getElementById('movie-reviews-list');
    reviewsList.innerHTML = reviews.length
      ? reviews.map((r) => UI.reviewCardHTML(r, map)).join('')
      : `<div class="empty-state"><p>No reviews yet for this film. Be the first to share your impression!</p></div>`;

    // Interactive 1–10 Quick Rating Widget
    const scaleEl = document.getElementById('movie-quick-rating');
    const feedbackEl = document.getElementById('movie-rating-feedback');
    let selectedScore = Store.getQuickRating(movie.slug);

    const renderScale = () => {
      scaleEl.innerHTML = Array.from({ length: 10 }, (_, i) => i + 1)
        .map(
          (n) =>
            `<button type="button" class="rating-num-btn${selectedScore === n ? ' selected' : ''}" data-score="${n}">${n}</button>`
        )
        .join('');
      feedbackEl.textContent = selectedScore
        ? `Your Score: ${selectedScore}/10 — ${UI.RATING_LABELS[selectedScore]}`
        : 'Select a number from 1 to 10.';
    };

    scaleEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-score]');
      if (!btn) return;
      selectedScore = Number(btn.getAttribute('data-score'));
      await Store.setQuickRating(movie.slug, selectedScore);
      renderScale();
      UI.toast(`Rated "${movie.title}" ${selectedScore}/10!`);
    });
    renderScale();

    // Distribution bars
    const distEl = document.getElementById('movie-rating-distribution');
    const buckets = [10, 9, 8, 7, 6];
    const total = Math.max(reviews.length, 1);
    distEl.innerHTML = buckets
      .map((score) => {
        const count = reviews.filter((r) => Math.round(r.rating) === score).length;
        const pct = Math.round((count / total) * 100);
        return `
          <div class="rating-bar-row">
            <strong>${score}/10</strong>
            <div class="rating-bar-track"><div class="rating-bar-fill" style="width:${pct}%"></div></div>
            <span>${count}</span>
          </div>
        `;
      })
      .join('');
  }

  /* 4. REVIEWS PAGE ------------------------------------------------------- */
  async function initReviewsPage() {
    const movies = await Store.getMovies();
    const map = movieTitleMap(movies);
    const searchEl = document.getElementById('reviews-search');
    const ratingEl = document.getElementById('reviews-min-rating');
    const sortEl = document.getElementById('reviews-sort');
    const listEl = document.getElementById('all-reviews-list');
    const topReviewersEl = document.getElementById('top-reviewers-list');

    async function render() {
      const reviews = await Store.getReviews({
        q: searchEl.value,
        minRating: ratingEl.value,
        sort: sortEl.value
      });
      listEl.innerHTML = reviews.length
        ? reviews.map((r) => UI.reviewCardHTML(r, map)).join('')
        : `<div class="empty-state"><h3>No matching reviews</h3><p style="color:var(--muted);">Try a different keyword or score filter.</p></div>`;
    }

    const allReviews = await Store.getReviews();
    const byAuthor = {};
    allReviews.forEach((r) => {
      byAuthor[r.author] = (byAuthor[r.author] || 0) + Number(r.helpful);
    });
    const top = Object.entries(byAuthor)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    topReviewersEl.innerHTML = top
      .map(
        ([name, votes]) => `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem;">
          <div class="reviewer-chip">
            <span class="avatar-circle">${UI.initials(name)}</span>
            <strong style="font-size:0.9rem;">${UI.escapeHTML(name)}</strong>
          </div>
          <span class="badge">${votes} helpful</span>
        </div>
      `
      )
      .join('');

    [searchEl, ratingEl, sortEl].forEach((el) => {
      el.addEventListener('input', render);
      el.addEventListener('change', render);
    });
    await render();
  }

  /* 5. WRITE REVIEW PAGE -------------------------------------------------- */
  async function initWriteReview() {
    const movies = await Store.getMovies();
    const map = movieTitleMap(movies);
    const form = document.getElementById('write-review-form');
    const movieSel = document.getElementById('review-movie-select');
    const authorInput = document.getElementById('review-author-input');
    const titleInput = document.getElementById('review-title-input');
    const bodyInput = document.getElementById('review-body-input');
    const charCount = document.getElementById('review-char-count');
    const spoilerToggle = document.getElementById('review-spoiler-toggle');
    const scaleContainer = document.getElementById('write-rating-scale');
    const ratingStatus = document.getElementById('write-rating-status');
    const previewContainer = document.getElementById('review-live-preview');
    const resetBtn = document.getElementById('review-reset-btn');

    movieSel.innerHTML = `<option value="">-- Choose a Film --</option>` + movies
      .map((m) => `<option value="${UI.escapeHTML(m.slug)}">${UI.escapeHTML(m.title)} (${m.year})</option>`)
      .join('');

    const params = new URLSearchParams(window.location.search);
    if (params.get('movie')) movieSel.value = params.get('movie');

    const currentUser = Store.getCurrentUser();
    if (currentUser) authorInput.value = currentUser.name;

    let selectedRating = 0;

    function renderRatingButtons() {
      scaleContainer.innerHTML = Array.from({ length: 10 }, (_, i) => i + 1)
        .map(
          (n) =>
            `<button type="button" role="radio" aria-checked="${selectedRating === n}" class="rating-num-btn${selectedRating === n ? ' selected' : ''}" data-val="${n}">${n}</button>`
        )
        .join('');
      ratingStatus.textContent = selectedRating
        ? `Selected: ${selectedRating}/10 — ${UI.RATING_LABELS[selectedRating]}`
        : 'No rating selected yet';
    }

    function updatePreview() {
      const len = bodyInput.value.length;
      charCount.textContent = `${len} / 1200`;
      charCount.style.color = len > 0 && len < 30 ? 'var(--accent-hover)' : 'var(--muted)';

      const fakeReview = {
        id: 0,
        movieSlug: movieSel.value || movies[0].slug,
        author: authorInput.value.trim() || 'Your Name',
        rating: selectedRating || '?',
        title: titleInput.value.trim() || 'Your Review Headline Appears Here',
        body: bodyInput.value.trim() || 'Start writing your film impression to preview how your review card will look in the CINEVERSE feed.',
        isSpoiler: spoilerToggle.checked,
        helpful: 0,
        date: new Date().toISOString().slice(0, 10)
      };
      previewContainer.innerHTML = UI.reviewCardHTML(fakeReview, map);
    }

    scaleContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-val]');
      if (!btn) return;
      selectedRating = Number(btn.getAttribute('data-val'));
      document.getElementById('err-rating').textContent = '';
      renderRatingButtons();
      updatePreview();
    });

    [movieSel, authorInput, titleInput, bodyInput, spoilerToggle].forEach((el) => {
      el.addEventListener('input', updatePreview);
      el.addEventListener('change', updatePreview);
    });

    resetBtn.addEventListener('click', () => {
      selectedRating = 0;
      setTimeout(() => {
        renderRatingButtons();
        updatePreview();
      }, 0);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let valid = true;

      const setErr = (id, msg) => {
        document.getElementById(id).textContent = msg;
        if (msg) valid = false;
      };

      setErr('err-movie', movieSel.value ? '' : 'Please select a film.');
      setErr('err-author', authorInput.value.trim().length >= 2 ? '' : 'Enter your name (at least 2 characters).');
      setErr('err-rating', selectedRating >= 1 && selectedRating <= 10 ? '' : 'Please pick a score from 1 to 10.');
      setErr('err-title', titleInput.value.trim().length >= 4 ? '' : 'Headline must be at least 4 characters.');
      setErr('err-body', bodyInput.value.trim().length >= 30 ? '' : 'Review must be at least 30 characters.');

      if (!valid) {
        UI.toast('Please fix the highlighted review fields.', true);
        return;
      }

      await Store.addReview({
        movieSlug: movieSel.value,
        author: authorInput.value.trim(),
        rating: selectedRating,
        title: titleInput.value.trim(),
        body: bodyInput.value.trim(),
        isSpoiler: spoilerToggle.checked
      });

      UI.toast('Review published! Redirecting to film page...');
      setTimeout(() => {
        window.location.href = `movie.html?slug=${encodeURIComponent(movieSel.value)}`;
      }, 800);
    });

    renderRatingButtons();
    updatePreview();
  }

  /* 6. COLLECTIONS PAGE --------------------------------------------------- */
  async function initCollections() {
    const movies = await Store.getMovies();
    const pillsEl = document.getElementById('collections-filter-pills');
    const container = document.getElementById('collections-detail-container');
    const cols = window.CINEVERSE_DATA.collections;
    let selectedSlug = 'all';

    function render() {
      pillsEl.innerHTML = [
        `<button type="button" class="genre-pill genre-pill-light${selectedSlug === 'all' ? ' active' : ''}" data-col="all">All Collections</button>`,
        ...cols.map(
          (c) =>
            `<button type="button" class="genre-pill genre-pill-light${selectedSlug === c.slug ? ' active' : ''}" data-col="${c.slug}">${UI.escapeHTML(c.name)}</button>`
        )
      ].join('');

      const shown = selectedSlug === 'all' ? cols : cols.filter((c) => c.slug === selectedSlug);
      container.innerHTML = shown
        .map((c) => {
          const items = c.movieSlugs.map((s) => movies.find((m) => m.slug === s)).filter(Boolean);
          return `
            <section id="${UI.escapeHTML(c.slug)}" class="surface-card">
              <div class="section-head" style="margin-bottom:1.5rem;">
                <div>
                  <span class="eyebrow">${items.length} Curated Films</span>
                  <h2>${UI.escapeHTML(c.name)}</h2>
                  <p class="section-subtitle">${UI.escapeHTML(c.description)}</p>
                </div>
              </div>
              <div class="movie-grid">${items.map((m) => UI.movieCardHTML(m)).join('')}</div>
            </section>
          `;
        })
        .join('');
    }

    pillsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-col]');
      if (!btn) return;
      selectedSlug = btn.getAttribute('data-col');
      render();
    });

    render();
  }

  /* 7. WATCHLIST PAGE ----------------------------------------------------- */
  async function initWatchlist() {
    const movies = await Store.getMovies();
    const tabsEl = document.getElementById('watchlist-tabs');
    const container = document.getElementById('watchlist-items-container');
    let filterStatus = 'all';

    async function render() {
      const items = await Store.getWatchlist();
      const watchedCount = items.filter((i) => i.status === 'watched').length;
      const toWatchItems = items.filter((i) => i.status !== 'watched');

      document.getElementById('wl-count-all').textContent = String(items.length);
      document.getElementById('wl-count-towatch').textContent = String(toWatchItems.length);
      document.getElementById('wl-count-watched').textContent = String(watchedCount);
      document.getElementById('wl-stat-total').textContent = String(items.length);
      document.getElementById('wl-stat-watched').textContent = String(watchedCount);

      const remainingMinutes = toWatchItems.reduce((sum, item) => {
        const m = movies.find((mv) => mv.slug === item.movieSlug);
        return sum + (m ? m.runtime : 0);
      }, 0);
      document.getElementById('wl-stat-runtime').textContent = `${remainingMinutes} min`;

      const filtered = filterStatus === 'all'
        ? items
        : items.filter((i) => (filterStatus === 'watched' ? i.status === 'watched' : i.status !== 'watched'));

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <h3>Your watchlist view is empty</h3>
            <p style="color:var(--muted);">Browse Discover Movies and click "+" on any poster to queue films here.</p>
            <a class="btn btn-primary btn-sm" href="discover.html">Discover Movies</a>
          </div>
        `;
        return;
      }

      container.innerHTML = filtered
        .map((item) => {
          const m = movies.find((mv) => mv.slug === item.movieSlug);
          if (!m) return '';
          const isWatched = item.status === 'watched';
          return `
            <article class="surface-card" style="display:flex; gap:1.25rem; align-items:center; flex-wrap:wrap;">
              <a href="movie.html?slug=${encodeURIComponent(m.slug)}" style="width:84px; flex-shrink:0;">
                <img src="${m.poster}" alt="${UI.escapeHTML(m.title)} poster" style="border-radius:10px; aspect-ratio:3/4; object-fit:cover;">
              </a>
              <div style="flex:1; min-width:210px;">
                <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.4rem;">
                  <span class="badge ${isWatched ? 'badge-lime' : 'badge-accent'}">${isWatched ? 'Watched' : 'To Watch'}</span>
                  <span class="badge">${UI.escapeHTML(m.genre)} &middot; ${m.year}</span>
                </div>
                <h3 style="margin-bottom:0.25rem;"><a href="movie.html?slug=${encodeURIComponent(m.slug)}">${UI.escapeHTML(m.title)}</a></h3>
                <p style="color:var(--muted); font-size:0.88rem; margin:0;">${UI.escapeHTML(m.director)} &middot; ${m.runtime} min &middot; Community &#9733; ${m.rating}</p>
              </div>
              <div style="display:flex; gap:0.55rem; flex-wrap:wrap;">
                <button type="button" class="btn btn-sm ${isWatched ? 'btn-outline' : 'btn-lime'}" data-wl-status="${UI.escapeHTML(m.slug)}" data-next="${isWatched ? 'to_watch' : 'watched'}">
                  ${isWatched ? 'Mark Unwatched' : 'Mark Watched'}
                </button>
                <a class="btn btn-primary btn-sm" href="write-review.html?movie=${encodeURIComponent(m.slug)}">Review</a>
                <button type="button" class="btn btn-outline btn-sm" data-wl-remove="${UI.escapeHTML(m.slug)}">Remove</button>
              </div>
            </article>
          `;
        })
        .join('');
    }

    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-status]');
      if (!btn) return;
      filterStatus = btn.getAttribute('data-status');
      tabsEl.querySelectorAll('.genre-pill').forEach((el) => el.classList.toggle('active', el === btn));
      render();
    });

    container.addEventListener('click', async (e) => {
      const statusBtn = e.target.closest('[data-wl-status]');
      if (statusBtn) {
        await Store.setWatchlistStatus(statusBtn.getAttribute('data-wl-status'), statusBtn.getAttribute('data-next'));
        UI.toast('Updated watchlist status.');
        render();
        return;
      }
      const removeBtn = e.target.closest('[data-wl-remove]');
      if (removeBtn) {
        await Store.toggleWatchlist(removeBtn.getAttribute('data-wl-remove'));
        UI.syncWatchlistBadge();
        UI.toast('Removed from watchlist.');
        render();
      }
    });

    await render();
  }

  /* 8. LOGIN PAGE --------------------------------------------------------- */
  function initLogin() {
    const form = document.getElementById('login-form');
    const idEl = document.getElementById('login-identifier');
    const passEl = document.getElementById('login-password');
    const togglePass = document.getElementById('toggle-login-pass');
    const fillDemo = document.getElementById('fill-demo-login');

    togglePass.addEventListener('click', () => {
      const show = passEl.type === 'password';
      passEl.type = show ? 'text' : 'password';
      togglePass.textContent = show ? 'Hide' : 'Show';
    });

    fillDemo.addEventListener('click', () => {
      idEl.value = 'demo@cineverse.local';
      passEl.value = 'demo1234';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      document.getElementById('err-login-id').textContent = '';
      document.getElementById('err-login-pass').textContent = '';

      if (!idEl.value.trim()) {
        document.getElementById('err-login-id').textContent = 'Enter your email or username.';
        return;
      }
      if (!passEl.value) {
        document.getElementById('err-login-pass').textContent = 'Enter your password.';
        return;
      }

      try {
        await Store.login(idEl.value, passEl.value);
        UI.toast('Signed in! Redirecting to your profile...');
        setTimeout(() => {
          window.location.href = 'profile.html';
        }, 650);
      } catch (err) {
        document.getElementById('err-login-pass').textContent = err.message;
        UI.toast(err.message, true);
      }
    });
  }

  /* 9. REGISTER PAGE ------------------------------------------------------ */
  function initRegister() {
    const form = document.getElementById('register-form');
    const genreEl = document.getElementById('reg-genre');
    const passEl = document.getElementById('reg-password');
    const strengthEl = document.getElementById('reg-pass-strength');

    window.CINEVERSE_DATA.genres.forEach((g) => {
      genreEl.insertAdjacentHTML('beforeend', `<option value="${UI.escapeHTML(g)}">${UI.escapeHTML(g)}</option>`);
    });

    passEl.addEventListener('input', () => {
      const val = passEl.value;
      let label = 'Weak';
      if (val.length >= 10 && /[A-Z]/.test(val) && /\d/.test(val)) label = 'Strong';
      else if (val.length >= 6) label = 'Moderate';
      strengthEl.textContent = `Strength: ${val ? label : '—'}`;
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const username = document.getElementById('reg-username').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = passEl.value;
      const confirm = document.getElementById('reg-confirm').value;

      let ok = true;
      const err = (id, msg) => {
        document.getElementById(id).textContent = msg;
        if (msg) ok = false;
      };

      err('err-reg-name', name.length >= 2 ? '' : 'Enter your full name.');
      err('err-reg-username', /^[a-zA-Z0-9_]{3,20}$/.test(username) ? '' : 'Use 3–20 letters, numbers, or underscores.');
      err('err-reg-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Enter a valid email address.');
      err('err-reg-pass', password.length >= 6 ? '' : 'Password must be at least 6 characters.');
      err('err-reg-confirm', password === confirm ? '' : 'Passwords do not match.');

      if (!ok) return;

      try {
        await Store.register({
          name,
          username,
          email,
          favoriteGenre: genreEl.value,
          password
        });
        UI.toast('Account created! Redirecting to profile...');
        setTimeout(() => {
          window.location.href = 'profile.html';
        }, 700);
      } catch (errMsg) {
        document.getElementById('err-reg-email').textContent = errMsg.message;
        UI.toast(errMsg.message, true);
      }
    });
  }

  /* 10. PROFILE PAGE ------------------------------------------------------ */
  async function initProfile() {
    const user = Store.getCurrentUser();
    const bannerEl = document.getElementById('profile-banner-inner');
    const contentEl = document.getElementById('profile-content');

    if (!user) {
      bannerEl.innerHTML = `
        <span class="eyebrow">Member Space</span>
        <h1>Sign In Required</h1>
        <p>Log in or create an account to view your personal film log, stats, and preferences.</p>
      `;
      contentEl.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3>You are browsing as a guest</h3>
          <p style="color:var(--muted);">Sign in with your account or test the demo profile in one click.</p>
          <div style="display:flex; gap:0.8rem; justify-content:center; flex-wrap:wrap;">
            <a class="btn btn-primary" href="login.html">Go to Login</a>
            <a class="btn btn-accent" href="register.html">Create Account</a>
          </div>
        </div>
      `;
      return;
    }

    const movies = await Store.getMovies();
    const map = movieTitleMap(movies);
    const reviews = await Store.getReviews();
    const myReviews = reviews.filter(
      (r) => r.username === user.username || r.author.toLowerCase() === user.name.toLowerCase()
    );
    const wl = await Store.getWatchlist();

    bannerEl.innerHTML = `
      <div style="display:flex; align-items:center; gap:1.5rem; flex-wrap:wrap;">
        <span class="avatar-circle" style="width:72px; height:72px; font-size:1.5rem; background:var(--secondary-accent); color:var(--text);">
          ${UI.initials(user.name)}
        </span>
        <div>
          <span class="eyebrow">Member Profile &middot; @${UI.escapeHTML(user.username)}</span>
          <h1>${UI.escapeHTML(user.name)}</h1>
          <p>${UI.escapeHTML(user.bio || 'Cinema enthusiast on CINEVERSE.')} &middot; Favorite Genre: <strong>${UI.escapeHTML(user.favoriteGenre || 'Drama')}</strong></p>
        </div>
      </div>
      <div style="display:flex; gap:1.5rem; flex-wrap:wrap; margin-top:1.5rem;">
        <span class="badge badge-lime">${myReviews.length} Reviews Written</span>
        <span class="badge badge-accent">${wl.length} Watchlist Items</span>
        <span class="badge">${wl.filter((w) => w.status === 'watched').length} Films Watched</span>
      </div>
    `;

    const tableBody = document.getElementById('profile-reviews-table');
    tableBody.innerHTML = myReviews.length
      ? myReviews
          .map(
            (r) => `
            <tr>
              <td><a href="movie.html?slug=${encodeURIComponent(r.movieSlug)}"><strong>${UI.escapeHTML(map[r.movieSlug] || r.movieSlug)}</strong></a></td>
              <td>${UI.escapeHTML(r.title)}</td>
              <td><span class="rating-pill">${r.rating}/10</span></td>
              <td>${r.helpful}</td>
              <td>${UI.escapeHTML(r.date)}</td>
            </tr>
          `
          )
          .join('')
      : `<tr><td colspan="5" style="text-align:center; color:var(--muted);">No reviews written yet. <a href="write-review.html" style="text-decoration:underline;">Write your first review!</a></td></tr>`;

    const profName = document.getElementById('prof-name');
    const profGenre = document.getElementById('prof-genre');
    const profBio = document.getElementById('prof-bio');
    const editForm = document.getElementById('profile-edit-form');
    const logoutBtn = document.getElementById('logout-btn');

    window.CINEVERSE_DATA.genres.forEach((g) => {
      profGenre.insertAdjacentHTML('beforeend', `<option value="${UI.escapeHTML(g)}">${UI.escapeHTML(g)}</option>`);
    });
    profName.value = user.name;
    profGenre.value = user.favoriteGenre || 'Drama';
    profBio.value = user.bio || '';

    editForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await Store.updateProfile({
        name: profName.value.trim(),
        favoriteGenre: profGenre.value,
        bio: profBio.value.trim()
      });
      UI.toast('Profile updated!');
      setTimeout(() => window.location.reload(), 500);
    });

    logoutBtn.addEventListener('click', async () => {
      await Store.logout();
      UI.toast('Signed out.');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 500);
    });
  }

  /* 11. CONTACT PAGE ------------------------------------------------------ */
  function initContact() {
    const form = document.getElementById('contact-form');
    const msgEl = document.getElementById('contact-message');
    const countEl = document.getElementById('contact-char-count');
    const confEl = document.getElementById('contact-confirmation');

    msgEl.addEventListener('input', () => {
      countEl.textContent = `${msgEl.value.length} / 800`;
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const topic = document.getElementById('contact-topic').value;
      const message = msgEl.value.trim();

      let ok = true;
      const err = (id, text) => {
        document.getElementById(id).textContent = text;
        if (text) ok = false;
      };
      err('err-contact-name', name.length >= 2 ? '' : 'Please enter your name.');
      err('err-contact-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Please enter a valid email.');
      err('err-contact-message', message.length >= 15 ? '' : 'Please write at least 15 characters.');
      if (!ok) return;

      const res = await Store.sendContact({ name, email, topic, message });
      confEl.hidden = false;
      confEl.textContent = res.message || 'Thank you! Your message has been sent.';
      form.reset();
      countEl.textContent = '0 / 800';
      UI.toast('Message sent successfully.');
    });
  }

  /* BOOTSTRAP ------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', async () => {
    await Store.init();
    const page = document.body.getAttribute('data-page') || 'home';
    UI.renderHeader(page);
    UI.renderFooter();
    UI.bindGlobalCardInteractions(document);

    if (page === 'home') await initHome();
    else if (page === 'discover') await initDiscover();
    else if (page === 'movie') await initMovieDetails();
    else if (page === 'reviews') await initReviewsPage();
    else if (page === 'write-review') await initWriteReview();
    else if (page === 'collections') await initCollections();
    else if (page === 'watchlist') await initWatchlist();
    else if (page === 'login') initLogin();
    else if (page === 'register') initRegister();
    else if (page === 'profile') await initProfile();
    else if (page === 'contact') initContact();
  });
})();
