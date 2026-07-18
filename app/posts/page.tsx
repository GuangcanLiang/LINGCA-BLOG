import type { Metadata } from "next";
import { contentRepository } from "@/lib/content";
import { Search } from "../components/search";

export const metadata: Metadata = { title: "文章", description: "计算机科学、全栈工程和基础设施实践文章。" };

export default async function PostsPage() {
  const posts = await contentRepository.listPublished();
  return (
    <>
      <header className="page-header"><div className="shell"><p className="eyebrow">Writing</p><h1 className="page-title">所有文章</h1><p>从原理到部署，保留实现过程中的判断、实验和失败。</p></div></header>
      <section className="section compact shell"><Search posts={posts} /></section>
    </>
  );
}
