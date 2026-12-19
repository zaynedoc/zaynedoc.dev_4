import type { TimelineItem } from "./work";

function gallery(label: string, prefix: string, count: number) {
  return {
    label,
    intervalMs: 4000,
    slides: Array.from({ length: count }, (_, index) => ({
      alt: `${label}, photo ${index + 1} of ${count}`,
      src: `/images/roles/${prefix}${index + 1}.webp`,
    })),
  };
}

const bny = { title: "BNY", logo: "bny", url: "https://www.bny.com/" };
const knightHacks = {
  title: "Knight Hacks",
  logo: "knight-hacks",
  url: "https://club.knighthacks.org/",
};
const moonstone = {
  title: "Moonstone Games",
  logo: "moonstone",
  url: "https://www.linkedin.com/company/moonstonegames/",
  compactTitle: true,
};

export const experience: TimelineItem[] = [
  {
    ...bny,
    id: "bny",
    label: "Incoming Software Engineer Intern",
    detail: "Summer 2027",
    details: {
      description: "I’ll be joining the Bank of New York as a software engineering intern in summer 2027.",
    },
  },
  {
    id: "figma",
    title: "Figma",
    logo: "figma",
    url: "https://www.figma.com/",
    label: "Campus Leader",
    detail: "Aug. 2026 – Present",
    details: {
      carousel: gallery("Figma Campus Leader", "figma", 5),
      description:
        "Organizing and hosting workshops, events, and hackathon sponsorship initiatives that help 400+ students learn Figma, sharpen design and prototyping skills, and collaborate on creative, portfolio-ready projects!",
    },
  },
  {
    ...bny,
    id: "bny-2026",
    label: "Software Engineer Intern",
    detail: "Jul. – Dec. 2026",
    details: {
      carousel: gallery("Bank of New York internship", "bny", 5),
      description:
        "Built a banking technology solution, applying DevOps practices, infrastructure fundamentals, and database systems across a collaborative, semester-long project with industry mentors.",
    },
  },
];

export const extracurricular: TimelineItem[] = [
  {
    ...knightHacks,
    id: "knight-hacks",
    label: "Mentor",
    detail: "Aug. – Dec. 2026",
    details: {
      carousel: gallery("Knight Hacks", "knighthacks", 5),
      description: "Guided mentees in web development, Figma, and getting involved in extracurriculars.",
    },
  },
  {
    id: "kdi",
    title: "Knights Design Interactive",
    logo: "kdi",
    url: "https://www.instagram.com/kdi.club/",
    label: "Developer",
    detail: "Aug. 2026 – Present",
    details: {
      thumbnail: { src: "/images/roles/kdi1.webp", alt: "Knights Design Interactive" },
      description: "Turning high-fidelity prototypes into responsive Next.js pages for the club website!",
    },
  },
  {
    ...knightHacks,
    id: "project-lead",
    label: "Project Lead",
    detail: "Feb. – Apr. 2026",
    details: {
      thumbnail: {
        src: "/images/roles/project-lead.png",
        alt: "The Knight Hacks project team together at the waterfront",
      },
      description: (
        <ul>
          <li>
            Architected a local <strong>SIEM</strong> (Security Information &amp; Event
            Management) dashboard platform, processing <strong>real-time</strong> events
            from integrated applications via API-authenticated endpoints
          </li>
          <li>
            Led testing for SIEM&apos;s connectivity via localtunnel &amp; <strong>middleware</strong> proxy
            APIs to deployed websites
          </li>
          <li>
            Assisted in front-end development for dummy website for demonstrations of the SIEM
          </li>
        </ul>
      ),
    },
  },
  {
    ...knightHacks,
    id: "outreach",
    compactTitle: true,
    label: "Outreach Team",
    detail: "Jan. 2026 – Present",
    details: {
      carousel: gallery("Knight Hacks", "knighthacks", 5),
      description: "Coordinating with Outreach Team members to organize promotional material for our student club.",
    },
  },
  {
    ...moonstone,
    id: "qa-tester",
    label: "QA Tester",
    detail: "Oct. 2022 – Nov. 2024",
    details: {
      carousel: gallery("Moonstone Games", "moonstone", 4),
      description: "Tested the game for bugs and helped improve the gameplay experience.",
    },
  },
  {
    ...moonstone,
    id: "contributor",
    label: "Contributor",
    detail: "May 2023",
    details: {
      carousel: gallery("Moonstone Games", "moonstone", 4),
      description: "Developed logo assets for Moonstone Games.",
    },
  },
];
