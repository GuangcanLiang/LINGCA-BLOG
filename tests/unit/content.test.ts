import { describe, expect, it } from "vitest";
import { contentRepository, postMetadataSchema, type PostSummary } from "@/lib/content";
import { filterPosts } from "@/lib/presentation";

const sample: PostSummary = {
  slug: "test-post",
  title: "理解容器网络",
  summary: "从 namespace 开始",
  publishedAt: new Date("2026-01-01"),
  tags: ["Docker"],
  draft: false,
  readingMinutes: 2,
};

describe("content metadata", () => {
  it("coerces dates and defaults draft", () => {
    const result = postMetadataSchema.parse({ title: "A", summary: "B", publishedAt: "2026-01-01", tags: ["CS"] });
    expect(result.publishedAt).toBeInstanceOf(Date);
    expect(result.draft).toBe(false);
  });

  it("rejects an empty tag list", () => {
    expect(() => postMetadataSchema.parse({ title: "A", summary: "B", publishedAt: "2026-01-01", tags: [] })).toThrow();
  });
});

describe("content repository", () => {
  it("returns public posts newest first", async () => {
    const posts = await contentRepository.listPublished();
    expect(posts.length).toBeGreaterThanOrEqual(3);
    expect(posts.every((post) => !post.draft)).toBe(true);
    expect(posts[0].publishedAt.getTime()).toBeGreaterThanOrEqual(posts[1].publishedAt.getTime());
  });

  it("searches title, summary and tags case-insensitively", () => {
    expect(filterPosts([sample], "docker")).toHaveLength(1);
    expect(filterPosts([sample], "namespace")).toHaveLength(1);
    expect(filterPosts([sample], "kubernetes")).toHaveLength(0);
  });
});
