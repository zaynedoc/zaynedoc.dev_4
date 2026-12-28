import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FadePage } from "../../components/fade-page";
import { SiteFooter, SiteHeader } from "../../components/site-navigation";
import { createPageMetadata } from "../../seo";
import { SectionLegend } from "./section-legend";
import { WorkflowLoop } from "./workflow-loop";
import styles from "./opacity.module.css";

export const metadata: Metadata = createPageMetadata("opacity");

// Source copy and image sequence follow FigJam section 34:69.
// Screenshots live in public/images/opacity and workflow loops in public/videos/opacity.
const capabilities = [
  "Local playback",
  "CD ripping",
  "Metadata lookup",
  "Library management",
  "Listening stats",
  "Optional Discord-sharing integration",
];

function StudyImage({ file, alt, width = 1984, height = 1144 }: {
  file: string;
  alt: string;
  width?: number;
  height?: number;
}) {
  return (
    <figure className={styles.screenshot}>
      <Image
        src={`/images/opacity/${file}`}
        alt={alt}
        width={width}
        height={height}
        sizes="(max-width: 710px) 90vw, 640px"
      />
    </figure>
  );
}

export default function OpacityCaseStudyPage() {
  return (
    <FadePage>
      <SiteHeader />
      <div className={styles.readingLayout}>
        <SectionLegend />
        <article className={`${styles.article} fade-group`} id="case-study-content">
        <Link className={styles.backLink} href="/works#opacity">← Back to projects</Link>

        <header className={`${styles.hero} fade-group`} id="overview">
          <h1>Opacity</h1>
          <p className={styles.lede}>
            Replacing Microsoft’s legacy media player with proper logistics overview in listening data
          </p>
          <video
            className={styles.overviewVideo}
            autoPlay
            loop
            muted
            playsInline
            controls
            preload="metadata"
            aria-label="Opacity overview showing the evolution of the collector workflow"
          >
            <source src="/videos/opacity/overview-loop.mp4" type="video/mp4" />
            <p><a href="/videos/opacity/overview-loop.mp4">Watch the Opacity overview</a></p>
          </video>
        </header>

        <section className={`${styles.section} fade-group`} id="context" aria-labelledby="context-title">
          <h2 id="context-title">Initial Context</h2>
          <p>
            Windows Media Player Legacy (WMPL) let me rip CDs and play local tracks, but it didn’t give me a holistic, timestamped listening history. MusicBrainz’s Picard handled loading track metadata separately, and my Discord profile status integration-handler lived in an online developer portal. Since WMPL was closed source, I couldn’t reshape its behavior around the way I wanted to collect and display listening data.
          </p>
          <WorkflowLoop
            name="before-wrap"
            description="Before Wrap, I ripped CDs with WMPL, tagged tracks with Picard and shared my status on Discord. The dashed arrow from WMPL points to a missing app for recording my listening history."
          />
          <p>
            However, Microsoft did provide WMPL’s API exposure via component object model (COM), allowing outside applications to read data from WMPL. So, I had my direction for what to build.
          </p>
        </section>

        <section className={`${styles.section} fade-group`} id="wrap" aria-labelledby="wrap-title">
          <h2 id="wrap-title">Initial Solution — WMPL Wrap</h2>
          <p>
            WMPL Wrap was a lightweight companion that read WMPL data and saved periodic listening snapshots. It made changes in cumulative play counts visible over time and connected the current track to Discord Rich Presence. This let me test the listening-history idea without replacing the player first.
          </p>
          <p>Yet, Wrap exposed several issues regarding my developmental approach.</p>
          <ul className={styles.findings}>
            <li>The logistics dashboard tried to show too many controls at once.</li>
            <li>Sorting the full library of user data could make the interface lag.</li>
            <li>WMPL, too, posed as outdated software and wasn’t optimized for modern systems.</li>
          </ul>
          <p>It also added more to the holistic workflow of the user’s ecosystem of apps.</p>
          <WorkflowLoop
            name="with-wrap"
            description="WMPL Wrap now records listening data from WMPL. For each CD, I still had to switch from WMPL to Picard, Discord and Wrap, then back to the player."
          />
          <p>
            When ripping a CD locally to a computer, users would have to frequently cycle between WMPL for extraction, Picard for loading and storing track metadata, Discord dev console for album cover art display, and then Wrap for eventual logistics-tracking of the new album.
          </p>
          <p>It was just simply way too many apps for listening to CDs.</p>
        </section>

        <section className={`${styles.section} fade-group`} id="pivot" aria-labelledby="pivot-title">
          <h2 id="pivot-title">Reducing the Workflow — Opacity</h2>
          <p>
            The problem became bigger than displaying listening history with Wrap. So, I began planning on developing Opacity, an open-source Windows app to bring most of the core functionalities into one place.
          </p>
          <ul className={styles.capabilities} aria-label="Opacity capabilities">
            {capabilities.map((capability) => <li key={capability}>{capability}</li>)}
          </ul>
          <p>Instead of creating a work-around solution to a closed-source application, I worked on recreating the whole system.</p>
          <WorkflowLoop
            name="with-opacity"
            description="Opacity replaces WMPL, Picard and Wrap. I can rip CDs, tag and play tracks, and keep my listening history in one app. Sharing on Discord remains optional."
          />
        </section>

        <section className={`${styles.section} fade-group`} id="interface" aria-labelledby="interface-title">
          <h2 id="interface-title">Prioritizing User Experience</h2>
          <p>
            Using my past experiences with streaming platforms and recently WMPL, I understood much of the necessary user workflow in required functionalities and necessities in a music-listening application.
          </p>
          <p>
            I moved “Now Playing” into the center of the experience on most pages, surfaced recent playlists and albums, and kept top listening stats close to the home view. I split browsing, statistics, settings, and ripping into focused pages so each task had room for its controls.
          </p>
          <StudyImage file="study_home.png" alt="Opacity Home places Now Playing above recent albums and top artists, albums, and tracks." />
          <p>
            The layout, appearance, and sorting remain customizable. I still wanted to maintain the original “lightweight” aspect that Wrap had, so a minimal design was up on my priority list.
          </p>
          <StudyImage file="study_queue.png" alt="Opacity’s Now Playing view pairs the current album and playback controls with an Up next queue." />
          <p>
            The biggest goal of all was quick access to the features used most often, without making every screen carry every control. Opacity was becoming the singular app for all features that I needed, so prioritizing the internal design and layout became a major focal point.
          </p>
          <StudyImage file="study_popups.png" width={1920} height={760} alt="Two Opacity dialogs show MusicBrainz release identifiers and release selection in the same visual style." />
        </section>

        <section className={`${styles.section} fade-group`} id="engineering" aria-labelledby="engineering-title">
          <h2 id="engineering-title">Open-Source Solutions</h2>
          <p>
            Aside from the core implementation of WMPL and Wrap’s main features into Opacity, I wanted to improve from past findings in prior use-cases to further improve user experience.
          </p>

          <section className={`${styles.decision} fade-group`} id="display-titles" aria-labelledby="display-titles-title">
            <h3 id="display-titles-title">Display titles were distant in user workflows</h3>
            <p>
              Editing the display titles of tracks was disconnected from the process of loading metadata from MusicBrainz’s Picard, as users would have to click on the title in WMPL long after importing the album’s information. This became tedious for albums in different native languages, since I frequently updated the display title with English translations.
            </p>
            <p>
              Therefore, I appended a “Display title” column into the “Metadata editor” page, after you ripped the contents of a CD.
            </p>
            <StudyImage file="study_edit-metadata.png" alt="The metadata editor keeps original track titles alongside local display titles, including English translations of Japanese titles." />
          </section>

          <section className={`${styles.decision} fade-group`} id="missing-files" aria-labelledby="missing-files-title">
            <h3 id="missing-files-title">File paths lagged WMPL’s internal logic</h3>
            <p>
              Moved song files resulted in unresolved file paths in WMPL, causing major lag in the interface due to lack of fault tolerance. Additionally, WMPL lacked any signifier regarding tracks with missing song files until the user clicked on the given track.
            </p>
            <p>
              To resolve this, I implemented a popup notification system for albums and playlists with unresolved tracks, and an optional backup-recovery system for song files and pathing.
            </p>
            <StudyImage file="study_missing-track.png" alt="An Opacity playlist displays a themed unavailable-track notification with Dismiss, Check again, and Locate tracks actions." />
          </section>

          <section className={`${styles.decision} fade-group`} id="playlist-additions" aria-labelledby="playlists-title">
            <h3 id="playlists-title">Improved logic on playlist additions</h3>
            <p>
              From my past experience, WMPL perfected the drag-and-drop feature of adding entire albums or specific songs to playlists practically immediately. I wanted to carry that ease of use into Opacity.
            </p>
            <p>
              Opacity stores playlist membership as ordered track IDs in SQLite. I implemented the same drag-and-drop interaction with the added ability of multi-selecting specific songs or entire playlists and adding them to other selected playlists. Entire albums can also be dragged into a playlist. Holding a selection over a page or playlist for about a second opens it, so the user can navigate without releasing the selection.
            </p>
            <StudyImage file="study_selection.png" width={1982} height={1142} alt="Four tracks selected in an Opacity album using checkboxes in the duration column, with selection and Add to playlist controls above." />
          </section>
        </section>

        <section className={`${styles.section} fade-group`} id="reflection" aria-labelledby="reflection-title">
          <h2 id="reflection-title">Outcome and Reflections</h2>
          <p>
            Opacity now combines local playback, CD ripping, metadata editing, playlist support, WMPL migration, and listening statistics in one Windows application. It also keeps newly recorded listens distinct from legacy history. Opacity can timestamp a completed listen, while WMPL snapshots only show when a cumulative count was observed.
          </p>
          <p>
            Two systematic boundaries remain, though. MusicBrainz lookups need a network connection unless a usable cached result is available, and Discord still needs its own setup with Discord RPC and developer portal.
          </p>
          <p>
            The biggest lesson was that preserving the old workflow with a wrapper could test the idea, but solving the collector’s full workflow required rebuilding the product boundary around it. As fulfilling as Wrap was to my initial goal of sorting my listening data, recognizing the sacrifice of deprecating WMPL and Wrap for Opacity in my daily workflow ultimately proved worthwhile.
          </p>
          <p>
            This case study proved as a pivotal learning lesson for my experience in product design, as I learned to value user workflow in pertinence towards an app ecosystem, and my mindset when developing new projects has shifted towards such framing.
          </p>
        </section>
        </article>
      </div>
      <SiteFooter />
    </FadePage>
  );
}
