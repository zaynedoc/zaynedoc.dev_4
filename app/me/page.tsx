import Link from "next/link";
import { AlbumCollection } from "../components/album-collection";
import { FadeImage } from "../components/fade-image";
import { SiteNavigation } from "../components/site-navigation";
import { albums } from "../data/albums";

export default function MePage() {
  return (
    <main className="portfolio interior" id="top">
      <section className="about-heading" aria-labelledby="who-heading">
        <h1 id="who-heading">About Zayne Dockery</h1>
        <div className="about-copy">
          <p>Self-proclaimed “buff wasian dev.”</p>
          <p>I specialize in UX/UI, DevOps, and AppSec.</p>
          <p>
            You’ll find me around the UCF area.
            <br className="responsive-copy-break" />{" "}
            I’m known to hang out at Knight Hacks often.
          </p>
          <p>
            <a href="https://www.figma.com/@zaynedoc" rel="noreferrer" target="_blank">Figma profile ↗</a>
          </p>
        </div>
      </section>

      <section className="portfolio-section" aria-labelledby="genesis-heading">
        <header className="about-heading">
          <h2 id="genesis-heading">My Genesis Coupe</h2>
          <div className="about-copy">
            <p>
              Here’s some cool photos of my car,
              <br className="responsive-copy-break" />{" "}
              2014 Hyundai Genesis Coupe 2.0T Premium,
              <br className="responsive-copy-break" />{" "}
              or “Genny” for short lol.
            </p>
          </div>
        </header>
        <div className="car-gallery" aria-label="Photos of Zayne's Genesis Coupe">
          <FadeImage
            alt="Silver Genesis Coupe beneath storm clouds"
            height={1500}
            loading="lazy"
            sizes="(max-width: 1024px) 90vw, 920px"
            src="/images/car1.webp"
            width={2000}
          />
          <div className="car-gallery__secondary">
            <FadeImage
              alt="Silver Genesis Coupe parked near UCF"
              height={2000}
              loading="lazy"
              sizes="(max-width: 1024px) 44vw, 452px"
              src="/images/car2.webp"
              width={1500}
            />
            <FadeImage
              alt="Silver Genesis Coupe on a rooftop beneath blue skies"
              height={2000}
              loading="lazy"
              sizes="(max-width: 1024px) 44vw, 452px"
              src="/images/car3.webp"
              width={1500}
            />
          </div>
        </div>
      </section>

      <section className="portfolio-section" aria-labelledby="albums-heading">
        <header className="about-heading">
          <h2 id="albums-heading">Collecting CD Albums</h2>
          <div className="about-copy">
            <p>Here’s a snippet of my <Link href="/library" prefetch={false}>CD album collection</Link>.</p>
          </div>
        </header>

        <AlbumCollection albums={albums} />
      </section>

      <SiteNavigation />
    </main>
  );
}
