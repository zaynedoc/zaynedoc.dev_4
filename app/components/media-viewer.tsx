"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./media-viewer.module.css";

// Keep the frame at its final size even before the browser knows the source dimensions.
export function viewerSize(width: number, height: number) {
  return {
    width: `min(${width}px, 92vw, (100dvh - 7rem) * ${width} / ${height})`,
    aspectRatio: `${width} / ${height}`,
  };
}

type MediaViewerProps = {
  label: string;
  open: boolean;
  onClose: (position?: number) => void;
  children: ReactNode;
};

export function MediaViewer({ label, open, onClose, children }: MediaViewerProps) {
  const viewer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) viewer.current?.showModal();
  }, [open]);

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
    <dialog
      ref={viewer}
      className={`${styles.viewer} media-frame`}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        void closeViewer();
      }}
      onClose={(event) => {
        // Stop buffering even when the clip hasn't started yet.
        const video = event.currentTarget.querySelector("video");
        const position = video?.readyState ? video.currentTime : undefined;
        if (video) {
          video.removeAttribute("src");
          video.load();
        }
        onClose(position);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) void closeViewer();
      }}
    >
      <button type="button" aria-label="Close viewer" className={styles.close} onClick={closeViewer}>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 5 14 14M5 19 19 5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </button>
      {open && children}
    </dialog>
  );
}
