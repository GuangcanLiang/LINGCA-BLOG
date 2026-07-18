import type { Metadata } from "next";
import { contentRepository } from "@/lib/content";
import { PostCard } from "../components/post-card";

export const metadata: Metadata = { title: "归档" };
export default async function ArchivePage() {
  const posts = await contentRepository.listPublished();
  return <><header className="page-header"><div className="shell"><p className="eyebrow">Archive</p><h1 className="page-title">归档</h1><p>{posts.length} 篇公开学习记录，按发布时间倒序排列。</p></div></header><section className="section compact shell"><div className="post-list">{posts.map((post) => <PostCard post={post} key={post.slug} />)}</div></section></>;
}
