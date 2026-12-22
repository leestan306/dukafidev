# dukafi.dev

The Dukafi landing page **and** the public plugin registry frontend. Admin
screens (review queue, section blueprints, the design studio) live in
`../dukafi-admin`; site templates will be shown here. Astro, static
output — the marketing pages ship no JavaScript at all, which is the same
claim they make about the product, so it would be a poor look otherwise.

| | |
|---|---|
| `/` | the landing page |
| `/plugins` | the public catalogue, searchable |
| `/plugins/publishing` | how to package and submit |
| `/account/signup`, `/account/login` | accounts |
| `/account` | describe the plugin, attach the archive, then watch what happened to it |

Everything under `/account` and `/plugins` is a React island talking to the Go
registry at `PUBLIC_REGISTRY_URL` (`../registry`,
[github.com/dukafi/plugins](https://github.com/dukafi/plugins)). The session is an
HttpOnly cookie set by that service; nothing here reads or stores a token,
which is why the two must share a registrable domain — `dukafi.dev` and
`registry.dukafi.dev`.

`PUBLIC_REGISTRY_URL` is baked at **build time**, so pointing at a different
registry means a rebuild. See `.env.example`.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # → dist/
npm run typecheck  # astro check
```

## Brand

The identity lives in `../logogosandfavicons/`. Three values matter and are
repeated nowhere else:

| | |
|---|---|
| Terracotta | `#9c3d1e` — the accent, and the only colour on the page that is not a neutral |
| Display | Space Grotesk 700, tracking `-0.03em` |
| Body / mono | Inter, JetBrains Mono |

All three faces are self-hosted through `@fontsource-variable`. A page about
owning your own store should not fetch its type from Google on every visit.

`src/styles/global.css` overrides the shadcn neutral palette in a block of its
own, so a component update cannot quietly revert the brand. Dark mode is the
OS preference mirrored onto `<html class="dark">` by an inline script in
`layouts/main.astro` — there is no theme switcher, because there is nothing
here for a visitor to choose.

### The lockup

`components/Logo.astro` draws `d` + the bag mark + `kafi`. The mark stands in
for the "u", so it is baseline-aligned rather than centred, and sized in `em`
(0.52) so one `size` prop scales the whole thing. It is inline SVG taking
`currentColor`, which is why the same component serves the terracotta nav, the
white footer on black, and the inverted plugins section.

### The social card

`public/og.png` is generated, not hand-made:

```bash
npm run og
```

That unwraps the two woff2 faces to ttf (Pillow's FreeType cannot read woff2)
and renders the card. Needs Python with Pillow. Committed as a script because
the alternative is a 1200×630 PNG nobody can ever regenerate.

## Claims

Everything the page asserts about Dukafi is checkable against the
implementation in `../mainApp/`, and the markup in the "view-source" section is
a real baked product page, pretty-printed — the file on disk is minified. The
`Status.astro` section draws the line between what works and what does not,
and is the first thing to update when that line moves.
