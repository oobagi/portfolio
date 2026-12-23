import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, GitMerge } from "lucide-react";
import { AppIconDemo } from "@/components/demos/app-icon";
import { LiveSite } from "@/components/demos/live-site";
import { NotebookDemo } from "@/components/demos/notebook";
import { YapDemo } from "@/components/demos/yap";
import { Hero } from "@/components/hero";
import { ProjectCaption } from "@/components/project-caption";
import { StarCount } from "@/components/star-count";
import { contributions } from "@/lib/contributions";
import { getProjectStars } from "@/lib/github";
import { otherProjects, projects } from "@/lib/projects";

const title = "Jaden Watson | Product Developer";
const description =
  "I design and build apps for the Mac, the web, and phones, including Night Owl, Yap, and Mixy. Try them right on the page.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/" },
};

export default async function Home() {
  const stars = await getProjectStars();

  return (
    <main>
      <Hero />
      <div className="work" id="work">
        <article className="project project-half">
          <YapDemo />
          <ProjectCaption project={projects.yap} stars={stars} />
        </article>
        <article className="project project-half">
          <NotebookDemo />
          <ProjectCaption project={projects.notebook} stars={stars} />
        </article>

        <article className="project">
          <LiveSite
            name="Night Owl"
            url={projects.nightOwl.url}
            poster="/projects/night-owl-desktop.webp"
            posterPhone="/projects/night-owl-phone.webp"
            height={800}
            heightPhone={640}
          />
          <ProjectCaption project={projects.nightOwl} stars={stars} />
        </article>

        <article className="project project-half">
          <div className="stage callie">
            <Image
              src="/projects/callie-planner.webp"
              alt="Callie's planner: a week of meals from Monday to Sunday, with cook day highlighted"
              width={1440}
              height={1298}
            />
          </div>
          <ProjectCaption project={projects.callie} stars={stars} />
        </article>
        <article className="project project-half">
          <AppIconDemo />
          <ProjectCaption project={projects.appIcon} stars={stars} />
        </article>

        <article className="project">
          <LiveSite
            name="Cottonwood Community Library"
            url={projects.cottonwood.url}
            poster="/projects/cottonwood-desktop.webp"
            posterPhone="/projects/cottonwood-phone.webp"
            height={800}
            heightPhone={640}
          />
          <ProjectCaption project={projects.cottonwood} stars={stars} />
        </article>

        <section className="index">
          <h2>More</h2>
          <ul>
            {otherProjects.map(({ name, detail, url, repo }) => (
              <li key={name}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  <strong>
                    {name} <StarCount count={stars.get(repo) ?? 0} />
                  </strong>
                  <span>{detail}</span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section className="index">
          <h2>Open source</h2>
          <ul>
            {contributions.map(({ repo, url, description }) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  <strong>
                    {repo} <GitMerge size={16} aria-label="Merged" className="merged" />
                  </strong>
                  <span>{description}</span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
