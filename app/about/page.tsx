import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "关于" };
export default function AboutPage() {
  return <><header className="page-header"><div className="shell"><p className="eyebrow">About</p><h1 className="page-title">关于这个项目</h1><p>一个 CS 学生用来学习完整软件交付链路的长期实验。</p></div></header><section className="section shell about-grid"><div><h2>为什么写</h2><p>阅读让知识进入，写作迫使知识形成结构。这里不会只记录 API 用法，而会解释技术选择、系统边界、故障与验证过程。</p><p>博客本身也是学习对象：从 Next.js 页面开始，逐步演进到数据库、持续交付、可观测性和 Kubernetes。</p></div><div><h2>当前技术栈</h2><p>Next.js、React、TypeScript、MDX、Docker、GitHub Actions、Caddy 与 K3s。所有公开文章都可以通过 RSS 订阅。</p><p>项目源码公开在 <a className="text-link" href={siteConfig.github}>GitHub</a>，问题和建议可以通过 <a className="text-link" href={`mailto:${siteConfig.email}`}>邮件</a>联系。</p></div></section></>;
}
