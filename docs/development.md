# Development

[Back to the README](../README.md)

## Testing

Use Node.js 20.19 or a later 20.x release, 22.13 or a later 22.x release, or 24 or newer. The dev server runs at `http://localhost:5173/prophetic_timeline/`.

```bash
npm ci
npm run lint
npm run test:unit
npm run build
npx playwright install chromium
npm test
```

On Linux, `npx playwright install --with-deps chromium` also installs the system libraries the browser needs.

Playwright tests the production build on desktop and mobile screen sizes, including scrolling, keyboard navigation, and axe accessibility checks.

## Deployment

`npm run build` writes the production build to `./dist`.

Deploying from `main` needs both of these repository settings:

1. **Settings → Pages → Build and deployment → Source → GitHub Actions**.
2. **Settings → Environments → github-pages → Deployment branches and tags** must allow the `main` branch.

If only the first is set, the deploy job can be rejected with `Branch "main" is not allowed to deploy to github-pages due to environment protection rules.`

The workflow builds and tests the site before publishing `dist` on pushes to `main` or manual runs. Pull requests run checks without deploying.
