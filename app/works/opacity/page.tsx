import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "../../components/site-navigation";
import { createPageMetadata } from "../../seo";
import { ArchitectureDiagram, EvolutionDiagram, WorkflowDiagram } from "./opacity-diagrams";
import styles from "./opacity.module.css";

export const metadata: Metadata = createPageMetadata("opacity");

const sections = [
  ["context", "Context"],
  ["wrap", "The first iteration"],
  ["pivot", "The pivot"],
  ["interface", "Frontend decisions"],
  ["engineering", "Engineering the system"],
  ["reflection", "Outcome & reflection"],
] as const;

{/*<EvolutionDiagram />*/}

export default function OpacityCaseStudyPage() {
  return (
    <main className="portfolio interior" id="top">
      <SiteHeader />
      <article className={styles.article}>
        <Link className={styles.backLink} href="/works#opacity">
          ← Back to projects
        </Link>

        <header className={styles.hero}>
          <h1>Opacity</h1>
          <p className={styles.lede}>
            Replacing Microsoft's legacy media player with proper logistics overview in listening data
          </p>
          {/*
          <dl className={styles.meta}>
            <div>
              <dt>Role</dt>
              <dd>Sole developer</dd>
            </div>
            <div>
              <dt>Platform</dt>
              <dd>Windows</dd>
            </div>
            <div>
              <dt>Stack</dt>
              <dd>.NET 10, WPF, SQLite</dd>
            </div>
          </dl>
          */}
        </header>

        {/*
        <nav className={styles.contents} aria-label="Case study sections">
          {sections.map(([id, label]) => (
            <a href={`#${id}`} key={id}>{label}</a>
          ))}
        </nav>
        */}

        <section className={styles.section} id="context" aria-labelledby="context-title">
          <h2 id="context-title">Initial Context</h2>
          <p>
            Windows Media Player Legacy let me rip CDs and play local tracks, but it didn’t give me a holistic, timestamped listening history. Picard handled metadata separately, and my Discord integration lived in another tool. Since WMPL was closed source, I couldn’t reshape its behavior around the way I wanted to collect and revisit music.
          </p>
          <p>
            In my library, sorting all songs could make WMPL lag, playlists were prone to corruption, and repairing broken paths meant manual work. The 32-bit executable also had less address-space headroom on a modern 64-bit Windows system.
          </p>
          
        </section>

        <section className={styles.section} id="wrap" aria-labelledby="wrap-title">
          <h2 id="wrap-title">Initial Solution: WMPL Wrap</h2>
          <p>
            WMPL Wrap was a lightweight companion that read WMPL data and saved periodic listening snapshots. It made changes in cumulative play counts visible over time and connected the current track to Discord Rich Presence. This let me test the listening-history idea without replacing the player first.
          </p>
          <p>
            The wrapper also exposed the limits of the approach. Its dashboard tried to show too many sorting and comparison controls at once, and sorting the full library could make the interface lag. It still depended on WMPL for playback and left CD metadata work split across Picard and a separate Discord setup.
          </p>
        </section>

        <section className={styles.section} id="pivot" aria-labelledby="pivot-title">
          <h2 id="pivot-title">Reducing the Workflow: Opacity</h2>
          <p>
            The problem was bigger than displaying listening history. Opacity became an open-source Windows app that brings local playback, CD ripping, metadata lookup, library management, and listening stats into one place. Instead of layering more screens over WMPL, I could shape the whole workflow around CD collectors.
          </p>
          <WorkflowDiagram />
        </section>

        <section className={styles.section} id="interface" aria-labelledby="interface-title">
          <h2 id="interface-title">Prioritizing User Experience</h2>
          <p>
            I moved Now Playing into the center of the experience on most pages, surfaced recent playlists and albums, and kept top listening stats close to the home view. I split browsing, statistics, settings, and ripping into focused pages so each task had room for its controls.
          </p>
          <p>
            The layout, appearance, and sorting remain customizable. The goal was quick access to the features used most often without making every screen carry every control.
          </p>
        </section>

        <section className={styles.section} id="engineering" aria-labelledby="engineering-title">
          <h2 id="engineering-title">Open-Source Solutions</h2>
          <p>
            Opacity stays in the .NET ecosystem and targets 64-bit Windows. WPF provides the desktop interface; the app uses local SQLite storage for library and listening data. Its library lists virtualize and recycle visible rows, while longer work such as disc scans, ripping, imports, and statistics loading runs away from the UI thread so the interface can keep responding.
          </p>
          <p>
            CD ripping writes audio in chunks, stages the output before placing it in the library, and verifies the encoded audio against the bytes read from the disc. MusicBrainz and the Cover Art Archive provide release metadata and artwork through public APIs, with a local cache for repeat lookups and offline fallback. Discord Rich Presence remains an optional, separate setup.
          </p>
          <ArchitectureDiagram />
        </section>

        <section className={styles.section} id="reflection" aria-labelledby="reflection-title">
          <h2 id="reflection-title">Outcome &amp; Reflection</h2>
          <p>
            Opacity now combines local playback, CD ripping, metadata editing, playlist support, WMPL migration, and listening statistics in one Windows application. It keeps newly recorded listens distinct from legacy history: Opacity can timestamp a completed listen, while WMPL snapshots only show when a cumulative count was observed.
          </p>
          <p>
            Some boundaries remain. MusicBrainz lookups need a network connection unless a usable cached result is available, and Discord still needs its own setup. Physical-drive validation is also pending. A future reliability improvement could make moved-file recovery clearer and let users undo a mistaken path remap; that behavior is not part of the current build.
          </p>
          <p>
            The biggest lesson was that preserving the old workflow with a wrapper could test the idea, but solving the collector’s full workflow required rebuilding the product boundary around it.
          </p>
        </section>
      </article>
      <SiteFooter />
    </main>
  );
}
