# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog and this project follows Semantic Versioning.

## [Unreleased]

### Changed
- New design, "El pueblo de las capibaras": pink-to-lilac navbar, Casa Morada home, redrawn Música, Colores, Avatar and Instrumentos pages.
- Dependencies updated to their current releases, including Helmet 9, Motion 15, Stripe 23, jsdom 31, jest-dom 8, mongodb-memory-server 12, pnpm 12, actions/checkout 7 and actions/setup-node 7.
- Node 22.22.2 or newer is now required.
- Avatars are drawn with DiceBear 11; a saved name and style now produces a different character.

### Added
- Three offline mini apps on the home screen: Pintar (four original colouring pages with undo), Piano (free play and two guided traditional songs) and Contar (counting and adding up to ten).
- Maquillaje and Tips pages, a downloadable capybara avatar and an installable PWA.
- Instrumentos: a real-time ukulele sopranino tuner (microphone pitch detection in Hz, three higher tunings (A-D-F#-B, Bb-Eb-G-C, D-G-B-E) with string-gauge notes, four string cards that light up for the string being played, the natural G-C-E-A tuning as default, auto and manual string selection, reference tone).

## [2.0.0] - 2026-09-19

### Added
- Renatown: a new illustrated, kid-first interface with day/night sky, sound and read-aloud labels.
- Arcade Renatown with three mini-games (rhythm, memory, dance) and three original pop groups.
- Grown-up gate before outside links, accounts and Premium.
- Premium checkout through Stripe (optional, off until configured) and a paid `premium` flag on accounts.
- Local avatar generation: names no longer go to a third-party API.
- Server, API and component tests.

### Changed
- Stack modernised: TypeScript, Vite 8, React 19.3, React Router 8, TanStack Query, Express 5, Mongoose 9, Zod, pnpm workspaces, Biome.
- Music search now filters explicit content and uses the Mexican store.
- Sign-up and sign-in return the same session payload, including the account name.
- Minimum password length is 8 on both client and server.

### Fixed
- Saving favourites for makeup and tips was rejected by the API.
- Sign-up did not return a token, so new accounts appeared logged out.
- Missing import crashed `GET /users/me` when the user was not found.

### Removed
- Dead code and self-referencing `file:` dependencies.
- Winston file logging (replaced by pino).

## [0.1.0] - 2026-07-01

### Added
- Governance baseline, CI hardening, and README professionalization updates.
