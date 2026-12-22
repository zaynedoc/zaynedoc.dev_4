"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Carousel } from "../components/carousel";
import { FadeImage } from "../components/fade-image";
import { FadeVideo } from "../components/fade-video";
import { useReducedMotion } from "../components/use-reduced-motion";
import type { GalleryItem } from "./media";
import styles from "./media-gallery.module.css";

type GalleryProps = {
  children: ReactNode;
  label: string;
  items: readonly GalleryItem[];
};

function ClipPreview({ src }: { src: string }) {
  const frame = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!frame.current || connection?.saveData || !window.IntersectionObserver) return;

    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.intersectionRatio >= 0.5);
    }, { threshold: 0.5 });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={frame} className={styles.preview} aria-hidden="true">
      {visible && !reducedMotion && (
        <video
          autoPlay
          muted
          playsInline
          loop
          src={src}
          onPlaying={(event) => { event.currentTarget.classList.add(styles.playing); }}
        />
      )}
    </span>
  );
}

export function MediaGallery({ children, label, items }: GalleryProps) {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);

  if (!items.length) return null;

  const previewSrc = items[active].previewSrc;

  async function closeViewer() {
    const dialog = viewer.current;
    if (!dialog?.open || dialog.hasAttribute("data-closing")) return;

    // Keep the current frame and backdrop mounted until the exit finishes.
    dialog.querySelector("video")?.pause();
    dialog.setAttribute("data-closing", "");
    await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
    dialog.close();
    dialog.removeAttribute("data-closing");
  }

  return (
    <>
      <Carousel
        label={label}
        itemName={items[0].videoSrc ? "clip" : "photo"}
        slides={items}
        activeIndex={active}
        activePreview={!selected && previewSrc && <ClipPreview src={previewSrc} />}
        onChange={setActive}
        onOpen={() => {
          setSelected(items[active]);
          viewer.current?.showModal();
        }}
      >
        {children}
      </Carousel>
      <dialog
        ref={viewer}
        className={`${styles.viewer} media-frame`}
        aria-label={selected?.label ?? items[active].label}
        onCancel={(event) => {
          event.preventDefault();
          void closeViewer();
        }}
        onClose={(event) => {
          // Stop buffering immediately, even when the clip hasn't started yet.
          const video = event.currentTarget.querySelector("video");
          if (video) {
            video.removeAttribute("src");
            video.load();
          }
          setSelected(null);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) void closeViewer();
        }}
      >
        <button
          type="button"
          aria-label="Close viewer"
          className={styles.close}
          onClick={closeViewer}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m5 5 14 14M5 19 19 5" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </button>
        {selected && (selected.videoSrc ? (
          <FadeVideo
            aria-label={selected.label}
            autoPlay
            controls
            playsInline
            poster={selected.src}
            src={selected.videoSrc}
          />
        ) : (
          <FadeImage
            alt={selected.label}
            src={selected.src}
            width={selected.portrait ? 1200 : 1600}
            height={selected.portrait ? 1600 : 1200}
            sizes="92vw"
            loading="eager"
          />
        ))}
      </dialog>
    </>
  );
}
