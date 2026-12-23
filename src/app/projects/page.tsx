import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getProjectStars } from "@/lib/github";
import { featuredProjects, macApps, sideProjects } from "@/lib/projects";
import { contributions } from "@/lib/contributions";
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

const { "notebook-cli": notebook, ...otherProjects } = sideProjects;

interface Tile {
  id: string;
  name: string;
  category: string;
  url?: string;
  image?: string;
  Panel?: React.ComponentType;
}

function site(id: keyof typeof featuredProjects): Tile {
  const project = featuredProjects[id];
  return {
    id,
    ...project,
    name: "shortName" in project ? project.shortName : project.name,
  };
}

// Websites and Mac apps alternate, so no row is all one kind.
const tiles: Tile[] = [
  site("night-owl"),
  { id: "cappuccino", ...macApps.cappuccino, Panel: CappuccinoPanel },
  { id: "mixy", ...macApps.mixy, Panel: MixyPanel },
  site("cottonwood"),
  site("callie-ai"),
  { id: "headroom", ...macApps.headroom, Panel: HeadroomPanel },
  { ...site("yap"), image: "/projects/yap-controls.svg" },
  { id: "notebook-cli", ...notebook },
];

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

function ProjectTile({ tile, stars }: { tile: Tile; stars: number }) {
  const { id, name, category, url, image, Panel } = tile;
  const link = { href: url, target: "_blank", rel: "noopener noreferrer" };
  const art = image && (
    <Image
      className="project-screenshot"
      src={image}
      width={900}
      height={600}
      alt=""
    />
  );

  return (
    <article>
      {Panel ? (
        <div className={`project-art project-art-${id}`}>
          <Panel />
        </div>
      ) : (
        <a
          {...link}
          className={`project-art project-art-${id}`}
          tabIndex={-1}
          aria-hidden="true"
        >
          {art}
        </a>
      )}
      <div className="project-caption">
        <h2>
          {url ? (
            <a {...link}>
              <span className="project-name">{name}</span>
              <ProjectArrow />
            </a>
          ) : (
            <span className="project-name">{name}</span>
          )}
          <StarCount count={stars} />
        </h2>
        <p className="text-muted">{category}</p>
      </div>
    </article>
  );
}

export default async function ProjectsPage() {
  const stars = await getProjectStars();

  return (
    <div className="projects-page">
      <h1 className="visually-hidden">Projects</h1>
      <section className="project-grid" aria-label="Featured projects">
        {tiles.map((tile) => (
          <ProjectTile
            key={tile.id}
            tile={tile}
            stars={stars.get(tile.id) ?? 0}
          />
        ))}
      </section>

      <section className="project-list">
        <h2>Side projects</h2>
        {Object.entries(otherProjects).map(([id, project]) => (
          <ListItem
            key={id}
            href={
              "url" in project ? project.url : `https://github.com/oobagi/${id}`
            }
            external
          >
            <span className="project-name">{project.name}</span>
            <ProjectArrow />
            <StarCount count={stars.get(id) ?? 0} />
            <span className="project-detail">{project.category}</span>
          </ListItem>
        ))}
      </section>

      <section className="project-list">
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
        {contributions.map((item) => (
          <ListItem key={item.url} href={item.url} external>
            <span className="project-name">{item.repo}</span>
            <ProjectArrow />
            <span className="project-detail">{item.description}</span>
          </ListItem>
        ))}
      </section>
    </div>
  );
}
