"use client";

import { useState, type ReactNode } from "react";
import type { Album } from "../data/albums";
import { Carousel } from "./carousel";
import { ExternalArrow } from "./external-arrow";

type AlbumCollectionProps = {
  albums: Album[];
  children: ReactNode;
};

function formatListens(listens: number) {
  return `${listens.toLocaleString("en-US")} ${listens === 1 ? "listen" : "listens"}`;
}

function SearchLink({ item }: { item: Pick<Album, "title" | "artist" | "url"> }) {
  return (
    <a
      className="album-info__link"
      href={item.url}
      title={`${item.title} by ${item.artist}`}
      rel="noreferrer"
      target="_blank"
    >
      <span>{item.title}</span>{" "}
      <span className="album-info__artist">by {item.artist}</span>{" "}
      <ExternalArrow />
    </a>
  );
}

export function AlbumCollection({ albums, children }: AlbumCollectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (!albums.length) return null;

  const activeAlbum = albums[activeIndex];

  return (
    <div className="album-showcase">
      <Carousel
        label="Album collection"
        itemName="album"
        slides={albums.map((album) => ({
          label: `${album.title} by ${album.artist}`,
          src: album.coverSrc,
          href: album.url,
        }))}
        activeIndex={activeIndex}
        onChange={setActiveIndex}
      >
        {children}
      </Carousel>

      <dl className="album-info fade-group" aria-live="polite" aria-atomic="true">
        <div>
          <dt>Album</dt>
          <dd className="album-info__value">
            <SearchLink item={activeAlbum} />
          </dd>
          <dd className="album-info__listen-count">{formatListens(activeAlbum.totalListens)}</dd>
        </div>
        <div>
          <dt>Favorite track</dt>
          {activeAlbum.favoriteTrack ? (
            <>
              <dd className="album-info__value">
                <SearchLink item={activeAlbum.favoriteTrack} />
              </dd>
              <dd className="album-info__listen-count">
                {formatListens(activeAlbum.favoriteTrack.listens)}
              </dd>
            </>
          ) : (
            <dd className="album-info__value">No recorded listens yet.</dd>
          )}
        </div>
      </dl>
    </div>
  );
}
