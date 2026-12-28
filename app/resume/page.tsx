import type { Metadata } from "next";
import { FadePage } from "../components/fade-page";
import { SiteHeader } from "../components/site-navigation";
import { noIndexRobots } from "../seo";

const resumePath = "/Zayne_Dockery_Resume.pdf";

export const metadata: Metadata = {
  title: {
    absolute: "Resume | Zayne Dockery",
  },
  description: "Resume for Zayne Dockery.",
  robots: noIndexRobots,
};

export default function ResumePage() {
  return (
    <FadePage className="portfolio resume-page fade-group">
      <SiteHeader />
      <div className="resume-toolbar">
        <a href={resumePath} target="_blank" rel="noopener noreferrer">
          Open PDF
        </a>
        <a download href={resumePath}>
          Download
        </a>
      </div>

      <object
        aria-label="Zayne Dockery resume"
        className="resume-document"
        data={resumePath}
        type="application/pdf"
      >
        <section className="resume-fallback">
          <h1>Zayne Dockery&apos;s resume</h1>
          <p>
            Your browser cannot display this PDF. <a href={resumePath}>Open the resume</a> instead.
          </p>
        </section>
      </object>
    </FadePage>
  );
}
