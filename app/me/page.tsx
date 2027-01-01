import Link from "next/link";
import { AlbumCollection } from "../components/album-collection";
import { FadePage } from "../components/fade-page";
import { SiteFooter, SiteHeader } from "../components/site-navigation";
import { albums } from "../data/albums";
import { carPhotos, geometryDashClips } from "./media";
import { MediaGallery } from "./media-gallery";
import { Workflow } from "./workflow";

export default function MePage() {
  return (
    <FadePage>
      <SiteHeader />
      <section className="about-heading fade-group" aria-labelledby="who-heading">
        <h1 id="who-heading">About Zayne Dockery</h1>
        <div className="about-copy fade-group">
          <p>Self-proclaimed “buff wasian dev.” You’ll find me around the UCF area. I’m known to hang out at <Link href="/roles#knight-hacks">Knight Hacks</Link> often.</p>
        </div>
        <Workflow />
      </section>

      <section className="portfolio-section" aria-labelledby="genesis-heading">
        <MediaGallery label="Photos of Zayne’s Genesis Coupe" items={carPhotos}>
          <header className="about-heading fade-group">
            <h2 id="genesis-heading">My Genesis Coupe</h2>
            <div className="about-copy">
              <p>
                Here’s some cool photos of my car,
                2014 Hyundai Genesis Coupe 2.0T Premium,
                or “Genny” for short lol.
              </p>
            </div>
          </header>
        </MediaGallery>
      </section>

      <section className="portfolio-section" aria-labelledby="albums-heading">
        <AlbumCollection albums={albums}>
          <header className="about-heading fade-group">
            <h2 id="albums-heading">Collecting CD Albums</h2>
            <div className="about-copy">
              <p>Here’s a snippet of my <Link href="/library" prefetch={false}>CD album collection</Link>.
              I&apos;ve been collecting since 2022, and buy most of my albums second-hand.
              </p>
            </div>
          </header>
        </AlbumCollection>
      </section>

      <section className="portfolio-section" id="geometry-dash" aria-labelledby="geometry-dash-heading">
        <MediaGallery label="Geometry Dash clips" items={geometryDashClips}>
          <header className="about-heading fade-group">
            <h2 id="geometry-dash-heading">Geometry Dash</h2>
            <div className="about-copy">
              <p>
                I&apos;ve been playing since around 2015. I owe my passion for design to this game.
                Here&apos;s a few maps that I&apos;ve made throughout the years!
              </p>
            </div>
          </header>
        </MediaGallery>
      </section>

      <SiteFooter />
    </FadePage>
  );
}
