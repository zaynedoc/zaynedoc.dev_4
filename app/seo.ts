import type { Metadata } from "next";

export const caseStudySize = { width: 1200, height: 630 };

function caseStudy(slug: string, name: string, description: string, cover: {
  tagline: string;
  screenshot: string;
  alt: string;
}) {
  return {
    path: `/works/${slug}`,
    title: `${name} — Case Study by Zayne Dockery`,
    description,
    cover: { ...cover, name, file: `${slug}.png` },
  };
}

export const siteConfig = {
  name: "Zayne Dockery",
  siteName: "zaynedoc.dev",
  url: "https://zaynedoc.dev",
  defaultDescription:
    "Zayne Dockery’s full-stack engineering and cloud infrastructure projects, experience, and student leadership at UCF.",
  socialImage: {
    path: "/images/social-thumbnail.png?v=5050611bdb",
    width: 1200,
    height: 630,
    alt: "Zayne Dockery’s portfolio with his engineering experience, recent projects, and contact links.",
  },
  pages: {
    home: {
      path: "/",
      title: "Zayne Dockery: Portfolio",
      description:
        "Zayne Dockery’s full-stack engineering and cloud infrastructure projects, experience, and student leadership at UCF.",
    },
    roles: {
      path: "/roles",
      title: "Experience of Zayne Dockery",
      description:
        "Software engineering experience and community roles held by Zayne Dockery at BNY, Figma, and UCF.",
    },
    works: {
      path: "/works",
      title: "Projects of Zayne Dockery",
      description:
        "Selected projects by Zayne Dockery across UX/UI, software development, DevOps, and application security.",
    },
    me: {
      path: "/me",
      title: "About Zayne Dockery",
      description:
        "Learn more about Zayne Dockery, his interests, Genesis Coupe, and CD album collection.",
    },
    opacity: caseStudy(
      "opacity",
      "Opacity",
      "How I replaced Windows Media Player Legacy and WMPL Wrap with Opacity, a Windows app for ripping CDs, tagging music, and tracking every listen.",
      {
        tagline: "A local music player for CD collectors.",
        screenshot: "opacity/study_queue.png",
        alt: "Opacity case study by Zayne Dockery. The desktop player shows album artwork, playback controls, and the queue.",
      },
    ),
  },
  socialLinks: {
    github: "https://github.com/zaynedoc",
    figma: "https://www.figma.com/@zaynedoc",
    linkedin: "https://www.linkedin.com/in/zaynedoc/",
  },
} as const;

export type PageName = keyof typeof siteConfig.pages;

export const caseStudyCovers = Object.values(siteConfig.pages).flatMap(
  (page) => "cover" in page ? [page.cover] : [],
);

export function pageTitle(page: PageName) {
  return siteConfig.pages[page].title;
}

export const indexableRobots = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large" as const,
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

export const noIndexRobots = {
  index: false,
  follow: false,
  googleBot: {
    index: false,
    follow: false,
  },
};

export function createPageMetadata(page: PageName): Metadata {
  const pageConfig = siteConfig.pages[page];
  const title = pageTitle(page);
  const isStudy = "cover" in pageConfig;
  const image = isStudy
    ? { url: `/og/case-studies/${pageConfig.cover.file}`, ...caseStudySize, alt: pageConfig.cover.alt }
    : {
        url: siteConfig.socialImage.path,
        width: siteConfig.socialImage.width,
        height: siteConfig.socialImage.height,
        alt: siteConfig.socialImage.alt,
      };

  return {
    title: {
      absolute: title,
    },
    description: pageConfig.description,
    alternates: {
      canonical: pageConfig.path,
    },
    robots: indexableRobots,
    openGraph: {
      type: isStudy ? "article" : "website",
      locale: "en_US",
      url: pageConfig.path,
      siteName: siteConfig.siteName,
      title,
      description: pageConfig.description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: pageConfig.description,
      images: [image],
    },
  };
}

export const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    url: siteConfig.url,
    sameAs: Object.values(siteConfig.socialLinks),
    knowsAbout: [
      "Software development",
      "Cloud infrastructure",
      "UX/UI design",
      "DevOps",
      "Application security",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.siteName,
    url: siteConfig.url,
    description: siteConfig.defaultDescription,
    inLanguage: "en-US",
  },
];
