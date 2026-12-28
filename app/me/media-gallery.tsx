"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Carousel } from "../components/carousel";
import { FadeImage } from "../components/fade-image";
import { FadeVideo } from "../components/fade-video";
import { MediaViewer, viewerSize } from "../components/media-viewer";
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
        <FadeVideo
          eager
          autoPlay
          muted
          playsInline
          loop
          src={src}
        />
      )}
    </span>
  );
}

export function MediaGallery({ children, label, items }: GalleryProps) {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  if (!items.length) return null;

  const previewSrc = items[active].previewSrc;

  return (
    <>
      <Carousel
        label={label}
        itemName={items[0].videoSrc ? "clip" : "photo"}
        slides={items}
        activeIndex={active}
        activePreview={!selected && previewSrc && <ClipPreview src={previewSrc} />}
        onChange={setActive}
        onOpen={() => setSelected(items[active])}
      >
        {children}
      </Carousel>
      <MediaViewer
        label={selected?.label ?? items[active].label}
        open={selected !== null}
        onClose={() => setSelected(null)}
      >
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
            style={selected.portrait ? viewerSize(1200, 1600) : viewerSize(1600, 1200)}
            sizes="92vw"
            loading="eager"
          />
        ))}
      </MediaViewer>
    </>
  );
}
