# The Prophetic Timeline

An interactive timeline of 42 biblical events, from Creation to the New Creation, each with its scripture references.

**Live link:** https://greg-oyan.github.io/prophetic_timeline/ (not working yet: the page returns 404)

![The Prophetic Timeline opening screen](docs/screenshot.png)

## What it does

- Presents 42 events in eight eras as a scrolling timeline.
- Offers a plain Text View of the same events that you can print.
- Searches events, scripture references and views, and has a timeline overview for jumping between events.
- Copies a link to a view or to a single event.

## Why it matters

These events are usually read one passage at a time. Seeing them in order makes the larger story, and the places where readers disagree, easier to follow.

## Status

**Works:** the timeline, Text View, search, the overview and event links, tested in Chromium at desktop and phone screen sizes.

**Not yet:**

- The live site is not serving.
- The [study views](docs/study-views.md) (Web, Passage, Traditions, Date Ranges and Guided Path) show no material until it has been reviewed. Drafts can be previewed.
- The tests do not cover other browser engines or real phones.

## Run it locally

You need Git and Node.js (20.19+, 22.13+ or 24+).

```bash
git clone https://github.com/greg-oyan/prophetic_timeline.git
cd prophetic_timeline
npm ci
npm run dev
```

Then open http://localhost:5173/prophetic_timeline/. Tests and deployment are covered in [development notes](docs/development.md).

## Limits, credits and license

**Limits:** The timeline presents selected events and scripture references, not a complete chronology. It needs JavaScript and does not cache the site for offline use. The site has no accounts and does not store user data. It loads its fonts from Google Fonts.

**Credits:** Created by [Greg Oyan](https://greg-oyan.github.io/) ([citation](CITATION.cff)). Thanks to [Matt (`mattrfrisbee`)](https://github.com/mattrfrisbee) for his work on alternate timeline views. The [`mattbranch`](https://github.com/greg-oyan/prophetic_timeline/tree/mattbranch) stage view and [`3d-timeline`](https://github.com/greg-oyan/prophetic_timeline/tree/3d-timeline) perspective view are separate alternatives on their own branches. Scripture excerpts in Passage View are from the [World English Bible Classic](src/data/scripture/LICENSES.md), which is in the public domain.

**License:** [MIT](LICENSE). The license does not cover third-party data, scripture texts, or images.

**More:** [About the timeline](docs/about.md)

More from Greg: https://greg-oyan.github.io/
