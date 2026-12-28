"use client";

import { useEffect, useRef, useState } from "react";
import { VideoExpand } from "../../components/case-study-media";
import { FadeVideo } from "../../components/fade-video";
import styles from "./opacity.module.css";

export function WorkflowLoop({ name, description }: { name: string; description: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [manual, setManual] = useState<boolean | null>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function update() {
      if (!video) return;
      if (visible && (manual ?? !reduced.matches)) {
        void video.play().catch(() => setPlaying(false));
      } else {
        video.pause();
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.5;
      update();
    }, { threshold: 0.5 });
    observer.observe(video);
    reduced.addEventListener("change", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
    };
  }, [manual]);

  return (
    <figure className={styles.workflow}>
      <FadeVideo
        ref={ref}
        width={1600}
        height={520}
        src={`/videos/opacity/${name}.mp4`}
        poster={`/videos/opacity/${name}.png`}
        muted
        loop
        playsInline
        aria-label={description}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <VideoExpand video={ref} label={description} />
      <button
        className={styles.playback}
        type="button"
        aria-label={`${playing ? "Pause" : "Play"} workflow animation`}
        onClick={() => setManual(!playing)}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
          <path d={playing ? "M3 2h3v12H3zM10 2h3v12h-3z" : "M3 1l11 7-11 7z"} />
        </svg>
      </button>
    </figure>
  );
}
