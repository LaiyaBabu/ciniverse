/* ==========================================================================
   CINEVERSE – Unified Data & Persistence Store (PHP/MySQL + Local Fallback)
   ========================================================================== */

(function () {
  const STORAGE_KEYS = {
    USER: 'cineverse_current_user',
    USERS: 'cineverse_users',
    REVIEWS: 'cineverse_reviews',
    WATCHLIST: 'cineverse_watchlist',
    HELPFUL: 'cineverse_helpful_votes',
    RATINGS: 'cineverse_quick_ratings',
    MESSAGES: 'cineverse_contact_messages'
  };

  let phpAvailable = null;

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota errors in restricted modes
    }
  }

  function ensureSeeds() {
    if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
      saveJSON(STORAGE_KEYS.REVIEWS, window.CINEVERSE_DATA.reviews);
    }
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      saveJSON(STORAGE_KEYS.USERS, [
        {
          id: 1,
          name: 'Aarav Mehta',
          username: 'aarav_m',
          email: 'demo@cineverse.local',
          password: btoa('demo1234'),
          favoriteGenre: 'Science Fiction',
          bio: 'Exploring world cinema, sound design, and slow-burn thrillers.',
          createdAt: '2026-01-15'
        }
      ]);
    }
    if (!localStorage.getItem(STORAGE_KEYS.WATCHLIST)) {
      saveJSON(STORAGE_KEYS.WATCHLIST, [
        { movieSlug: 'the-glass-meridian', status: 'watched', userRating: 10, addedAt: '2026-11-18' },
        { movieSlug: 'monsoon-letters', status: 'to_watch', userRating: null, addedAt: '2026-11-20' }
      ]);
    }
  }

  async function detectBackend() {
    if (phpAvailable !== null) return phpAvailable;
    if (window.location.protocol === 'file:') {
      phpAvailable = false;
      return false;
    }
    try {
      const res = await fetch('api/health.php', { credentials: 'same-origin' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        phpAvailable = Boolean(data && data.ok && data.db);
        return phpAvailable;
      }
    } catch {
      // Static mode fallback
    }
    phpAvailable = false;
    return false;
  }

  async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Request failed');
    }
    return data;
  }

  ensureSeeds();

  window.CineverseStore = {
    async init() {
      await detectBackend();
      if (phpAvailable) {
        try {
          const authData = await apiFetch('api/auth.php');
          if (authData.user) {
            saveJSON(STORAGE_KEYS.USER, authData.user);
          }
        } catch {
          // Non-fatal
        }
      }
      return phpAvailable;
    },

    isBackendLive() {
      return Boolean(phpAvailable);
    },

    getCurrentUser() {
      return loadJSON(STORAGE_KEYS.USER, null);
    },

    async getMovies(params = {}) {
      if (phpAvailable) {
        try {
          const qs = new URLSearchParams();
          Object.entries(params).forEach(([k, v]) => {
            if (v !== undefined && v !== null && v !== '') qs.set(k, v);
          });
          const data = await apiFetch(`api/movies.php?${qs.toString()}`);
          if (Array.isArray(data.movies)) return data.movies;
        } catch {
          // Fallback to local calculation
        }
      }

      const reviews = this.getReviewsSync();
      const quickRatings = loadJSON(STORAGE_KEYS.RATINGS, {});
      let list = window.CINEVERSE_DATA.movies.map((m) => {
        const movieReviews = reviews.filter((r) => r.movieSlug === m.slug);
        const userScore = quickRatings[m.slug];
        let avg = m.rating;
        if (movieReviews.length > 0) {
          const sum = movieReviews.reduce((acc, r) => acc + Number(r.rating), 0);
          const extra = userScore ? Number(userScore) : 0;
          const count = movieReviews.length + (userScore ? 1 : 0);
          avg = Number(((sum + extra) / count).toFixed(1));
        }
        return {
          ...m,
          rating: avg,
          reviewCount: Math.max(m.reviewCount, movieReviews.length)
        };
      });

      if (params.q) {
        const q = params.q.trim().toLowerCase();
        list = list.filter(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            m.director.toLowerCase().includes(q) ||
            m.genre.toLowerCase().includes(q) ||
            m.language.toLowerCase().includes(q)
        );
      }
      if (params.genre) {
        list = list.filter((m) => m.genre.toLowerCase() === params.genre.toLowerCase());
      }
      if (params.language) {
        list = list.filter((m) => m.language.toLowerCase() === params.language.toLowerCase());
      }
      if (params.year) {
        if (params.year === 'classic') {
          list = list.filter((m) => m.year <= 2021);
        } else {
          list = list.filter((m) => String(m.year) === String(params.year));
        }
      }
      if (params.minRating) {
        list = list.filter((m) => m.rating >= Number(params.minRating));
      }

      const sort = params.sort || 'highest';
      if (sort === 'highest') list.sort((a, b) => b.rating - a.rating);
      else if (sort === 'newest') list.sort((a, b) => b.year - a.year || b.rating - a.rating);
      else if (sort === 'alpha') list.sort((a, b) => a.title.localeCompare(b.title));
      else if (sort === 'most_reviewed') list.sort((a, b) => b.reviewCount - a.reviewCount || b.rating - a.rating);

      return list;
    },

    async getMovieBySlug(slug) {
      const movies = await this.getMovies();
      return movies.find((m) => m.slug === slug) || movies[0];
    },

    getReviewsSync() {
      return loadJSON(STORAGE_KEYS.REVIEWS, window.CINEVERSE_DATA.reviews);
    },

    async getReviews(params = {}) {
      if (phpAvailable) {
        try {
          const qs = new URLSearchParams(params);
          const data = await apiFetch(`api/reviews.php?${qs.toString()}`);
          if (Array.isArray(data.reviews)) return data.reviews;
        } catch {
          // fallback
        }
      }
      let list = [...this.getReviewsSync()];
      if (params.movieSlug) {
        list = list.filter((r) => r.movieSlug === params.movieSlug);
      }
      if (params.q) {
        const q = params.q.trim().toLowerCase();
        const movies = window.CINEVERSE_DATA.movies;
        list = list.filter((r) => {
          const m = movies.find((item) => item.slug === r.movieSlug);
          const movieTitle = m ? m.title.toLowerCase() : '';
          return (
            r.title.toLowerCase().includes(q) ||
            r.body.toLowerCase().includes(q) ||
            r.author.toLowerCase().includes(q) ||
            movieTitle.includes(q)
          );
        });
      }
      if (params.minRating && Number(params.minRating) > 0) {
        list = list.filter((r) => Number(r.rating) >= Number(params.minRating));
      }
      const sort = params.sort || 'newest';
      if (sort === 'helpful') list.sort((a, b) => b.helpful - a.helpful);
      else if (sort === 'highest') list.sort((a, b) => b.rating - a.rating);
      else list.sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.id - a.id);
      return list;
    },

    async addReview(payload) {
      if (phpAvailable) {
        try {
          const data = await apiFetch('api/reviews.php', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          if (data.review) return data.review;
        } catch {
          // fallback
        }
      }
      const reviews = this.getReviewsSync();
      const user = this.getCurrentUser();
      const newReview = {
        id: Date.now(),
        movieSlug: payload.movieSlug,
        author: payload.author.trim(),
        username: user ? user.username : payload.author.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
        rating: Number(payload.rating),
        title: payload.title.trim(),
        body: payload.body.trim(),
        isSpoiler: Boolean(payload.isSpoiler),
        helpful: 0,
        date: new Date().toISOString().slice(0, 10)
      };
      reviews.unshift(newReview);
      saveJSON(STORAGE_KEYS.REVIEWS, reviews);
      return newReview;
    },

    async toggleHelpful(reviewId) {
      const voted = loadJSON(STORAGE_KEYS.HELPFUL, []);
      if (voted.includes(reviewId)) {
        return { alreadyVoted: true };
      }
      if (phpAvailable) {
        try {
          await apiFetch('api/reviews.php?action=helpful', {
            method: 'POST',
            body: JSON.stringify({ reviewId })
          });
        } catch {
          // ignore
        }
      }
      const reviews = this.getReviewsSync();
      const idx = reviews.findIndex((r) => Number(r.id) === Number(reviewId));
      if (idx !== -1) {
        reviews[idx].helpful = Number(reviews[idx].helpful) + 1;
        saveJSON(STORAGE_KEYS.REVIEWS, reviews);
      }
      voted.push(reviewId);
      saveJSON(STORAGE_KEYS.HELPFUL, voted);
      return { alreadyVoted: false, helpful: idx !== -1 ? reviews[idx].helpful : 1 };
    },

    hasVotedHelpful(reviewId) {
      return loadJSON(STORAGE_KEYS.HELPFUL, []).includes(reviewId);
    },

    getQuickRating(movieSlug) {
      const map = loadJSON(STORAGE_KEYS.RATINGS, {});
      return map[movieSlug] || null;
    },

    async setQuickRating(movieSlug, rating) {
      const map = loadJSON(STORAGE_KEYS.RATINGS, {});
      map[movieSlug] = Number(rating);
      saveJSON(STORAGE_KEYS.RATINGS, map);

      const wl = this.getWatchlistSync();
      const item = wl.find((w) => w.movieSlug === movieSlug);
      if (item) {
        item.userRating = Number(rating);
        saveJSON(STORAGE_KEYS.WATCHLIST, wl);
      }

      if (phpAvailable) {
        try {
          await apiFetch('api/watchlist.php', {
            method: 'POST',
            body: JSON.stringify({ movieSlug, action: 'rate', rating: Number(rating) })
          });
        } catch {
          // ignore if unauthenticated in PHP mode
        }
      }
      return Number(rating);
    },

    getWatchlistSync() {
      return loadJSON(STORAGE_KEYS.WATCHLIST, []);
    },

    async getWatchlist() {
      if (phpAvailable && this.getCurrentUser()) {
        try {
          const data = await apiFetch('api/watchlist.php');
          if (Array.isArray(data.items)) {
            saveJSON(STORAGE_KEYS.WATCHLIST, data.items);
            return data.items;
          }
        } catch {
          // fallback
        }
      }
      return this.getWatchlistSync();
    },

    isInWatchlist(movieSlug) {
      return this.getWatchlistSync().some((item) => item.movieSlug === movieSlug);
    },

    async toggleWatchlist(movieSlug) {
      const list = this.getWatchlistSync();
      const existsIdx = list.findIndex((i) => i.movieSlug === movieSlug);
      let added = false;

      if (existsIdx >= 0) {
        list.splice(existsIdx, 1);
      } else {
        list.unshift({
          movieSlug,
          status: 'to_watch',
          userRating: this.getQuickRating(movieSlug),
          addedAt: new Date().toISOString().slice(0, 10)
        });
        added = true;
      }
      saveJSON(STORAGE_KEYS.WATCHLIST, list);

      if (phpAvailable && this.getCurrentUser()) {
        try {
          await apiFetch('api/watchlist.php', {
            method: added ? 'POST' : 'DELETE',
            body: JSON.stringify({ movieSlug })
          });
        } catch {
          // ignore
        }
      }
      return { added, count: list.length };
    },

    async setWatchlistStatus(movieSlug, status) {
      const list = this.getWatchlistSync();
      const item = list.find((i) => i.movieSlug === movieSlug);
      if (item) {
        item.status = status;
        saveJSON(STORAGE_KEYS.WATCHLIST, list);
      }
      if (phpAvailable && this.getCurrentUser()) {
        try {
          await apiFetch('api/watchlist.php', {
            method: 'POST',
            body: JSON.stringify({ movieSlug, action: 'status', status })
          });
        } catch {
          // ignore
        }
      }
      return list;
    },

    async login(identifier, password) {
      if (phpAvailable) {
        try {
          const data = await apiFetch('api/auth.php?action=login', {
            method: 'POST',
            body: JSON.stringify({ identifier, password })
          });
          if (data.user) {
            saveJSON(STORAGE_KEYS.USER, data.user);
            return data.user;
          }
        } catch (err) {
          throw err;
        }
      }
      const users = loadJSON(STORAGE_KEYS.USERS, []);
      const cleanId = identifier.trim().toLowerCase();
      const found = users.find(
        (u) =>
          (u.email.toLowerCase() === cleanId || u.username.toLowerCase() === cleanId) &&
          u.password === btoa(password)
      );
      if (!found) {
        throw new Error('Invalid email/username or password.');
      }
      const safeUser = { ...found };
      delete safeUser.password;
      saveJSON(STORAGE_KEYS.USER, safeUser);
      return safeUser;
    },

    async register(payload) {
      if (phpAvailable) {
        try {
          const data = await apiFetch('api/auth.php?action=register', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          if (data.user) {
            saveJSON(STORAGE_KEYS.USER, data.user);
            return data.user;
          }
        } catch (err) {
          throw err;
        }
      }
      const users = loadJSON(STORAGE_KEYS.USERS, []);
      const emailLower = payload.email.trim().toLowerCase();
      const userLower = payload.username.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === emailLower || u.username.toLowerCase() === userLower)) {
        throw new Error('An account with that email or username already exists.');
      }
      const newUser = {
        id: Date.now(),
        name: payload.name.trim(),
        username: payload.username.trim(),
        email: emailLower,
        password: btoa(payload.password),
        favoriteGenre: payload.favoriteGenre || 'Drama',
        bio: 'New CINEVERSE member exploring unforgettable stories.',
        createdAt: new Date().toISOString().slice(0, 10)
      };
      users.push(newUser);
      saveJSON(STORAGE_KEYS.USERS, users);
      const safeUser = { ...newUser };
      delete safeUser.password;
      saveJSON(STORAGE_KEYS.USER, safeUser);
      return safeUser;
    },

    async logout() {
      if (phpAvailable) {
        try {
          await apiFetch('api/auth.php?action=logout', { method: 'POST' });
        } catch {
          // ignore
        }
      }
      localStorage.removeItem(STORAGE_KEYS.USER);
    },

    async updateProfile(updates) {
      const current = this.getCurrentUser();
      if (!current) throw new Error('Not signed in');
      const updated = { ...current, ...updates };
      if (phpAvailable) {
        try {
          const data = await apiFetch('api/profile.php', {
            method: 'POST',
            body: JSON.stringify(updates)
          });
          if (data.user) {
            saveJSON(STORAGE_KEYS.USER, data.user);
            return data.user;
          }
        } catch {
          // fallback
        }
      }
      const users = loadJSON(STORAGE_KEYS.USERS, []);
      const idx = users.findIndex((u) => u.email === current.email);
      if (idx !== -1) {
        users[idx] = { ...users[idx], ...updates };
        saveJSON(STORAGE_KEYS.USERS, users);
      }
      saveJSON(STORAGE_KEYS.USER, updated);
      return updated;
    },

    async sendContact(payload) {
      if (phpAvailable) {
        try {
          return await apiFetch('api/contact.php', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        } catch (err) {
          throw err;
        }
      }
      const messages = loadJSON(STORAGE_KEYS.MESSAGES, []);
      messages.unshift({ ...payload, id: Date.now(), createdAt: new Date().toISOString() });
      saveJSON(STORAGE_KEYS.MESSAGES, messages);
      return { ok: true, message: 'Message received! Our editorial desk will reply soon.' };
    }
  };
})();
