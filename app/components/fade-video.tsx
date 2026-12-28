"use client";

import {
  useEffect,
  useRef,
  useState,
  type RefObject,
  type VideoHTMLAttributes,
} from "react";
import { useReducedMotion } from "./use-reduced-motion";

export function FadeVideo({
  autoPlay,
  className,
  eager = false,
  muted = true,
  onLoadedData,
  onCanPlay,
  onError,
  preload = "auto",
  ref,
  src,
  ...props
}: VideoHTMLAttributes<HTMLVideoElement> & {
  src: string;
  eager?: boolean;
  ref?: RefObject<HTMLVideoElement | null>;
}) {
  const reducedMotion = useReducedMotion();
  const [wasVisible, setWasVisible] = useState(false);
  const shouldLoad = eager || wasVisible;
  const localRef = useRef<HTMLVideoElement>(null);
  const videoRef = ref ?? localRef;

  useEffect(() => {
    // A cached first frame can arrive before React attaches the event handlers.
    const video = videoRef.current;
    if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      video.dataset.ready = "true";
    }
  }, [videoRef, src, shouldLoad]);

  useEffect(() => {
    if (eager) return;
    const video = videoRef.current;

    if (!video || typeof IntersectionObserver === "undefined") {
      setWasVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWasVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );

    observer.observe(video);

    return () => observer.disconnect();
  }, [eager, videoRef]);

  return (
    <video
      key={src}
      {...props}
      autoPlay={autoPlay && !reducedMotion}
      className={`reveal-media ${className ?? ""}`}
      muted={muted}
      onLoadedData={(event) => {
        event.currentTarget.dataset.ready = "true";
        onLoadedData?.(event);
      }}
      onCanPlay={(event) => {
        event.currentTarget.dataset.ready = "true";
        onCanPlay?.(event);
      }}
      onError={(event) => {
        event.currentTarget.dataset.ready = "error";
        onError?.(event);
      }}
      preload={shouldLoad ? preload : "none"}
      ref={videoRef}
      src={shouldLoad ? src : undefined}
    />
  );
}
