# Uncle Tallest Productions · station website

The studio's static front door, built using React 19, React Router 7 framework mode and Vite. All eight public pages are prerendered, alongside a root 404 page. The site has no runtime third-party requests.

## Local development and review

Use Node.js 24 (the project was built with v24.18.0) and the npm lockfile.

```sh
npm ci
npm run dev
npm run build
npm test
npm run preview
```

The production-style preview is at `http://127.0.0.1:4173/`. The preview serves only the generated `build/client` files and returns the root 404 document for unknown routes. The deployable output is `build/client/`; the server is only a local test utility.

The static HTML, sitemap and canonical links use root-relative routing, with trailing slashes for the eight pages. The React Router prerender configuration omits trailing slashes from nested inputs so that RR7 produces the full route documents instead of SPA shells. The finalizer converts the prerendered 404 directory to a root `404.html` and removes the unused generated SPA fallback.

Editable content is under `src/data/`; shared components and their scoped CSS are under `src/components/`. The sourced design-system palette and artwork are pinned in `asset-provenance.json`. Fredoka is self-hosted via Fontsource, with its OFL license alongside the font assets.

## Local comparison and automated checks

```sh
npm run preview:review
npm run test:browser
npm run test:lighthouse
```

The comparison server accepts `?surface=solid` or `?surface=glass`, and optionally `&theme=dark` or `&theme=light`. Restrained glass is the default presentation-card treatment in the production stylesheet, with opaque fallback when required. The former solid card treatment remains an explicit local-only comparison; its override stylesheet is not part of the production build.

The browser test starts production-style and local comparison loopback previews and needs an installed Chrome executable (set `CHROME_PATH` if necessary). Screenshots, the comparison gallery, and test output are under `.review/`. Lighthouse uses the same local-only comparison server.

Do not publish the local review files or internal working documents. Canon sources are copied, not modified by the website. No deployment occurs from these commands.
