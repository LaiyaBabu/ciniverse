-- ============================================================================
-- CINEVERSE – Seed Data (16 Films, 6 Collections, Demo User, 12 Reviews)
-- ============================================================================

USE cineverse_db;

INSERT INTO users (id, name, username, email, password_hash, favorite_genre, bio) VALUES
(1, 'Aarav Mehta', 'aarav_m', 'demo@cineverse.local', '', 'Science Fiction', 'Exploring world cinema, sound design, and slow-burn thrillers.'),
(2, 'Diya Menon', 'diya_cinema', 'diya@cineverse.local', '', 'Drama', 'Lover of 35mm projection, Malayalam cinema, and quiet character portraits.'),
(3, 'Rohan Kapoor', 'rohan_k', 'rohan@cineverse.local', '', 'Thriller', 'Tracking neo-noir soundscapes and nonlinear mysteries.')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO movies (id, slug, title, release_year, genre, language, runtime_minutes, director, cast_list, country, cinematography, score_composer, base_rating, is_trending, is_featured, poster_path, synopsis) VALUES
(1, 'the-glass-meridian', 'The Glass Meridian', 2026, 'Science Fiction', 'English', 138, 'Elena Vance', 'Maya Lin, Oscar Vance, Rhea Kapoor', 'United Kingdom / Canada', 'Lukas Meyer', 'Hannah Solis', 9.2, 1, 1, 'assets/images/posters/the-glass-meridian.svg', 'An orbital cartographer discovers a refractive ring around Jupiter that echoes memories from Earth decades before they happened.'),
(2, 'monsoon-letters', 'Monsoon Letters', 2025, 'Romance', 'Malayalam', 129, 'Karthik Menon', 'Nithya Raj, Fahad Krishnan, Devika Nair', 'India', 'Sajith Menon', 'Govind Varma', 8.9, 1, 0, 'assets/images/posters/monsoon-letters.svg', 'Two coastal post-office archivists in Kochi exchange unsent letters hidden inside storm-damaged parcels over three monsoons.'),
(3, 'zero-orbit', 'Zero Orbit', 2026, 'Action', 'English', 142, 'Marcus Thorne', 'Daniel Kalu, Tessa Park, Omar Hassan', 'United States', 'Chloe Bennett', 'Ramin Voss', 8.6, 1, 0, 'assets/images/posters/zero-orbit.svg', 'When a commercial tether elevator stalls 90 kilometers above the Pacific, a rescue engineer has four hours before solar debris hits.'),
(4, 'velvet-static', 'Velvet Static', 2024, 'Thriller', 'Korean', 124, 'Park Ji-hoon', 'Kim Tae-rin, Kang Min-ho, Song Hye-jin', 'South Korea', 'Yoon Jae-sung', 'Mina Baek', 9.0, 1, 0, 'assets/images/posters/velvet-static.svg', 'A late-night vinyl mastering engineer hears a coded distress tone pressed into a forgotten 1998 pop single.'),
(5, 'paper-lanterns-of-kyoto', 'Paper Lanterns of Kyoto', 2023, 'Animation', 'Japanese', 108, 'Aoi Takahashi', 'Yuki Sato, Haruka Mori, Kenji Watanabe', 'Japan', 'Studio Kaze', 'Taro Hasegawa', 9.1, 0, 0, 'assets/images/posters/paper-lanterns-of-kyoto.svg', 'During the final autumn festival before their neighborhood bookshop closes, a girl and a paper-fox spirit mend broken memories.'),
(6, 'sunday-at-bandra-station', 'Sunday at Bandra Station', 2025, 'Drama', 'Hindi', 134, 'Meera Kulkarni', 'Vikram Sethi, Radhika Joshi, Kabir Roy', 'India', 'Ananya Deshmukh', 'Rohan Merchant', 8.8, 0, 0, 'assets/images/posters/sunday-at-bandra-station.svg', 'Five strangers stranded by an unscheduled track repair over a rainy Mumbai Sunday unravel unspoken ambitions on Platform 2.'),
(7, 'the-cartographers-daughter', 'The Cartographer''s Daughter', 2022, 'Mystery', 'French', 118, 'Claire Moreau', 'Camille Laurent, Henri Delacroix, Noor Haddad', 'France', 'Jean-Luc Mercier', 'Soline Vasseur', 8.5, 0, 0, 'assets/images/posters/the-cartographers-daughter.svg', 'Inheriting an estate in Brittany, a young restorer discovers twelve coastal maps that chart villages missing from official history.'),
(8, 'neon-raga', 'Neon Raga', 2026, 'Drama', 'Hindi', 131, 'Arjun Dev', 'Ishaan Verma, Tara Sen, Naseer Ali', 'India', 'Kiran Malhotra', 'Siddharth Iyer', 8.7, 0, 0, 'assets/images/posters/neon-raga.svg', 'A classically trained sitar prodigy fuses analog synth clubs in Bengaluru with her estranged grandfather''s acoustic lineage.'),
(9, 'silent-wavelength', 'Silent Wavelength', 2024, 'Documentary', 'English', 96, 'Nadia Brooks', 'Dr. Aris Thorne, Maritime Acoustic Team', 'United Kingdom / Iceland', 'Soren Halvorsen', 'Mira Lind', 8.4, 0, 0, 'assets/images/posters/silent-wavelength.svg', 'An intimate documentary following deep-sea acoustic researchers recording vanishing whale dialects across the North Atlantic.'),
(10, 'frostline-nine', 'Frostline 9', 2023, 'Horror', 'English', 112, 'Henrik Lindqvist', 'Freja Holm, Jonas Berg, Ella Novak', 'Sweden / Norway', 'Oskar Nyman', 'Einar Solberg', 8.1, 0, 0, 'assets/images/posters/frostline-nine.svg', 'A meteorological crew stationed at an Arctic radar dome realizes the static on their midnight instruments mimics human voices.'),
(11, 'tangerine-courtyard', 'Tangerine Courtyard', 2025, 'Comedy', 'Spanish', 105, 'Mateo Silva', 'Sofia Alvarez, Diego Cruz, Carmen Vega', 'Spain', 'Pablo Ortega', 'Lucia Sanz', 8.3, 0, 0, 'assets/images/posters/tangerine-courtyard.svg', 'When an eccentric Seville apartment building accidentally wins a Michelin neighborhood mention, the tenants stage a chaotic pop-up kitchen.'),
(12, 'after-the-matinee', 'After the Matinee', 2019, 'Drama', 'Malayalam', 126, 'Revathi Nair', 'Prakash Varma, Aparna Pillai, Mathew Thomas', 'India', 'Gokul Das', 'Ramesh Narayan', 9.3, 0, 0, 'assets/images/posters/after-the-matinee.svg', 'A single-screen projectionist in Thrissur prepares one final 35mm retrospective before the historic theater closes its doors.'),
(13, 'clockwork-paradox', 'Clockwork Paradox', 2024, 'Mystery', 'English', 121, 'Julian Mercer', 'Clara Vance, Ethan Cole, Priya Nair', 'United States', 'Victor Shaw', 'Alec Reed', 8.9, 0, 0, 'assets/images/posters/clockwork-paradox.svg', 'An insurance investigator reconstructs a locked-room watchmaker heist where every witness remembers a different hour.'),
(14, 'crimson-kaleidoscope', 'Crimson Kaleidoscope', 2022, 'Action', 'Korean', 136, 'Lee Seo-yeon', 'Jung Woo-jin, Bae Suzy-an, Cho Min-sik', 'South Korea', 'Han Kyu-jin', 'Doyun Park', 8.5, 0, 0, 'assets/images/posters/crimson-kaleidoscope.svg', 'A retired stunt choreographer tracks stolen film reels across Busan''s rooftops in kinetic single-take sequences.'),
(15, 'starlight-platform-four', 'Starlight on Platform 4', 2021, 'Comedy', 'English', 102, 'Samira Patel', 'Amina Malik, Leo Bennett, Grace Cho', 'United Kingdom', 'Owen Grant', 'Nadia Ali', 8.0, 0, 0, 'assets/images/posters/starlight-platform-four.svg', 'An overnight commuter choir forms on the last Edinburgh train after a winter storm cancels every route south.'),
(16, 'hollow-chapel', 'The Hollow Chapel', 2025, 'Horror', 'Spanish', 115, 'Lucia Morales', 'Elena Rojas, Marcos Diaz, Beatriz Luna', 'Mexico / Spain', 'Mateo Herrera', 'Clara Ruiz', 7.9, 0, 0, 'assets/images/posters/hollow-chapel.svg', 'An architectural photographer documenting abandoned desert chapels uncovers murals that shift between exposures.')
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO reviews (id, movie_id, user_id, author_name, rating, title, body, is_spoiler, helpful_count, created_at) VALUES
(101, 1, 1, 'Aarav Mehta', 10, 'A transcendent meditation on memory and light', 'Elena Vance frames deep space not as cold emptiness, but as an emotional mirror. The sound design during the Jupiter ring sequence is breathtaking—every breath inside the helmet carries decades of regret and wonder.', 0, 42, '2026-11-18'),
(102, 12, 2, 'Diya Menon', 10, 'A love letter to celluloid and vanishing towns', 'Revathi Nair lingers on the hum of the 35mm projector and the faces illuminated in the dark. Every frame feels lived-in.', 0, 38, '2026-11-14'),
(103, 4, 3, 'Rohan Kapoor', 9, 'Razor-sharp tension built entirely through audio', 'Park Ji-hoon turns analog tape hiss into pure dread. In the final act, when the engineer reverses the B-side master and realizes the voice belongs to her missing sister, the cut to black hits like thunder.', 1, 29, '2026-11-10'),
(104, 2, NULL, 'Meenakshi Iyer', 9, 'Rain-soaked poetry without a single wasted line', 'Kochi has rarely looked so tactile on screen. Monsoon Letters finds heartbreak in damp ink, tea glasses on wooden desks, and patience.', 0, 24, '2026-11-08'),
(105, 5, NULL, 'Kenji Sato', 9, 'Hand-painted warmth in every autumn leaf', 'Studio Kaze blends watercolor backgrounds with delicate character acting. Watch it on a quiet evening when you need calm.', 0, 21, '2026-11-04'),
(106, 3, NULL, 'Maya Lin', 8, 'Relentless vertical action with real physical weight', 'Every cable snap and oxygen gauge feels terrifyingly real. The mid-film tether transfer sequence had my palms sweating.', 0, 19, '2026-10-29'),
(107, 6, NULL, 'Siddharth Rao', 9, 'Mumbai''s heartbeat captured on a single platform', 'Five storylines intersect naturally over chai and local train announcements.', 0, 17, '2026-10-25'),
(108, 13, NULL, 'Elena Vance', 9, 'A puzzle box that actually plays fair with clues', 'When the investigator realizes the vault clock was running backwards, the whole mystery clicks.', 1, 16, '2026-10-20'),
(109, 11, NULL, 'Sofia Morales', 8, 'Joyful ensemble chaos with huge heart', 'Mateo Silva orchestrates kitchen mishaps like classic screwball comedy while celebrating neighbors who look after each other.', 0, 14, '2026-10-16'),
(110, 8, NULL, 'Vikram Dev', 9, 'Electrifying clash of classical discipline and club synth', 'The live Bengaluru warehouse performance blends raga improvisation with sub-bass in a way that feels deeply respectful.', 0, 15, '2026-10-11'),
(111, 9, NULL, 'Nadia Brooks', 8, 'Hypnotic listening lesson beneath Arctic waters', 'Turns hydrophone recordings into a suspenseful, deeply moving portrait of oceanic memory.', 0, 11, '2026-10-05'),
(112, 10, NULL, 'Henrik Sol', 8, 'Claustrophobic snowbound dread without cheap jumpscares', 'Uses wind, radar sweeps, and silence to build paranoia until you question every radio transmission.', 0, 10, '2026-09-29')
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO collections (id, slug, name, subtitle, description, accent_color) VALUES
(1, 'hidden-gems', 'Hidden Gems', 'Quiet masterpieces off the mainstream radar', 'Intimate character studies and inventive world cinema deserving a packed screening room.', '#FF6B6B'),
(2, 'weekend-watch', 'Weekend Watch', 'High-energy crowd-pleasers for Friday night', 'Kinetic action, clever heist puzzles, and warm ensemble comedies made for shared watch parties.', '#D8F36A'),
(3, 'masterpieces', 'Masterpieces', 'Defining achievements in craft & emotion', 'Highest-rated modern essentials celebrated for unforgettable cinematography, score, and direction.', '#29234D'),
(4, 'mind-bending-movies', 'Mind-Bending Movies', 'Labyrinthine plots that linger for days', 'Time-bending sci-fi, coded analog mysteries, and unreliable-memory thrillers.', '#FF6B6B'),
(5, 'comfort-films', 'Comfort Films', 'Gentle cinema that feels like a warm light', 'Restorative stories about friendship, food, music, and second chances.', '#D8F36A'),
(6, 'indian-cinema', 'Indian Cinema', 'Regional realism, rhythm & lyricism', 'Bold Hindi and Malayalam storytelling capturing coastal rain, city trains, and musical heritage.', '#29234D')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT IGNORE INTO collection_movies (collection_id, movie_id, sort_order) VALUES
(1, 2, 1), (1, 7, 2), (1, 9, 3), (1, 11, 4),
(2, 3, 1), (2, 14, 2), (2, 11, 3), (2, 15, 4),
(3, 12, 1), (3, 1, 2), (3, 5, 3), (3, 4, 4),
(4, 1, 1), (4, 13, 2), (4, 4, 3), (4, 10, 4),
(5, 5, 1), (5, 2, 2), (5, 15, 3), (5, 6, 4),
(6, 12, 1), (6, 2, 2), (6, 6, 3), (6, 8, 4);

INSERT IGNORE INTO watchlist (user_id, movie_id, status, user_rating) VALUES
(1, 1, 'watched', 10),
(1, 2, 'to_watch', NULL);
