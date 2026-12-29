# The Prophetic Timeline

Created by [Greg Oyan](https://greg-oyan.github.io/) · [Citation](CITATION.cff)

**An immersive visual journey through Biblical prophetic history — 42 events from Creation to the New Creation.**

An interactive, cinematic timeline tracing the prophetic arc of Scripture: from Genesis through the Exile, the fall of the Temple in 70 AD, and forward to the Second Coming. Each event carries scripture references and its prophetic connections to other events, so the timeline reads as a web of fulfillment rather than a list of dates.

## Design intent

- **Cinematic, not academic** — Cormorant Garamond typography, dark immersive presentation, built to be *experienced* rather than skimmed
- **Connections over chronology** — events link to the prophecies they fulfill and the ones they set up
- **Text-first** — every claim is anchored to chapter-and-verse references rather than paraphrase

## Stack

React (Vite), single-page app, deployable as a static site.

```bash
npm install
npm run dev      # local development
npm run build    # production build to ./dist
```

## Who it's for

Readers and students who want to explore biblical history and prophecy through an interactive timeline with scripture references.

## Screenshot

![Desktop view of The Prophetic Timeline landing page](docs/screenshot.png)

## Testing

Use Node.js 20.19 or newer. The dev server opens at `http://localhost:5173/prophetic_timeline/`.

```bash
npm ci
npm run lint
npm run test:unit
npm run build
npx playwright install chromium
npm test
```

Playwright tests the production build on desktop and mobile, including scrolling, keyboard navigation, and axe accessibility checks.

## Study views

Open **Web View** or **Passage View** below the timeline. The Connections Web shows how passages might relate by quotation, allusion, pattern, or traditional reading. Highlight one of the four threads to explore it without hiding the others.

By default, only approved connections are shown. Reviewers can explicitly opt in with `?view=web&preview=proposed`. Proposals are pending Greg’s approval, not established interpretations. This preview parameter is a visibility toggle, not access control; the draft data is part of the static site.

Passage View reads from a committed [public-domain World English Bible Classic extract](src/data/scripture/LICENSES.md), with no live Bible API or key.

Three more study views are available below the timeline. **Traditions** compares cited readings (`?view=traditions&preview=proposed`), **Date Ranges** explains historical uncertainties without changing the timeline dates (`?view=dates&preview=proposed`), and **Guided Path** offers five discussion stops in 20 minutes (`?view=guided&preview=proposed`). All three are pending Greg’s approval and are hidden without the explicit preview.

## Deployment

Deploying from `main` needs both of these repository settings:

1. **Settings → Pages → Build and deployment → Source → GitHub Actions**.
2. **Settings → Environments → github-pages → Deployment branches and tags** must allow the `main` branch.

If only the first is set, the deploy job can be rejected with `Branch "main" is not allowed to deploy to github-pages due to environment protection rules.`

The workflow builds and tests the site before publishing `dist` on pushes to `main` or manual runs. Pull requests run checks without deploying.

## Limits

The timeline presents selected events and scripture references, not a complete chronology. It needs JavaScript to display the interactive timeline and does not cache the site for offline use. The site has no accounts and does not store user data.

## Branches & credits

Thanks to [Matt (`mattrfrisbee`)](https://github.com/mattrfrisbee) for his work on alternate timeline views. The [`mattbranch`](https://github.com/greg-oyan/prophetic_timeline/tree/mattbranch) stage view and [`3d-timeline`](https://github.com/greg-oyan/prophetic_timeline/tree/3d-timeline) perspective view are separate alternatives; this work stays on `main`'s code.

## Related work

Part of a broader set of interactive scripture projects, alongside [the-pauline-witness](https://github.com/greg-oyan/the-pauline-witness) — a reconstruction of Paul's teaching from the strongest textual evidence.
