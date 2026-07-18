import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { contentRepository } from "@/lib/content";
import { formatDate } from "@/lib/presentation";
import { siteConfig } from "@/lib/site";
import { mdxComponents } from "../../components/mdx-components";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await contentRepository.listPublished()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await contentRepository.getBySlug((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/posts/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.summary, publishedTime: post.publishedAt.toISOString(), modifiedTime: post.updatedAt?.toISOString(), tags: post.tags, images: [post.cover ?? "/images/engineering-desk.png"] },
  };
}

export default async function PostPage({ params }: Props) {
  const post = await contentRepository.getBySlug((await params).slug);
  if (!post) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.publishedAt.toISOString(),
    dateModified: (post.updatedAt ?? post.publishedAt).toISOString(),
    author: { "@type": "Person", name: siteConfig.author },
    url: `${siteConfig.url}/posts/${post.slug}`,
  };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="article-header narrow">
        <p className="eyebrow">Article</p>
        <h1>{post.title}</h1>
        <p className="article-summary">{post.summary}</p>
        <div className="article-meta"><time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time><span>{post.readingMinutes} 分钟阅读</span></div>
        <div className="tag-row">{post.tags.map((tag) => <Link className="tag" href={`/tags/${encodeURIComponent(tag)}`} key={tag}>{tag}</Link>)}</div>
      </header>
      {post.cover && <div className="article-cover"><Image src={post.cover} alt="" fill priority sizes="(max-width: 1120px) 100vw, 1120px" /></div>}
      <div className="prose narrow"><MDXRemote source={post.content} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeHighlight] } }} /></div>
    </article>
  );
}
