import type { ImageProps } from "next/image";
import type { ReactNode } from "react";
import type { ProjectCarouselSlide } from "../components/project-carousel";

export type TimelineItem = {
  id: string;
  title: string;
  label: string;
  detail: string;
  url: string;
  urlExternal?: boolean;
  logo?: string;
  compactTitle?: boolean;
  details: {
    carousel?: {
      intervalMs?: number;
      label: string;
      slides: ProjectCarouselSlide[];
    };
    description: ReactNode;
    thumbnail?: Pick<ImageProps, "src" | "alt">;
    videoSrc?: string;
  };
};

// /works renders projects in array order. The first four also appear on the homepage.
export const projects: TimelineItem[] = [
  {
    id: "wmpl-wrap",
    title: "WMPL Wrap",
    details: {
      description:
        "A local listening-history companion for Windows Media Player Legacy. It captures read-only library snapshots and turns cumulative play counts into reports for top songs, albums, artists, and recent listening changes.",
      videoSrc: "/videos/projects/wmpl-wrap.mp4",
    },
    label: "Logistics tracker for WMP Legacy",
    detail: "C#, PowerShell, Azure (Artifact Signing), Discord RPC",
    url: "https://github.com/zaynedoc/WMPL-Wrap",
  },
  {
    id: "fleurish",
    title: "Fleurish",
    details: {
      description:
        "A team-built mobile experience created for Bloom Knights 2026. I collaborated through Agile Scrum and implemented donation flows using secure Venmo and Cash App payment links.",
      videoSrc: "/videos/projects/fleurish.mp4",
    },
    label: "Knight Hacks' Bloom Knights 2026",
    detail: "React Native, Expo Go, Supabase, Postgres",
    url: "https://github.com/Kevinli7673/Fleurish",
  },
  {
    id: "vigil",
    title: "Vigil SIEM",
    details: {
      description:
        "An open-source, deployable SIEM with real-time threat detection, Sigma rule support, MITRE ATT&CK mapping, and an AI voice assistant that summarizes security posture and recommends remediation actions.",
      videoSrc: "/videos/projects/vigil.mp4",
    },
    label: "Knight Hacks’ Project Launch 2026",
    detail: "Next.js, TypeScript, Python, FastAPI, SQLite",
    url: "https://github.com/project-vigil-knighthacks/vigil",
  },
  {
    id: "crisis-net",
    title: "Crisis-Net.tech",
    details: {
      description:
        "A real-time disaster-response dashboard that serves National Weather Service alerts through a multi-agent system of Google ADK agents and a FastAPI backend. The project won HackUSF 2026’s Best Use of .Tech award.",
      videoSrc: "/videos/projects/crisis-net.mp4",
    },
    label: "Winner at HackUSF 2026",
    detail: "Next.js, FastAPI, Google ADK, Gemini, Vercel",
    url: "https://github.com/hackusf-2026-crisis-net/crisis-net",
  },
  {
    id: "impacthub",
    title: "ImpactHub",
    details: {
      description:
        "A workout-tracking web app shaped around the training information I value as a lifter, with focused logging and progress-tracking workflows.",
      videoSrc: "/videos/projects/impacthub.mp4",
    },
    label: "A workout tracker WebApp",
    detail: "Next.js, TypeScript, Tailwind CSS, PostgreSQL",
    url: "https://github.com/zaynedoc/impacthub",
  },
  {
    id: "legacy-portfolio",
    title: "Legacy Portfolio Website",
    details: {
      description:
        "My first portfolio iteration, which was my major introductory learning block towards learning most things Azure when it came to resource groups, SQL, and containers.",
      videoSrc: "/videos/projects/legacyPortfolio.mp4",
    },
    label: "My first portfolio website",
    detail: "ASP.NET Core, Razor Pages, Azure Web Services",
    url: "https://github.com/zaynedoc/portfolio-archive1",
  },
  {
    id: "masters-degree-of-time",
    title: "Master's Degree of Time",
    details: {
      description:
        "A game I made before my freshman year of UCF; one brick is placed onto a baseplate everyday, until summer of 2030. The end result will be a fully constructed house.",
      videoSrc: "/videos/projects/robloxGame.mp4",
    },
    label: "Time capsule game for 2024 to 2030",
    detail: "Roblox Studio, Lua",
    url: "https://www.roblox.com/games/17610203181/Masters-Degree-of-Time",
  },
];

// EDIT FEATURED PAGES HERE: add/remove entries or move them to change display order.
// Uses the same TimelineItem fields and WorkTimeline layout as projects above.
// Update title, label, detail, details.description, and url here; keep urlExternal: false
// for pages on this site. Image paths are relative to public/.
// Replace details.thumbnail.src/alt for static previews, carousel.slides for
// slideshows, or videoSrc for demos. Display priority: carousel, video, thumbnail.
export const pages: TimelineItem[] = [
  {
    id: "portfolio-v2",
    title: "Portfolio v2",
    details: {
      carousel: {
        intervalMs: 4000,
        label: "Portfolio v2 screenshots",
        slides: [
          {
            alt: "Portfolio v2 landing page with lavender artwork and oversized name lettering",
            src: "/images/projects/portfolio-v2/landing.png",
          },
          {
            alt: "Portfolio v2 work page with experience and project sections",
            src: "/images/projects/portfolio-v2/work.png",
          },
          {
            alt: "Portfolio v2 about page with personal interests and music sections",
            src: "/images/projects/portfolio-v2/about.png",
          },
        ],
      },
      description:
        "The first iteration of my portfolio to be designed with Figma. Although it was my favorite design of all iterations, the Next.js implementation was poorly executed and very unoptimized.",
    },
    label: "August 2026",
    detail: "Next.js, React, TypeScript, CSS Modules, Three.js",
    url: "/works/portfolio-v2",
    urlExternal: false,
  },
  {
    id: "library",
    title: "WMPL Library",
    details: {
      description:
        "My physical music collection, with album and track listings, favorites, and listening counts from Windows Media Player Legacy.",
      thumbnail: {
        alt: "Album artwork from my listening history",
        src: "/images/library-og.png",
      },
    },
    label: "My music collection & listening history",
    detail: "Next.js, TypeScript, WMPL Wrap",
    url: "/library",
    urlExternal: false,
  },
  {
    id: "1118",
    title: "1118",
    details: {
      description:
        "I got bored one day and made a Yume Nikki-inspired walking simulator game, just to try out web-game dev. No mobile support yet. Warning: insufficient mobile compatibility.",
      videoSrc: "/videos/projects/1118.mp4",
    },
    label: "Yume Nikki-inspired web game",
    detail: "Next.js, TypeScript, Tailwind CSS",
    url: "/works/portfolio-v2/1118",
    urlExternal: false,
  },
  {
    id: "szg",
    title: "SZG",
    details: {
      description:
        "Super Zayne Galaxy: inspired by Super Mario Galaxy. Warning: insufficient mobile compatibility.",
      // Placeholder preview reusing the existing SZG social image.
      thumbnail: {
        alt: "Super Zayne Website logo above a planet with a comet passing by",
        src: "/og/szg.jpg",
      },
    },
    label: "Super Zayne Galaxy",
    detail: "Next.js, React Three Fiber, Three.js",
    url: "/works/portfolio-v2/szg",
    urlExternal: false,
  },
];
