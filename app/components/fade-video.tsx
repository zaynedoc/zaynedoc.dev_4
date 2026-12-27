"use client";

import {
  useEffect,
  useRef,
  useState,
  type VideoHTMLAttributes,
} from "react";
import { useReducedMotion } from "./use-reduced-motion";

export function FadeVideo({
  autoPlay,
  className,
  eager = false,
  muted = true,
  onLoadedData,
  preload = "metadata",
  src,
  ...props
}: VideoHTMLAttributes<HTMLVideoElement> & { eager?: boolean }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const reducedMotion = useReducedMotion();
  const [wasVisible, setWasVisible] = useState(false);
  const shouldLoad = eager || wasVisible;
  const videoRef = useRef<HTMLVideoElement>(null);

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
  }, [eager]);

  return (
    <video
      {...props}
      autoPlay={autoPlay && !reducedMotion}
      className={[
        className,
        "reveal-media",
        isLoaded ? "reveal-media--loaded" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      muted={muted}
      onLoadedData={(event) => {
        setIsLoaded(true);
        onLoadedData?.(event);
      }}
      preload={shouldLoad ? preload : "none"}
      ref={videoRef}
      src={shouldLoad ? src : undefined}
    />
  );
}
