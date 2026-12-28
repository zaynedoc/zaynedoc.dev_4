"use client";

import { FadeImage } from "./fade-image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import type { TimelineItem } from "../data/work";
import { ExternalArrow } from "./external-arrow";
import { FadeVideo } from "./fade-video";
import { ProjectCarousel } from "./project-carousel";
import styles from "./work-timeline.module.css";

type WorkTimelineProps = {
  items: TimelineItem[];
  initiallyOpen?: string;
};

export function WorkTimeline({ items, initiallyOpen }: WorkTimelineProps) {
  const list = useRef<HTMLDivElement>(null);

  // Position the linked entry before FadePage measures the visible rows.
  useLayoutEffect(() => {
    let expansion: ResizeObserver | undefined;

    function revealEntry() {
      expansion?.disconnect();
      const entry = document.getElementById(window.location.hash.slice(1));
      if (!(entry instanceof HTMLDetailsElement) || !list.current?.contains(entry)) return;

      entry.open = true;
      entry.scrollIntoView({ block: "start" });

      // Near the page bottom, scrolling is limited until the panel and its media expand.
      const margin = parseFloat(getComputedStyle(entry).scrollMarginTop);
      if (entry.getBoundingClientRect().top <= margin + 1) return;

      let lastScroll = window.scrollY;
      expansion = new ResizeObserver((_, observer) => {
        if (!entry.open || window.scrollY !== lastScroll) {
          observer.disconnect();
          return;
        }
        entry.scrollIntoView({ block: "start" });
        lastScroll = window.scrollY;
        if (entry.getBoundingClientRect().top <= margin + 1) observer.disconnect();
      });
      expansion.observe(entry);
    }

    revealEntry();
    window.addEventListener("hashchange", revealEntry);
    return () => {
      expansion?.disconnect();
      window.removeEventListener("hashchange", revealEntry);
    };
  }, []);

  return (
    <div className={`${styles.list} fade-group`} ref={list}>
      {items.map((item) => (
        <Entry key={item.id} item={item} initiallyOpen={item.id === initiallyOpen} />
      ))}
    </div>
  );
}

function rememberEntry(event: MouseEvent<HTMLDetailsElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.origin !== window.location.origin) return;

  // Save the return anchor before Next pushes the destination, without adding a Back step.
  const hash = `#${event.currentTarget.id}`;
  if (window.location.hash !== hash) window.history.replaceState(null, "", hash);
}

function Entry({ item, initiallyOpen }: { item: TimelineItem; initiallyOpen: boolean }) {
  const { id, title, logo, detail, label, url, caseStudyHref, details } = item;
  const linkedPhoto = logo && details.thumbnail && !details.carousel && !details.videoSrc;
  const summary = useRef<HTMLElement>(null);
  const [mediaMounted, setMediaMounted] = useState(initiallyOpen);

  async function syncMedia(entry: HTMLDetailsElement) {
    if (!entry.open && summary.current) {
      // The summary stays visible even when the browser hides the panel mid-transition.
      const transitions = summary.current.getAnimations();
      await Promise.allSettled(transitions.map((effect) => effect.finished));
    }
    setMediaMounted(entry.open);
  }

  return (
    <details
      id={id}
      className={styles.entry}
      open={initiallyOpen}
      onClickCapture={rememberEntry}
      onToggle={(event) => syncMedia(event.currentTarget)}
    >
      <summary className={styles.summary} ref={summary}>
        {logo && (
          <span className={`${styles.logo} media-frame`}>
            <FadeImage
              alt=""
              data-logo={logo}
              height={48}
              width={48}
              src={`/images/roles/${logo}.png`}
              unoptimized
            />
          </span>
        )}
        <span className={styles.text}>
          <span className={styles.title}>
            <span className={item.compactTitle ? styles.compact : styles.name}>{title}</span>
            <FadeImage src="/images/roles/separate.svg" width={3} height={3} alt="" />
            <span>{label}</span>
          </span>
          <span className={styles.detail}>{detail}</span>
        </span>
        <span className={styles.toggle} aria-hidden="true" />
      </summary>

      <div className={styles.reveal}>
        <div className={styles.panel}>
          {mediaMounted && <Media item={item} />}
          <div className={styles.description}>
            {typeof details.description === "string" ? (
              <p>{details.description}</p>
            ) : details.description}
          </div>
          {caseStudyHref ? (
            <div className={styles.actions}>
              <Link href={caseStudyHref} prefetch={false}>Read case study</Link>
              <a href={url} rel="noreferrer" target="_blank">
                View {title} <ExternalArrow />
              </a>
            </div>
          ) : item.urlExternal === false ? (
            <Link href={url} prefetch={false}>Open {title}</Link>
          ) : !linkedPhoto && (
            <a href={url} rel="noreferrer" target="_blank">
              {logo ? "Visit" : "View"} {title} <ExternalArrow />
            </a>
          )}
        </div>
      </div>
    </details>
  );
}

function Media({ item }: { item: TimelineItem }) {
  const { carousel, videoSrc, thumbnail } = item.details;
  const sizes = "(max-width: 45rem) 90vw, 40rem";
  if (carousel) {
    return <ProjectCarousel {...carousel} sizes={sizes} keyboardNavigation />;
  }
  if (videoSrc) {
    return (
      <div className={`${styles.video} media-frame`}>
        {/* The disclosure already delays mounting until the project is opened. */}
        <FadeVideo
          aria-label={`${item.title} project demonstration`}
          autoPlay
          controls
          eager
          loop
          playsInline
          src={videoSrc}
        />
      </div>
    );
  }
  if (!thumbnail) return null;

  // Static imports carry their own dimensions. Public URL previews use the 16:9 frame.
  const previewSize = typeof thumbnail.src === "string" ? { width: 1920, height: 1080 } : {};
  const image = (
    <FadeImage
      className={styles.thumbnail}
      alt={thumbnail.alt}
      src={thumbnail.src}
      {...previewSize}
      sizes={sizes}
    />
  );

  return item.logo ? (
    <a href={item.url} aria-label={`Visit ${item.title}`} target="_blank" rel="noreferrer">
      {image}
    </a>
  ) : image;
}
