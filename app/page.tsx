import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Github } from "lucide-react";
import { contentRepository } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import { PostCard } from "./components/post-card";

export default async function HomePage() {
  const posts = (await contentRepository.listPublished()).slice(0, 3);
  return (
    <>
      <section className="hero">
        <Image className="hero-image" src="/images/engineering-desk.png" alt="工作台上的代码笔记、开发板与系统架构图" fill priority sizes="100vw" />
        <div className="shell hero-content">
          <p className="eyebrow">Computer Science · Build in public</p>
          <h1>{siteConfig.name}</h1>
          <p className="hero-copy">从一个能工作的博客开始，追踪代码如何经过测试、容器和持续交付，最终可靠地运行在生产环境。</p>
          <div className="hero-actions">
            <Link className="button primary" href="/posts">阅读文章 <ArrowRight size={17} aria-hidden="true" /></Link>
            <a className="button ghost-dark" href={siteConfig.github}><Github size={17} aria-hidden="true" />查看源码</a>
          </div>
        </div>
      </section>

      <section className="section shell">
        <div className="section-header">
          <div><h2>最近更新</h2><p>以项目为线索，记录知识如何落地。</p></div>
          <Link className="text-link" href="/posts">全部文章 <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="post-list">{posts.map((post) => <PostCard post={post} key={post.slug} />)}</div>
      </section>

      <section className="learning-band section">
        <div className="shell learning-grid">
          <div>
            <p className="eyebrow">Learning path</p>
            <h2>从页面到生产系统</h2>
            <p>每个里程碑都要求可运行、可观察、可回滚。技术栈不是清单，而是一条完整的数据与交付链路。</p>
          </div>
          <div className="milestones">
            <div className="milestone"><span>01</span><div><strong>Web 基础</strong><p>Next.js、React Server Components、TypeScript 与可访问性</p></div></div>
            <div className="milestone"><span>02</span><div><strong>可靠交付</strong><p>测试、Docker、GitHub Actions、HTTPS 与回滚</p></div></div>
            <div className="milestone"><span>03</span><div><strong>平台演进</strong><p>K3s、PostgreSQL、可观测性与内容管理后台</p></div></div>
          </div>
        </div>
      </section>
    </>
  );
}
