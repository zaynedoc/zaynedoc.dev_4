import type { Metadata } from "next";
import { noIndexRobots, siteConfig } from "@/app/seo";

const title = "1118 | Zayne Dockery";
const description = "";
const image = {
  url: "/og/1118.png",
  width: 384,
  height: 288,
  alt: "A character at a rainy city intersection in 1118.",
};

export const metadata: Metadata = {
  title: "1118",
  description,
  robots: noIndexRobots,
  openGraph: {
    type: "website",
    url: "/works/1118",
    siteName: siteConfig.siteName,
    title,
    description,
    images: [image],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
