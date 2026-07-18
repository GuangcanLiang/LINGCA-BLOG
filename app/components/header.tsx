import Link from "next/link";
import { Menu, Rss } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="brand" href="/" aria-label={`${siteConfig.name}首页`}>
          <span className="brand-mark" aria-hidden="true">CS</span>
          <span>{siteConfig.name}</span>
        </Link>
        <nav className="desktop-nav" aria-label="主导航">
          {siteConfig.nav.map((item) => <Link className="nav-link" href={item.href} key={item.href}>{item.label}</Link>)}
          <details className="mobile-menu">
            <summary className="icon-button" role="button" aria-label="打开导航菜单" title="导航菜单"><Menu size={18} aria-hidden="true" /></summary>
            <div className="mobile-menu-panel">
              {siteConfig.nav.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
            </div>
          </details>
          <a className="icon-button" href="/feed.xml" aria-label="RSS 订阅" title="RSS 订阅"><Rss size={17} aria-hidden="true" /></a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
