-- ============================================================================
-- CINEVERSE – MySQL 8 Relational Database Schema
-- Project: CINEVERSE – Interactive Movie Review and Discovery Platform
-- ============================================================================

CREATE DATABASE IF NOT EXISTS cineverse_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cineverse_db;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL DEFAULT '',
  favorite_genre VARCHAR(50) NOT NULL DEFAULT 'Drama',
  bio VARCHAR(280) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Movies
CREATE TABLE IF NOT EXISTS movies (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(180) NOT NULL,
  release_year SMALLINT UNSIGNED NOT NULL,
  genre VARCHAR(50) NOT NULL,
  language VARCHAR(50) NOT NULL,
  runtime_minutes SMALLINT UNSIGNED NOT NULL,
  director VARCHAR(120) NOT NULL,
  cast_list VARCHAR(255) NOT NULL,
  country VARCHAR(120) NOT NULL,
  cinematography VARCHAR(120) NOT NULL,
  score_composer VARCHAR(120) NOT NULL,
  base_rating DECIMAL(3,1) NOT NULL DEFAULT 8.0,
  is_trending TINYINT(1) NOT NULL DEFAULT 0,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  poster_path VARCHAR(255) NOT NULL,
  synopsis TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_movies_genre (genre),
  INDEX idx_movies_year (release_year),
  INDEX idx_movies_language (language)
) ENGINE=InnoDB;

-- 3. Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  movie_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  author_name VARCHAR(100) NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  title VARCHAR(140) NOT NULL,
  body TEXT NOT NULL,
  is_spoiler TINYINT(1) NOT NULL DEFAULT 0,
  helpful_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATE NOT NULL,
  CONSTRAINT fk_reviews_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 10),
  INDEX idx_reviews_movie (movie_id),
  INDEX idx_reviews_created (created_at)
) ENGINE=InnoDB;

-- 4. Review Helpful Votes
CREATE TABLE IF NOT EXISTS review_helpful_votes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  review_id INT UNSIGNED NOT NULL,
  voter_token VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_votes_review FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
  UNIQUE KEY uq_review_voter (review_id, voter_token)
) ENGINE=InnoDB;

-- 5. Watchlist & Quick Ratings
CREATE TABLE IF NOT EXISTS watchlist (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  movie_id INT UNSIGNED NOT NULL,
  status ENUM('to_watch', 'watched') NOT NULL DEFAULT 'to_watch',
  user_rating TINYINT UNSIGNED NULL,
  added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_wl_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_wl_movie FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  UNIQUE KEY uq_user_movie (user_id, movie_id)
) ENGINE=InnoDB;

-- 6. Collections
CREATE TABLE IF NOT EXISTS collections (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  subtitle VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  accent_color VARCHAR(16) NOT NULL DEFAULT '#FF6B6B'
) ENGINE=InnoDB;

-- 7. Collection <-> Movies Junction
CREATE TABLE IF NOT EXISTS collection_movies (
  collection_id INT UNSIGNED NOT NULL,
  movie_id INT UNSIGNED NOT NULL,
  sort_order TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (collection_id, movie_id),
  CONSTRAINT fk_cm_col FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  CONSTRAINT fk_cm_mov FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Contact Messages
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(160) NOT NULL,
  topic VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
