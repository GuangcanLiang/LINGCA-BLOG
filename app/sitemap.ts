import type { MetadataRoute } from "next";
import { contentRepository } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/posts", "/tags", "/archive", "/about"].map((route) => ({ url: `${siteConfig.url}${route}`, lastModified: new Date() }));
  const posts = (await contentRepository.listPublished()).map((post) => ({ url: `${siteConfig.url}/posts/${post.slug}`, lastModified: post.updatedAt ?? post.publishedAt }));
  return [...staticRoutes, ...posts];
}
