# CertSprints Game

The reusable web game experience for CertSprints certification courses.

## Included games

- Mindset Sprint
- Logic Sniper
- Blueprint Builder
- Narrative Quest

The repository includes PMP and CCMP course packs, four unlockable difficulty levels, configurable scoring, shuffled sessions, high scores, hints, sound feedback and course-specific game structures.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4173`.

## Production build

```bash
npm run build
npm run preview
```

## Content Bank connection

The separate CertSprints Content Bank uses the same course-pack schema and browser storage keys as this game. On the deployed GitHub Pages sites, both apps share the `ifekitanpr.github.io` origin, so **Publish changes** in the Content Bank updates what the Game reads in that browser.

For product and engineering handoff, the Content Bank can also export a complete JSON course pack. That JSON can be imported again or connected to a production API later without redesigning the games.

## Content model

Every course pack controls:

- Certification course name and identifier
- Four progressive difficulty levels
- Pass marks, round sizes and score multipliers
- Mindset scenarios and classifications
- Logic questions, distractors and explanations
- Blueprint zones and course-specific framework cards
- Narrative prompts, answers, options and hints

CCMP is not forced into the PMP ITTO structure. It uses its own six lifecycle and domain mapping zones where the course requires additional cards.

