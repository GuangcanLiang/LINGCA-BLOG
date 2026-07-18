import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { z } from "zod";

export const postMetadataSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
  tags: z.array(z.string().min(1)).min(1),
  draft: z.boolean().default(false),
  cover: z.string().optional(),
});

export type PostMetadata = z.infer<typeof postMetadataSchema>;

export interface PostSummary extends PostMetadata {
  slug: string;
  readingMinutes: number;
}

export interface Post extends PostSummary {
  content: string;
}

export interface ContentRepository {
  listPublished(): Promise<PostSummary[]>;
  getBySlug(slug: string): Promise<Post | null>;
  listTags(): Promise<Array<{ name: string; count: number }>>;
  searchIndex(): Promise<Array<Pick<PostSummary, "slug" | "title" | "summary" | "tags">>>;
}

const postsDirectory = path.join(process.cwd(), "content", "posts");

function normalizePost(filename: string, source: string): Post {
  const { data, content } = matter(source);
  const metadata = postMetadataSchema.parse(data);
  return {
    ...metadata,
    slug: filename.replace(/\.mdx$/, ""),
    readingMinutes: Math.max(1, Math.ceil(readingTime(content).minutes)),
    content,
  };
}

async function readAllPosts(): Promise<Post[]> {
  const files = (await fs.readdir(postsDirectory)).filter((file) => file.endsWith(".mdx"));
  const posts = await Promise.all(
    files.map(async (file) => normalizePost(file, await fs.readFile(path.join(postsDirectory, file), "utf8"))),
  );
  const slugs = posts.map((post) => post.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error("Duplicate post slug detected");
  return posts.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}

export class FileContentRepository implements ContentRepository {
  async listPublished(): Promise<PostSummary[]> {
    return (await readAllPosts()).filter((post) => !post.draft).map((post) => {
      const summary = { ...post } as Partial<Post>;
      delete summary.content;
      return summary as PostSummary;
    });
  }

  async getBySlug(slug: string): Promise<Post | null> {
    if (!/^[a-z0-9-]+$/.test(slug)) return null;
    try {
      const post = normalizePost(`${slug}.mdx`, await fs.readFile(path.join(postsDirectory, `${slug}.mdx`), "utf8"));
      return post.draft && process.env.NODE_ENV === "production" ? null : post;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }

  async listTags() {
    const counts = new Map<string, number>();
    for (const post of await this.listPublished()) {
      for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }

  async searchIndex() {
    return (await this.listPublished()).map(({ slug, title, summary, tags }) => ({ slug, title, summary, tags }));
  }
}

export const contentRepository: ContentRepository = new FileContentRepository();
