import { MDXRemote } from "next-mdx-remote/rsc";
import rehypePrettyCode from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import type { ComponentPropsWithoutRef } from "react";
import { ProjectLink } from "@/components/project-link";
import { featuredProjects, sideProjects } from "@/lib/projects";
import type { BlogPost } from "@/lib/blog";
import { formatDate } from "@/lib/format";

interface BlogArticleProps {
  post: BlogPost;
}

const previews = Object.values({ ...featuredProjects, ...sideProjects }).filter(
  (project) => "image" in project,
);

function ArticleLink(props: ComponentPropsWithoutRef<"a">) {
  const url = props.href?.split(/[?#]/)[0].replace(/\/$/, "");
  const project = previews.find((item) => item.url === url);
  return project ? (
    <ProjectLink {...props} image={project.image} />
  ) : (
    <a {...props} />
  );
}

export function BlogArticle({ post }: BlogArticleProps) {
  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.meta.title,
            description: post.meta.description,
            datePublished: post.meta.date,
            author: {
              "@type": "Person",
              name: "Jaden Watson",
              url: "https://jadenwatson.me",
            },
            url: `https://jadenwatson.me/blog/${post.meta.slug}`,
          }),
        }}
      />
      <header className="blog-post-header">
        <h1>{post.meta.title}</h1>
        <p className="text-muted">
          {formatDate(post.meta.date)} &middot; {post.meta.readingTime}
        </p>
      </header>

      <div className="prose">
        <MDXRemote
          source={post.content}
          components={{ a: ArticleLink }}
          options={{
            mdxOptions: {
              remarkPlugins: [remarkGfm],
              rehypePlugins: [
                [
                  rehypePrettyCode,
                  {
                    theme: "github-dark",
                    keepBackground: true,
                  },
                ],
              ],
            },
          }}
        />
      </div>
    </article>
  );
}
