# DESIGN

World: the weekend film page of an Indian broadsheet. Warm newsprint ground, dense ink, posters as the only photography, and verdicts set like headlines. Light theme chosen for the browsing scene (deciding what to watch, quick scans on a phone) and to stand apart from the category's default dark streaming look.

## Tokens

- paper `#F3EDE2`, paper-2 `#EAE2D3` (rules, wells), ink `#17120E`, ink-2 `#4A4038` (secondary text, 8.6:1 on paper)
- sahi `#1E6B45` (fresh green), nahi `#B8321A` (sindoor red), marigold `#E0A019` (Certified Sahi only)
- Display: Fraunces (variable, opsz, soft), used for titles and score numerals
- Body/UI: Hanken Grotesk, tabular numerals for all scores and counts
- Devanagari: Tiro Devanagari Hindi for the सही / नहीं marks
- Radius: 2px on controls, 0 on posters. Rules are 1px ink at 15% or full ink for section heads.

## Components

- Verdict glyph: authored SVG, filled circle with check (Sahi) or cross (Nahi).
- Score: large Fraunces percentage beside the glyph, label underneath ("Critics", "Audience") with review count.
- Split rule: 3px bar, Sahi share in green, rest in red, under each score.
- Certified Sahi: marigold block with ink text and the सही mark. Never shown unless the rule passes.
- Poster card: 2:3 poster, no radius, title in Fraunces, year and language, two compact scores.
- Missing poster: typographic card in ink with the title set in Fraunces.

## Rules

- No glowing live dots, no gradient text, no eyebrow labels above headings, no icon-card grids.
- Liveness shows as real numbers and plain timestamps.
