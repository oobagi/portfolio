import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { StarCount } from "@/components/star-count";
import type { Project } from "@/lib/projects";

interface ProjectCaptionProps {
  project: Project;
  stars: Map<string, number>;
}

export function ProjectCaption({ project, stars }: ProjectCaptionProps) {
  const { name, icon, description, url, linkLabel, repo } = project;
  return (
    <div className="caption">
      <h2>
        {icon && (
          <Image
            src={icon}
            alt=""
            width={28}
            height={28}
            className={icon.includes("cottonwood") ? "ink-icon" : undefined}
          />
        )}
        {name}
      </h2>
      <p>{description}</p>
      <a href={url} target="_blank" rel="noopener noreferrer">
        {linkLabel}
        <ArrowUpRight size={18} aria-hidden="true" />
        {repo && <StarCount count={stars.get(repo) ?? 0} />}
      </a>
    </div>
  );
}
