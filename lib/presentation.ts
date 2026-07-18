import type { PostSummary } from "./content";

export function filterPosts(posts: PostSummary[], query: string) {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return posts;
  return posts.filter((post) =>
    [post.title, post.summary, ...post.tags].join(" ").toLocaleLowerCase().includes(normalized),
  );
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric" }).format(date);
}
