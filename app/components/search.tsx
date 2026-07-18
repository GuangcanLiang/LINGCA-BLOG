"use client";

import { Search as SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import type { PostSummary } from "@/lib/content";
import { filterPosts } from "@/lib/presentation";
import { PostCard } from "./post-card";

export function Search({ posts }: { posts: PostSummary[] }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => filterPosts(posts, query), [posts, query]);

  return (
    <>
      <label className="search-box">
        <SearchIcon size={19} aria-hidden="true" />
        <span className="sr-only">搜索文章</span>
        <input className="search-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索标题、摘要或标签" type="search" />
      </label>
      <div className="post-list" aria-live="polite">
        {results.map((post) => <PostCard key={post.slug} post={post} />)}
        {results.length === 0 && <p className="empty-state">没有找到匹配的文章。</p>}
      </div>
    </>
  );
}
