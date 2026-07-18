import type { Metadata } from "next";
import Link from "next/link";
import { contentRepository } from "@/lib/content";

export const metadata: Metadata = { title: "标签" };

export default async function TagsPage() {
  const tags = await contentRepository.listTags();
  return (
    <><header className="page-header"><div className="shell"><p className="eyebrow">Topics</p><h1 className="page-title">标签</h1><p>按知识领域浏览学习记录。</p></div></header>
    <section className="section shell"><div className="tag-cloud">{tags.map((tag) => <Link className="tag-count" href={`/tags/${encodeURIComponent(tag.name)}`} key={tag.name}>{tag.name}<span>{String(tag.count).padStart(2, "0")}</span></Link>)}</div></section></>
  );
}
