"use client";

import Image, { type ImageProps } from "next/image";

export function FadeImage({ alt, className, src, onLoad, onError, ...props }: ImageProps) {
  const url = typeof src === "string" ? src : "default" in src ? src.default.src : src.src;
  return (
    <Image
      key={url}
      {...props}
      src={src}
      alt={alt}
      className={`reveal-media ${className ?? ""}`}
      onLoad={(event) => {
        // Next calls onLoad after decoding, including for cached images.
        event.currentTarget.dataset.ready = "true";
        onLoad?.(event);
      }}
      onError={(event) => {
        event.currentTarget.dataset.ready = "error";
        onError?.(event);
      }}
    />
  );
}
