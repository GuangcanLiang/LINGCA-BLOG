import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { contentRepository } from "@/lib/content";
import { PostCard } from "../../components/post-card";

type Props = { params: Promise<{ tag: string }> };

export async function generateStaticParams() { return (await contentRepository.listTags()).map(({ name }) => ({ tag: name })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: `标签：${decodeURIComponent((await params).tag)}` }; }

export default async function TagPage({ params }: Props) {
  const tag = decodeURIComponent((await params).tag);
  const posts = (await contentRepository.listPublished()).filter((post) => post.tags.includes(tag));
  if (!posts.length) notFound();
  return (
    <><header className="page-header"><div className="shell"><p className="eyebrow">Topic</p><h1 className="page-title">{tag}</h1><p>共 {posts.length} 篇文章</p></div></header>
    <section className="section compact shell"><div className="post-list">{posts.map((post) => <PostCard post={post} key={post.slug} />)}</div></section></>
  );
}
