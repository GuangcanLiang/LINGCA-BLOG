import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PostSummary } from "@/lib/content";
import { formatDate } from "@/lib/presentation";

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="post-card">
      <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time>
      <div>
        <h3><Link href={`/posts/${post.slug}`}>{post.title}</Link></h3>
        <p>{post.summary}</p>
        <div className="tag-row">
          {post.tags.map((tag) => <Link className="tag" href={`/tags/${encodeURIComponent(tag)}`} key={tag}>{tag}</Link>)}
        </div>
      </div>
      <ArrowUpRight className="post-arrow" size={19} aria-hidden="true" />
    </article>
  );
}
