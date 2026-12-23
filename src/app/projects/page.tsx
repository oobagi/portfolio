import type { Metadata } from "next";
import { Bree_Serif, Manrope } from "next/font/google";
import { ArrowUpRight } from "lucide-react";
import { getProjectStars } from "@/lib/github";
import { featuredProjects, macApps, sideProjects } from "@/lib/projects";
import { contributions } from "@/lib/contributions";
import { CalliePanel } from "@/components/apps/callie";
import { CappuccinoPanel } from "@/components/apps/cappuccino";
import { CottonwoodPanel } from "@/components/apps/cottonwood";
import { HeadroomPanel } from "@/components/apps/headroom";
import { MixyPanel } from "@/components/apps/mixy";
import { NightOwlPanel } from "@/components/apps/night-owl";
import { NotebookPanel } from "@/components/apps/notebook";
import { YapPanel } from "@/components/apps/yap";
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

// Two products use their own typeface inside their tiles.
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  preload: false,
});
const bree = Bree_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bree",
  preload: false,
});

const { "notebook-cli": notebook, ...otherProjects } = sideProjects;

interface Tile {
  id: string;
  name: string;
  shortName?: string;
  category: string;
  url?: string;
  Panel: React.ComponentType;
}

// Websites and Mac apps alternate, so no row is all one kind.
const tiles: Tile[] = [
  { id: "night-owl", ...featuredProjects["night-owl"], Panel: NightOwlPanel },
  { id: "cappuccino", ...macApps.cappuccino, Panel: CappuccinoPanel },
  { id: "mixy", ...macApps.mixy, Panel: MixyPanel },
  { id: "cottonwood", ...featuredProjects.cottonwood, Panel: CottonwoodPanel },
  { id: "callie-ai", ...featuredProjects["callie-ai"], Panel: CalliePanel },
  { id: "headroom", ...macApps.headroom, Panel: HeadroomPanel },
  { id: "yap", ...featuredProjects.yap, Panel: YapPanel },
  { id: "notebook-cli", ...notebook, Panel: NotebookPanel },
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
  const { id, shortName, category, url, Panel } = tile;
  const name = shortName ?? tile.name;

  return (
    <article>
      <div className={`project-art project-art-${id}`}>
        <Panel />
      </div>
      <div className="project-caption">
        <h2>
          {url ? (
            <a href={url} target="_blank" rel="noopener noreferrer">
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
    <div className={`projects-page ${manrope.variable} ${bree.variable}`}>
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
