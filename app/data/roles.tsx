import Link from "next/link";
import projectLeadPhoto from "../../public/images/roles/project-lead.png";
import type { TimelineItem } from "./work";

function bullets(...items: string[]) {
  return (
    <ul>
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

function gallery(label: string, prefix: string, count: number, firstPhoto = 1) {
  return {
    label,
    intervalMs: 4000,
    slides: Array.from({ length: count }, (_, index) => ({
      alt: `${label}, photo ${index + 1} of ${count}`,
      src: `/images/roles/${prefix}${firstPhoto + index}.webp`,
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
const hypercomplex = {
  title: "hypercomplex",
  logo: "hypercomplex",
  url: "https://www.linkedin.com/company/hypercomplex/",
};

export const experience: TimelineItem[] = [
  {
    ...bny,
    id: "bny",
    label: "Incoming Software Engineer Intern",
    detail: "Summer 2027",
    details: {
      description: "Accepted return offer for 2027 Summer Internship Program - Engineering (Developer)",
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
      description: bullets(
        "Bringing Figma education and accessibility to UCF students",
        "Organizing and hosting workshops, events, and hackathon sponsorship initiatives that help 400+ students learn Figma, sharpen design and prototyping skills, and collaborate on creative, portfolio-ready projects",
        "Collaborating with Figma’s Education and Product teams on unreleased features and roadmap sessions",
        "Member of the Figma Campus Leader inaugural cohort for UCF",
      ),
    },
  },
  {
    ...bny,
    id: "bny-2026",
    label: "Software Engineer Intern",
    detail: "Jul. – Dec. 2026",
    details: {
      carousel: gallery("Bank of New York internship", "bny", 5),
      description: bullets(
        "Conducted incident-response as the Security/Production Services Lead of project team via Microsoft Entra ID, ensured zero downtime and end-to-end infrastructure protection for application during production",
        "Built infrastructure for a full-stack banking technology solution, applied DevOps practices, and database systems across a collaborative, semester-long project with industry mentors",
        "Collaborated with BNY mentors and team of 5 engineers for applied financial technology solutions",
      ),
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
      description: bullets(
        "Offering guidance to new members for web dev, Figma, and student involvement in extracurriculars",
        "Knight Hacks Kickstart Mentorship Program 2026",
      ),
    },
  },
  {
    id: "kdi",
    title: "Knights Design Interactive",
    logo: "kdi",
    url: "https://www.instagram.com/kdi.club/",
    label: "Web Team",
    detail: "Aug. 2026 – Present",
    details: {
      thumbnail: { src: "/images/roles/kdi1.webp", alt: "Knights Design Interactive" },
      description: bullets(
        "Architecting prototypes for club website in collaboration with a team of 6 developers and designers",
        "Converting high-fidelity prototypes to responsive Next.js websites for desktop and mobile",
        "Member of the Founding Web Dev Team in KDI’s inaugural cohort",
      ),
    },
  },
  {
    ...knightHacks,
    id: "project-lead",
    label: "Project Lead",
    detail: "Feb. – Apr. 2026",
    details: {
      thumbnail: {
        src: projectLeadPhoto,
        alt: "The Knight Hacks team presenting Vigil SIEM on two laptops",
      },
      description: (
        <>
          {bullets(
            "Architected a local SIEM (Security Information & Event Management) dashboard platform, processing real-time events from integrated applications via API-authenticated endpoints",
            "Led testing for SIEM's connectivity via localtunnel & middleware proxy APIs to deployed websites",
            "Assisted in front-end development for dummy website for demonstrations of the SIEM",
          )}
          <Link href="/works#vigil">Vigil SIEM</Link>
        </>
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
      carousel: gallery("Knight Hacks", "knighthacks", 4, 2),
      description: bullets(
        "Coordinating with Outreach Team members to organize team operations",
        "Attending student organization/ university tabling events to promote Knight Hacks to new audiences",
        "Creating media promotional material for Knight Hacks to encourage new members to join",
      ),
    },
  },
  {
    ...hypercomplex,
    id: "h-qa-tester",
    label: "QA Tester",
    detail: "May 2025 - Present",
    details: {
      description: bullets(
        "Conducting early testing for future gaming experience",
      ),
    },
  },
  {
    ...moonstone,
    id: "contributor",
    label: "Contributor",
    detail: "May 2023",
    details: {
      carousel: gallery("Moonstone Games", "moonstone", 4),
      description: bullets("Developed numerous assets for Moonstone Games products"),
    },
  },
  {
    ...moonstone,
    id: "m-qa-tester",
    label: "QA Tester",
    detail: "Oct. 2022 – Nov. 2024",
    details: {
      description: bullets(
        "Conducted bug testing during testing sessions; led to multiple positive improvements in gameplay experience",
        "Coordinated with other QA testers to improve the usability and overall experience, and quality of products",
      ),
    },
  },
];
