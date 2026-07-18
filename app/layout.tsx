import type { Metadata } from "next";
import Script from "next/script";
import { Footer } from "./components/footer";
import { Header } from "./components/header";
import { siteConfig } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: { type: "website", locale: "zh_CN", siteName: siteConfig.name, images: ["/images/engineering-desk.png"] },
  twitter: { card: "summary_large_image" },
};

const themeScript = `try{const t=localStorage.getItem('theme');document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch{}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const analyticsId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  const analyticsUrl = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL;
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <a className="skip-link" href="#main">跳到主要内容</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {analyticsId && analyticsUrl && <Script defer src={analyticsUrl} data-website-id={analyticsId} strategy="afterInteractive" />}
      </body>
    </html>
  );
}
