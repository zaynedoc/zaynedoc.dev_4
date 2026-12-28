"use client";

import { FadeImage } from "./fade-image";
import { FadeVideo } from "./fade-video";
import { useRef, useState, type RefObject } from "react";
import { MediaViewer, viewerSize } from "./media-viewer";
import styles from "./case-study-media.module.css";

type StudyImageProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  fullSrc?: string;
};

export function CaseStudyImage({ src, alt, width, height, fullSrc = src }: StudyImageProps) {
  const [open, setOpen] = useState(false);

  return (
    <figure className={styles.screenshot}>
      <button
        type="button"
        className={styles.enlarge}
        aria-haspopup="dialog"
        aria-label={`View full-size image: ${alt}`}
        onClick={() => setOpen(true)}
      >
        <FadeImage
          src={src}
          alt={alt}
          width={width}
          height={height}
          style={{ aspectRatio: `${width} / ${height}` }}
          sizes="(max-width: 710px) 90vw, 664px"
        />
      </button>
      <MediaViewer label={alt} open={open} onClose={() => setOpen(false)}>
        <FadeImage
          src={fullSrc}
          alt={alt}
          width={width}
          height={height}
          style={viewerSize(width, height)}
          unoptimized
          loading="eager"
        />
      </MediaViewer>
    </figure>
  );
}

type VideoExpandProps = {
  video: RefObject<HTMLVideoElement | null>;
  label: string;
  hasControls?: boolean;
};

function restorePlayback(video: HTMLVideoElement, position: number | undefined, playing: boolean) {
  if (position !== undefined) video.currentTime = position;
  if (playing) void video.play().catch(() => {});
}

// Use a separate expand button on videos with native playback controls.
export function VideoExpand({ video, label, hasControls }: VideoExpandProps) {
  const [expanded, setExpanded] = useState<{
    src: string;
    poster: string;
    width: number;
    height: number;
    time: number;
    playing: boolean;
  } | null>(null);

  function open() {
    const inline = video.current;
    if (!inline) return;
    setExpanded({
      src: inline.currentSrc || inline.src,
      poster: inline.poster,
      width: inline.width,
      height: inline.height,
      time: inline.currentTime,
      playing: !inline.paused,
    });
    inline.pause();
  }

  function close(position?: number) {
    const inline = video.current;
    if (inline && expanded) restorePlayback(inline, position, expanded.playing);
    setExpanded(null);
  }

  return (
    <>
      <button
        type="button"
        className={hasControls ? styles.expandControl : styles.expandClip}
        aria-label={`Expand video: ${label}`}
        aria-haspopup="dialog"
        onClick={open}
      >
        {hasControls && (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        )}
      </button>
      <MediaViewer label={label} open={expanded !== null} onClose={close}>
        {expanded && (
          <FadeVideo
            eager
            aria-label={label}
            src={expanded.src}
            poster={expanded.poster || undefined}
            width={expanded.width}
            height={expanded.height}
            style={viewerSize(expanded.width, expanded.height)}
            controls
            loop
            muted
            playsInline
            autoPlay={expanded.playing}
            onLoadedMetadata={(event) => { event.currentTarget.currentTime = expanded.time; }}
          />
        )}
      </MediaViewer>
    </>
  );
}

export function CaseStudyVideo({ src, label, width, height }: {
  src: string;
  label: string;
  width: number;
  height: number;
}) {
  const video = useRef<HTMLVideoElement>(null);
  return (
    <figure className={styles.overview}>
      <FadeVideo
        eager
        ref={video}
        width={width}
        height={height}
        aria-label={label}
        autoPlay
        loop
        muted
        playsInline
        controls
        src={src}
      >
        <a href={src}>Watch {label}</a>
      </FadeVideo>
      <VideoExpand video={video} label={label} hasControls />
    </figure>
  );
}
