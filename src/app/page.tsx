import type { Metadata } from "next";
import Image from "next/image";
import { ProjectLink } from "@/components/project-link";
import { featuredProjects } from "@/lib/projects";

const title = "Jaden Watson | Developer Portfolio";
const description =
  "CS senior at CSU Chico. I build web, mobile, and desktop apps, including Night Owl, Callie AI, and Yap.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    title,
    description,
    url: "/",
  },
};

function Project({ id }: { id: keyof typeof featuredProjects }) {
  const project = featuredProjects[id];
  const { name, url, image } = project;
  // Only the library name is long enough to need a line break on phones.
  const label = id === "cottonwood" ? name.split(" ")[0] : name;
  return (
    <ProjectLink
      href={url}
      image={image}
      className="tagline-link"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="tagline-nowrap">
        {"icon" in project && (
          <Image
            src={project.icon}
            alt=""
            width={28}
            height={28}
            className={
              id === "cottonwood" ? "project-icon tree-icon" : "project-icon"
            }
          />
        )}
        {label}
      </span>
      {name.slice(label.length)}
    </ProjectLink>
  );
}

export default function Home() {
  return (
    <div className="tagline">
      <p>
        CS senior at{" "}
        <span className="tagline-nowrap">
          <Image
            src="/csu-chico-emblem.webp"
            alt="California State University, Chico"
            width={132}
            height={132}
            className="tagline-emblem"
          />{" "}
          CSU Chico.
        </span>{" "}
        <span className="text-muted">
          I build web, mobile, and desktop apps, mostly in TypeScript, Python,
          and Swift.
        </span>
      </p>
      <p className="text-muted">
        I started <Project id="night-owl" />, where I build AI receptionists
        that answer calls and book jobs for local businesses. I also rebuilt the{" "}
        <Project id="cottonwood" /> website so staff can post news and events
        just by asking ChatGPT.
      </p>
      <p className="text-muted">
        A classmate and I built <Project id="callie-ai" /> to turn a week of
        meals into one shopping list and a step-by-step cooking plan. I also
        made <Project id="yap" />, an open-source dictation app for Mac and
        Windows.
      </p>
      <p className="text-muted">
        I graduate in December 2026 and I&apos;m looking for a full-time
        software engineering role. If you&apos;re hiring,{" "}
        <a href="mailto:jadenwatsond@gmail.com" className="tagline-link">
          let&apos;s talk
        </a>
        .
      </p>
    </div>
  );
}
