export const siteConfig = {
  name: "工程手记",
  author: "CS Student",
  title: "工程手记 | 从代码到生产",
  description: "记录计算机科学、全栈开发与基础设施的学习和实践。",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "hello@example.com",
  github: "https://github.com/your-name",
  nav: [
    { href: "/posts", label: "文章" },
    { href: "/tags", label: "标签" },
    { href: "/archive", label: "归档" },
    { href: "/about", label: "关于" },
  ],
} as const;
