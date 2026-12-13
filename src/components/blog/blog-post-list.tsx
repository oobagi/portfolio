import type { BlogPostMeta } from "@/lib/blog";
import { BlogPostCard } from "@/components/blog/blog-post-card";
import { StarfieldMessage } from "@/components/starfield-message";

interface BlogPostListProps {
  posts: BlogPostMeta[];
}

export function BlogPostList({ posts }: BlogPostListProps) {
  if (posts.length === 0) {
    return <StarfieldMessage message="No posts yet. Check back soon." />;
  }

  return (
    <div className="divider-list">
      {posts.map((post) => (
        <BlogPostCard key={post.slug} post={post} />
      ))}
    </div>
  );
}
