# SahiNahi

**Sahi or Nahi?** Critic and audience scores for Indian films and OTT series.

Live site: https://sahinahi-cf48aa4a.opensolid.site

SahiNahi is an Indian take on Rotten Tomatoes. *Sahi* (सही) means fresh, a positive review. *Nahi* (नहीं) means rotten, a negative one. Every review is one or the other, and a title's score is the percentage of Sahi reviews, shown separately for critics and for the audience.

## Features

- **Home page**: the No. 1 trending title, then shelves for Trending, New releases, Certified Sahi, OTT series, titles where critics and audiences disagree, and a language index.
- **Title pages** (`/title/<slug>`): poster, cast, director, language, release date, genre, runtime or seasons, streaming platform, synopsis, **Critic Sahi%** and **Audience Sahi%** with counts and a Sahi/Nahi split bar, the critic reviews, and the audience reviews posted on the site.
- **Search and filters** (`/browse`): free-text search over title, cast and director; filters for language, genre, film or series, and Certified Sahi only; sort by trending, newest, critic score, audience score or A to Z. Filters are plain GET parameters, so every result is a shareable link and works without JavaScript.
- **Accounts**: sign up with a username and password, then rate any title Sahi or Nahi with an optional review of up to 280 characters. One verdict per account per title; rating again replaces it. The audience score updates on submit.
- **Certified Sahi badge**: shown only when critics are at 75% or more from at least 8 reviews **and** the audience is at 70% or more from at least 10 ratings. The audience part is live, so a title can gain or lose the badge as people rate it.
- **Responsive**: one layout system from 360px phones to wide desktops.

## Catalogue

26 real titles across all seven languages:

| Language | Titles |
| --- | --- |
| Hindi | 12th Fail, Laapataa Ladies, Stree 2, Animal, Jawan, Adipurush; series: Panchayat, Scam 1992, Kota Factory, The Family Man |
| Tamil | Jai Bhim, Vikram, Maharaja |
| Telugu | RRR, Pushpa: The Rise, Kalki 2898 AD |
| Malayalam | Manjummel Boys, Aavesham, Drishyam 2; series: Kerala Crime Files |
| Kannada | Kantara, K.G.F: Chapter 2 |
| Bengali | Aparajito, Dawshom Awbotaar |
| Marathi | Sairat, Baipan Bhari Deva |

Release dates, directors and cast were checked against Wikipedia and Wikidata. Posters are the thumbnails from each title's Wikipedia article (English Wikipedia, except Panchayat from Bengali Wikipedia and The Family Man from Hindi Wikipedia, which have no poster on the English article). A typographic card is the fallback if a poster is ever missing.

**Seed reviews.** Critic reviews come from a seed critic panel written for this demo. Each title's number of Sahi and Nahi verdicts follows its broad critical reception, but the reviewers and lines are not real critics or quotes, and the site says so. Each title also starts with a small seed audience count; every verdict users post is added on top. Kerala Crime Files has 83% from only 6 critic reviews, so it shows how the minimum-review rule keeps a title from being certified.

## How it works

- Next.js (App Router), server-rendered, plain JavaScript, no UI framework. Fonts: Fraunces, Hanken Grotesk and Tiro Devanagari Hindi.
- Postgres (`DATABASE_URL`) via the `postgres` package. Tables `users`, `sessions`, `login_attempts` and `ratings` are created on first use (`lib/db.js`).
- Scoring rules are pure functions in `lib/scores.js`; the catalogue merges seed counts with live rating aggregates in `lib/catalog.js`.
- Auth (`lib/auth.js`): scrypt password hashes with a per-user salt, a random session token in an HttpOnly, Secure, SameSite=Lax cookie (only its SHA-256 is stored), same-origin and JSON checks on every write, and rate limits on sign-up and sign-in.
- Without `DATABASE_URL` the site still renders from seed data; accounts and rating are disabled.

## Run it

```
npm install
DATABASE_URL=postgres://... npm run dev   # or without it, read-only from seed data
npm test                                  # scoring, seed panel, catalogue and filter tests
```

## API

- `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`: JSON `{ "username", "password" }`
- `POST /api/ratings`: JSON `{ "slug", "verdict": "sahi" | "nahi", "review" }`, signed in. Returns the new audience score.
- `GET /api/titles/<slug>`: a title with both scores and its badge state.

## License

MIT.
