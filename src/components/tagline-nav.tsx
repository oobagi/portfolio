import Link from "next/link";
import Image from "next/image";
import { FileText, FolderOpen, PenLine } from "lucide-react";

export function TaglineNav() {
  return (
    <p className="tagline">
      Hi, I&apos;m{" "}
      <span className="tagline-nowrap">
        <Image
          src="/jaden.jpg"
          alt=""
          width={40}
          height={40}
          className="tagline-avatar"
        />{" "}
        <Link href="/" className="tagline-link">
          Jaden Watson
        </Link>
      </span>
      . I&nbsp;build tools, apps, and whatever&nbsp;else sounds interesting.{" "}
      <span className="tagline-nowrap">
        Browse my <FolderOpen className="tagline-icon" />{" "}
        <Link href="/projects" className="tagline-link">
          projects
        </Link>
      </span>
      ,{" "}
      <span className="tagline-nowrap">
        read my <PenLine className="tagline-icon" />{" "}
        <Link href="/blog" className="tagline-link">
          thoughts
        </Link>
      </span>
      ,{" "}
      <span className="tagline-nowrap">
        or grab my <FileText className="tagline-icon" />{" "}
        <a
          href="/jadenwatson.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="tagline-link"
        >
          resume
        </a>
      </span>
      .
    </p>
  );
}
