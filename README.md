# zaynedoc.dev

Fourth iteration of my portfolio, built with Next.js, React and TypeScript. This
repository continues the Git history of [v3](https://github.com/zaynedoc/zaynedoc.dev_3).

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run lint` for ESLint and
`npm run build` to type-check and build the production site. Use `npm start` to
preview the production build.

## Edit the portfolio

- [Landing page](app/page.tsx) holds the short introduction, featured links and
  contact details. The name links to `/me`. Featured links open entries by ID,
  for example `/works#wmpl-wrap`.
- [Roles](app/data/roles.tsx) lists experience and extracurriculars in display
  order. Each position has its own ID, including repeat employers. Entries
  start closed unless a link targets a specific role, such as `/roles#project-lead`.
- [Projects and pages](app/data/work.ts) provides the two ordered lists on
  `/works` and `/works#pages`. Use `urlExternal: false` for local destinations.
- [WorkTimeline](app/components/work-timeline.tsx) renders both routes. Keep
  IDs unique within each route. A description can be plain text or a list of
  paragraphs or bullets. For media, set `details.carousel`, `details.videoSrc`
  or `details.thumbnail`. Asset paths start at [public](public).
- [About](app/me/page.tsx) keeps the car gallery and album collection. The
  library, PDF résumé and Portfolio v2 remain at their original URLs.

## Layout

The introduction and interior pages cap the content width at 40rem (640px).
The landing page allows up to 44rem (704px) for links and the email copy button.
On wider screens only the margins grow. The gradient uses a fixed layer to
follow the viewport as entries expand. Shared styles live in
[globals.css](app/globals.css), with separate modules for the
[landing page](app/page.module.css) and [timeline](app/components/work-timeline.module.css).

## Refresh listening data

```powershell
$env:WMPL_LOGGER_ROOT = "C:\path\to\repo\WMPL-Wrap"
```

Set the logger's absolute path when it is not in the expected repository folder.
WMPL Wrap album art defaults to your Music library's `_coverarts` folder. Override
that location when necessary:

```powershell
$env:WMPL_COVER_ART_ROOT = "C:\path\to\Music\_coverarts"
```

```powershell
npm run data:listening
```

The import also regenerates `public/images/library-og.png` from the three most
listened albums with available artwork, choosing each album artist
only once. It updates `app/data/library-og.generated.json` to give the image a
new share URL when its contents change. Commit both generated files alongside
the refreshed listening data and imported covers before deploying.
The library stays out of the sitemap and disallowed for search crawlers; link
preview crawlers can read its noindex page to render the social image.

The same import refreshes `app/data/library-overview.generated.json` for the
library landing view. Its week, month, and year windows are measured back from
the latest snapshot, using positive play-count changes and first-seen counts,
just as WMPL Wrap's default report does. Add physical CD photos to
`public/images/library/` and list their paths and descriptions in
`app/data/library-photos.ts` to populate the 4:3 slideshow.
To choose the six album covers shown below it, set `overviewFeatured: true`
on their existing entries in `app/data/album-settings.ts`. The import preserves
these settings when it adds or sorts albums. Unfilled spots use the first
remaining albums in alphabetical order.

------

## Past portfolio iterations

[zaynedoc.dev v3](https://github.com/zaynedoc/zaynedoc.dev_3) was the starting point for this version.

[zaynedoc.dev v2.5](https://github.com/zaynedoc/zaynedoc.dev_2): Next.js + Figma; never deployed

[zaynedoc.dev v2](https://github.com/zaynedoc/zaynedoc.dev): Next.js + Figma; previously deployed on Vercel

[zaynedoc.dev v1](https://github.com/zaynedoc/portfolio-archive2): Next.js; previously deployed on Vercel

[zaynedoc.dev v0](https://github.com/zaynedoc/portfolio-archive1): ASP.NET Core; previously deployed on Azure
