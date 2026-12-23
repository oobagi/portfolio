import type { Metadata } from "next";
import Image from "next/image";
import {
  AppWindow,
  ArrowUpRight,
  Camera,
  MessageCircle,
  type LucideIcon,
} from "lucide-react";
import { getProjectStars } from "@/lib/github";
import { featuredProjects, macApps, sideProjects } from "@/lib/projects";
import { contributions, PR_ICONS } from "@/lib/contributions";
import { CappuccinoPanel } from "@/components/apps/cappuccino";
import { HeadroomPanel } from "@/components/apps/headroom";
import { MixyPanel } from "@/components/apps/mixy";
import { StarCount } from "@/components/star-count";
import { ListItem } from "@/components/ui/list-item";

export const metadata: Metadata = {
  title: "Projects",
  description: "Things I've built.",
  openGraph: {
    title: "Projects | Jaden Watson",
    description: "Things I've built.",
    url: "/projects",
  },
};

const icons: Record<string, LucideIcon> = {
  picturethat: Camera,
  mark: MessageCircle,
};

const panels = {
  mixy: MixyPanel,
  headroom: HeadroomPanel,
  cappuccino: CappuccinoPanel,
};

function ProjectArrow() {
  return (
    <ArrowUpRight
      className="project-arrow"
      viewBox="4 4 16 16"
      strokeWidth={1.5}
      aria-hidden="true"
    />
  );
}

export default async function ProjectsPage() {
  const stars = await getProjectStars();

  return (
    <div className="projects-page">
      <section className="featured-projects" aria-labelledby="featured-heading">
        <h1 id="featured-heading" className="visually-hidden">
          Featured projects
        </h1>
        {Object.entries(featuredProjects).map(([id, project]) => (
          <a
            key={id}
            href={project.url}
            className="featured-project"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className={`project-art project-art-${id}`}>
              <Image
                className="featured-screenshot"
                src={project.image}
                width={900}
                height={600}
                alt=""
              />
            </div>
            <div className="featured-caption">
              <h2>
                <Image
                  className={
                    id === "cottonwood"
                      ? "project-icon tree-icon"
                      : "project-icon"
                  }
                  src={project.icon}
                  width={36}
                  height={36}
                  alt=""
                />
                <span className="featured-name">
                  {"shortName" in project ? project.shortName : project.name}
                </span>
                <ProjectArrow />
                <StarCount count={stars.get(id) ?? 0} />
              </h2>
              <p className="text-muted">{project.category}</p>
            </div>
          </a>
        ))}
      </section>

      <section className="mac-apps" aria-label="Mac apps">
        {Object.entries(macApps).map(([id, app]) => {
          const Panel = panels[id as keyof typeof macApps];
          return (
            <div key={id}>
              <div className={`project-art project-art-${id}`}>
                <Panel />
              </div>
              <div className="featured-caption">
                <h2>
                  <Image
                    className="project-icon"
                    src={app.icon}
                    width={36}
                    height={36}
                    alt=""
                  />
                  {"url" in app ? (
                    <a
                      href={app.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="featured-name">{app.name}</span>
                      <ProjectArrow />
                    </a>
                  ) : (
                    app.name
                  )}
                </h2>
                <p className="text-muted">{app.category}</p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="project-index">
        <h2>Side projects</h2>
        {Object.entries(sideProjects).map(([id, project]) => {
          const { name, category } = project;
          const url =
            "url" in project ? project.url : `https://github.com/oobagi/${id}`;
          const Icon = icons[id] ?? AppWindow;
          return (
            <ListItem key={id} href={url} external>
              {"icon" in project ? (
                <Image
                  className="index-icon"
                  src={project.icon}
                  width={36}
                  height={36}
                  alt=""
                />
              ) : (
                <Icon className="index-icon" aria-hidden="true" />
              )}
              <span className="index-name">{name}</span>
              <StarCount count={stars.get(id) ?? 0} />
              <span className="index-leader" />
              <span className="index-detail">{category}</span>
              <ProjectArrow />
            </ListItem>
          );
        })}
      </section>

      <section className="project-index contributions">
        <h2>
          <a
            className="section-label-link"
            href="https://github.com/oobagi"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open source contributions <ProjectArrow />
          </a>
        </h2>
        {contributions.map((item) => {
          const { icon: PrIcon, className } = PR_ICONS[item.state];
          return (
            <ListItem key={item.url} href={item.url} external>
              <PrIcon className={className} aria-hidden="true" />
              <span className="index-name">{item.repo}</span>
              <span className="index-detail">{item.description}</span>
              <ProjectArrow />
            </ListItem>
          );
        })}
      </section>
    </div>
  );
}
