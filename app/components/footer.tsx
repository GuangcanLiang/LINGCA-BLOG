import { siteConfig } from "@/lib/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <span>© {new Date().getFullYear()} {siteConfig.author} · 用代码记录成长</span>
        <div className="footer-links">
          <a href={siteConfig.github}>GitHub</a>
          <a href="/feed.xml">RSS</a>
          <a href={`mailto:${siteConfig.email}`}>Email</a>
        </div>
      </div>
    </footer>
  );
}
