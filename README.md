# zaynedoc.dev

Fourth iteration of my portfolio, built with Next.js, React and TypeScript. This
repository continues the Git history of [v3](https://github.com/zaynedoc/zaynedoc.dev_3).

## Case study previews

Add a `caseStudy(...)` entry to `siteConfig.pages` in `app/seo.ts`, using the
route slug, project name, share description, short tagline, PNG path relative
to `public/images`, and alt text. Choose a landscape screenshot with the
subject toward the left. The thumbnail crops the right edge.
Export `const metadata = createPageMetadata("your-slug")` in the study page,
using the entry's key. The build generates the sitemap entry and a 1200 × 630
PNG at `/og/case-studies/your-slug.png` for Open Graph and Twitter.
Both `npm run dev` and `npm run build` generate these static files before
Next.js starts. Run `npm run covers` to refresh them during development.
Keep the template in `scripts/generate-case-study-covers.tsx` so the server
doesn't need to package the portfolio's media to render share cards.

## Reading motion

Use `<FadePage>` in place of `<main>` for all portfolio pages. Its default
layout is `portfolio interior`. For a different layout, pass `className`.
Add `fade-item` to a standalone block or use `fade-group` on the article,
its header, and each section or subsection.
Nested groups pass the fade to their children. `WorkTimeline` already groups
its entries. Visible blocks fade in reading order, including partially visible
rows and headings across section boundaries. A link to a timeline entry such
as `/works#1118` or `/roles#kdi` starts the fade there instead. The next blocks
above and below fade together, moving outward one step every 120 ms. Each
fade lasts 600 ms. Newly visible blocks start a fresh sequence, and scrolling
back does not replay it.

## Case study media

Import `CaseStudyImage` and `CaseStudyVideo` from `app/components/case-study-media.tsx`.
Pass the original `src`, `width`, and `height`, plus `alt` for images or `label`
for videos. Image previews resize automatically. The viewer loads the original
file on demand. For a separate high-resolution export, set `fullSrc` on the
image. Keep both versions at the same aspect ratio.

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
- [WorkTimeline](app/components/work-timeline.tsx) renders both routes. Following
  an internal link saves the entry's ID in the current URL so browser Back
  reopens it. Keep IDs unique within each route. A description can be plain
  text or a list of paragraphs or bullets. For media, set `details.carousel`, `details.videoSrc`
  or `details.thumbnail`. Asset paths start at [public](public).
- [About](app/me/page.tsx) includes the car gallery, CD collection and Geometry Dash clips.
- [1118](app/works/1118) and [SZG](app/works/szg) live at `/works/1118` and
  `/works/szg`. Their previous links redirect to these routes.
- [SiteFooter](app/components/site-navigation.tsx) pairs navigation and contact
  links with the [wave game](app/components/wave/wave-game.tsx). Open
  [/works#wave](http://localhost:3000/works#wave) to play. Hold Space, the mouse,
  or a finger to rise. Release to dive and press Escape to pause. The best score
  stays in this browser and is shared across Easy and Hard. Pick a mode below
  the course before playing or on retry. Switching while paused resets the run.
  Focus opens [/wave](http://localhost:3000/wave) with the selected difficulty.
  The page stays out of the sitemap and requests no indexing. Social preview
  crawlers can fetch its Hard gameplay thumbnail.

## Wave leaderboard

Leaderboard shows the ten highest scores across both difficulties. Each set
of three initials keeps its highest score. Initials are shared and have no account
or password. Older local HI values still display. Only completed runs with a
replay can be logged. Keep the blocked names in [scores.ts](app/components/wave/scores.ts)
and the database constraint in sync through new migrations.

With `npm run dev`, the [Wave API](app/api/wave/route.ts) fills empty leaderboard
slots with sample scores. These never enter the database or appear in production.

The browser keeps the best completed run and sends its course seed and inputs
when the player clicks **Log high score**. The [server](app/api/wave/route.ts)
replays up to 250,000 columns to verify the score. Only initials, score and
difficulty are published. A private fingerprint on each saved score prevents
the same replay from occupying multiple rows. The database never receives
the original replay. Physics checks can still accept automated play.
Practice stays offline and separate.

The [Supabase migrations](supabase/migrations) put scores and request counters
in the unexposed `wave_private` schema. Only the server can call the two
public RPCs. Both tables have RLS and explicit browser denials. Future tables,
sequences and functions created by the project owner need explicit API grants.
Supabase Auth is unused. Sign-ups can stay disabled.

Use `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in the ignored `.env.local` file
and Vercel's Production environment. Set the key's type to Secret and keep both
out of client code and untrusted previews. Local and hosted servers using
the same project share real submissions. Use a separate test project for
development after launch. Keep Vercel system environment variables enabled.

Each tab and server instance keeps the top 20 for 15 seconds and shares
in-flight reads. Opening the board again during that window reuses the result.
Submitting a score refreshes both caches from the database response. Another
player’s update can take up to about 30 seconds to appear on a later open.

Vercel supplies the visitor address. The server derives a keyed identifier
and sends only that identifier to Supabase. Off Vercel, requests share one
local bucket. Each server instance allows 120 reads and 12 POST attempts per
client per minute. Across instances the database allows five verified attempts
per client and 120 total in a rolling minute. Expired counters are removed on
the next submission. A 429 response includes `Retry-After`. The board also
checks browser origins, JSON size and replay validity before calling Supabase.

### Operations

- Verify the linked project with `npx supabase migration list --remote`. Check
  `npx supabase issues --remote` and `npx supabase db lint --remote --schema public,wave_private`
  after migrations. Run `node --test tests/wave*.test.mjs` for application checks.
  [Database tests](tests/wave-database.sql) exercise the RPCs in a rolled-back
  block on a test database with the migrations applied.
- Keep SSL enforcement on. If the admin network changes, update both exact
  addresses in Supabase Network Restrictions before using direct Postgres
  or the pooler. Vercel uses the HTTPS API and needs no database IP exception.
- Run `npm run wave:backup` from the linked checkout with the CLI signed in.
  It writes a timestamped SQL snapshot to the ignored `.wave-backups/` directory.
  Keep backups in private storage outside the project and export regularly.
  To recover, apply the migrations to an empty project, inspect the saved SQL,
  then run it in that project's SQL editor. Existing initials and run IDs are
  skipped. The export excludes request counters and credentials.

## Tune the wave game

Edit [course.ts](app/components/wave/course.ts) to change the game and its practice version.

- In `stages`, `speed` is pixels per second at each Easy `score`. The game interpolates
  between rows. To speed up the opening, raise the speeds at 60, 400 and 1,000.
  Leave the row at 3,000 alone to keep later speeds the same. Easy scores one
  point per horizontal pixel. The `gap` controls passage width.
- In `hardMode`, `startAt` selects the difficulty for the course. At 25,000,
  the initial target is 118 pixels per second with a 26-pixel normal gap and
  a 34-pixel mini gap. `rampSeconds` sets the launch time from 24 to 118.
  After launch, speed continues along the same curve. Hard starts at zero
  and awards `multiplier` points per pixel. This bonus only affects scoring.
- In `switchbacks`, `normal` sets the chance of starting a sequence of quick
  turns and `followUp` sets the chance of continuing after each turn. Both
  increase from 3,000 points. The sequence ends at each portal. At full
  difficulty, `normalTarget` mixes 12–13 pixel diagonals with longer sweeps
  after two to four quick turns, as soon as the course has room.
  The `mini` setting controls a single reversal per eligible mini slope.
- For practice, edit `practiceGraceMs` in [wave-practice.html](scripts/wave-practice.html).
  A new run or retry gets 1,000 ms of protection. Pausing preserves the time left.

Run `npm run practice` after editing to rebuild the standalone preview at
`out/Wave-difficulty.html`. To point its portfolio link to a different local
port, run `npm run practice -- 3404` with your port number. Practice runs leave
the best score alone. Run `node --test tests/wave.test.mjs` with Node 24 to
check the course generator, movement and collisions.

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
