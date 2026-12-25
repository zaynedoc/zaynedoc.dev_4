import styles from "./opacity.module.css";

const stages = [
  {
    title: "Windows Media Player Legacy",
    detail: "Play and rip local music",
    insight: "History and customization were limited",
  },
  {
    title: "WMPL Wrap",
    detail: "Capture and compare listening snapshots",
    insight: "The wrapper added value, but inherited the workflow",
  },
  {
    title: "Opacity",
    detail: "Unify playback, ripping, metadata, and stats",
    insight: "Rebuild around the full collector workflow",
  },
];

const oldWorkflow = [
  "Rip the CD in WMPL",
  "Add metadata in Picard",
  "Add cover art in the Discord dev app",
  "Reload WMPL with the new metadata",
];

const newWorkflow = [
  "Scan the disc and look up releases",
  "Review metadata, artwork, and tracks",
  "Rip and verify audio in Opacity",
  "Browse, play, and review listening stats",
];

function FlowSteps({ steps }: { steps: string[] }) {
  return (
    <ol className={styles.flowSteps}>
      {steps.map((step, index) => (
        <li key={step}>
          <span className={styles.stepNumber}>{String(index + 1).padStart(2, "0")}</span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}

export function WorkflowDiagram() {
  return (
    <figure className={styles.figure}>
      <figcaption>
        <strong>From a multi-app routine to one collector workflow</strong>
        <span>Metadata lookup is integrated; Discord remains optional.</span>
      </figcaption>
      <div className={styles.workflowCompare}>
        <section className={styles.workflowLane} aria-labelledby="before-workflow">
          <h3 id="before-workflow">Before · WMPL + separate tools</h3>
          <FlowSteps steps={oldWorkflow} />
        </section>
        <section className={`${styles.workflowLane} ${styles.workflowLaneAfter}`} aria-labelledby="opacity-workflow">
          <h3 id="opacity-workflow">After · Opacity</h3>
          <FlowSteps steps={newWorkflow} />
        </section>
      </div>
    </figure>
  );
}

export function EvolutionDiagram() {
  return (
    <figure className={styles.figure}>
      <figcaption>
        <strong>Each iteration changed the product boundary</strong>
        <span>The wrapper validated the idea; the rebuild addressed the workflow around it.</span>
      </figcaption>
      <ol className={styles.evolution}>
        {stages.map((stage) => (
          <li key={stage.title}>
            <h3>{stage.title}</h3>
            <p>{stage.detail}</p>
            <span className={styles.insight}>{stage.insight}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

const localModules = [
  ["Player & library", "Local playback, browse, playlists"],
  ["CD workflow", "Disc scan, metadata, rip, verify"],
  ["Listening stats", "Opacity events and WMPL snapshots"],
] as const;

export function ArchitectureDiagram() {
  return (
    <figure className={styles.figure}>
      <figcaption>
        <strong>Opacity keeps the core local and connects at clear boundaries</strong>
        <span>External metadata and presence are integrations around the Windows desktop app.</span>
      </figcaption>
      <div className={styles.architecture}>
        <section className={styles.architectureSide} aria-labelledby="inputs-title">
          <h3 id="inputs-title">Inputs</h3>
          <div className={styles.architectureNode}>
            <strong>Audio CD</strong>
            <span>Track table of contents and audio</span>
          </div>
          <div className={styles.connector}>read / rip →</div>
          <div className={styles.architectureNode}>
            <strong>WMPL + Wrap data</strong>
            <span>Library counts and snapshots</span>
          </div>
          <div className={styles.connector}>import →</div>
        </section>

        <section className={styles.appBoundary} aria-labelledby="app-boundary-title">
          <h3 id="app-boundary-title">Opacity · Windows desktop</h3>
          <div className={styles.moduleList}>
            {localModules.map(([title, detail]) => (
              <div className={styles.architectureNode} key={title}>
                <strong>{title}</strong>
                <span>{detail}</span>
              </div>
            ))}
          </div>
          <div className={styles.localData}>
            <strong>Local data</strong>
            <span>SQLite library + music files</span>
          </div>
        </section>

        <section className={styles.architectureSide} aria-labelledby="integrations-title">
          <h3 id="integrations-title">Integrations</h3>
          <div className={styles.connector}>lookup / artwork ↔</div>
          <div className={styles.architectureNode}>
            <strong>MusicBrainz + Cover Art Archive</strong>
            <span>Release metadata and cover art · cached locally</span>
          </div>
          <div className={styles.connector}>optional RPC →</div>
          <div className={styles.architectureNode}>
            <strong>Discord</strong>
            <span>Rich Presence when configured</span>
          </div>
        </section>
      </div>
    </figure>
  );
}
