import type { Metadata } from "next";
import { FadePage } from "../components/fade-page";
import { SiteHeader } from "../components/site-navigation";
import { WaveGame } from "../components/wave/wave-game";
import { noIndexRobots, siteConfig } from "../seo";
import styles from "./wave.module.css";

const title = "Wave | Zayne Dockery";
const description = "A darting arrow travels through a deadly corridor.";
const image = {
  url: "/images/wave-og.png",
  width: 1200,
  height: 630,
  alt: "A wave climbing through tight switchbacks on Hard difficulty.",
};

export const metadata: Metadata = {
  title: "Wave",
  description,
  robots: noIndexRobots,
  openGraph: {
    type: "website",
    url: "/wave",
    siteName: siteConfig.siteName,
    title,
    description,
    images: [image],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function WavePage() {
  return (
    <FadePage className={`portfolio fade-group ${styles.focus}`}>
      <SiteHeader />
      <h1 className="sr-only">Wave</h1>
      <WaveGame focused />
    </FadePage>
  );
}
