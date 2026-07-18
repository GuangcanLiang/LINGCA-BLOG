# 个人技术博客与全栈学习路线

本文保存项目启动时制定的长期规划。它描述目标顺序与阶段验收标准；具体部署命令和故障处理以[生产运行手册](operations.md)为准。

## 总体方案

用一个可逐步演进的项目贯穿前端、后端、Linux、Docker、CI/CD、数据库和 Kubernetes：

```text
Next.js 模块化单体 → Docker Compose 生产部署 → GitHub Actions → 可观测性 → K3s → PostgreSQL 与管理后台
```

首版使用仓库内 MDX，但通过 `ContentRepository` 抽象隔离数据来源。后续可在不改动公开页面 URL 的情况下迁移到 PostgreSQL 和自建后台。Next.js 使用 Docker `standalone` 部署，以便后续直接迁移 Kubernetes，而不是采用功能受限的纯静态导出。

计划周期约 8-10 周，每周投入 15 小时以上。每个阶段必须产出：

- 一个可运行、可回滚的版本；
- 测试或监控证据；
- 一篇记录原理、踩坑和取舍的博客文章；
- 必要时补充 ADR 架构决策记录。

## 分阶段实施

### 0. 基础准备，第 1-3 天

- VPS 使用 Ubuntu 24.04 LTS；创建非 root 部署用户，只允许 SSH Key 登录。
- 开启防火墙，仅开放 `22/80/443`；关闭密码登录和 root 远程登录。
- 域名增加指向 VPS 的 `A/AAAA` 记录，先规划主域名和 `www` 子域名。
- 创建公开 GitHub 仓库，启用 `main` 分支保护、PR 合并和 Dependabot。
- 安装本地 Node.js LTS、Corepack、pnpm、Docker、Git。
- 建立 `main`、短期 feature branch、PR 的轻量开发流程。
- 学习重点：DNS、TCP/IP、SSH、公私钥、Linux 用户权限、Git 分支模型。

**验收：** SSH 安全配置完成，域名解析正确，仓库不能直接向 `main` 推送。

### 1. Next.js 博客 MVP，第 1-2 周

- 使用当前稳定版 Next.js App Router、React、TypeScript strict、pnpm 和 Tailwind CSS。
- 页面包括首页、文章列表、文章详情、标签页、归档页、关于页和 404。
- 使用仓库内 `content/posts/*.mdx`；用 Zod 校验 frontmatter。
- 文章字段固定为：`slug`、`title`、`summary`、`publishedAt`、`updatedAt?`、`tags`、`draft`、`cover?`。
- 实现代码高亮、目录、标题锚点、阅读时间、上一篇/下一篇。
- 搜索首版使用构建时生成的文章索引，在浏览器端匹配标题、摘要和标签。
- 实现 RSS、sitemap、robots、canonical URL、Open Graph、结构化数据。
- 支持响应式、暗色模式、键盘导航和 `prefers-reduced-motion`。
- Server Components 默认使用，仅在搜索、主题切换等交互边界使用 Client Components。
- 学习重点：React 渲染、RSC、路由、静态预渲染、缓存、SEO、Web 可访问性。

**验收：** 至少发布三篇真实文章；移动端和桌面端无横向溢出；草稿不会进入页面、搜索、RSS 或 sitemap。

### 2. 工程质量，第 2-3 周

- ESLint、Prettier、TypeScript 检查纳入统一脚本。
- Vitest 测试 frontmatter 校验、排序、过滤、slug 冲突和搜索逻辑。
- Playwright 覆盖首页到文章、标签筛选、搜索、主题切换和 404。
- 使用 Lighthouse 检查性能、SEO、可访问性和最佳实践。
- 为关键页面增加视觉截图测试，至少覆盖桌面和移动端。
- CI 对每个 PR 执行安装、lint、类型检查、单元测试、构建和 E2E。
- 学习重点：测试金字塔、CI 反馈、性能指标、依赖锁定和可重复构建。

**验收：** PR 检查全部通过后才能合并；核心页面 Lighthouse 各项以 90 分为最低目标。

### 3. Docker 与首次上线，第 3-4 周

- Next.js 启用 `output: "standalone"`，创建多阶段、非 root、带健康检查的生产镜像。
- Docker Compose 运行博客和 Caddy；只由 Caddy 暴露 `80/443`。
- Caddy 负责反向代理、HTTPS 和证书续期。
- 配置容器资源限制、日志轮转、重启策略和健康端点。
- 镜像使用 commit SHA 标签，不使用不可追溯的 `latest` 作为部署依据。
- 学习重点：镜像层、构建上下文、容器网络、PID 1、信号、健康检查、TLS。

**验收：** 域名 HTTPS 可访问；重启 VPS 后自动恢复；旧镜像可在五分钟内手动回滚。

### 4. CI/CD 与生产防护，第 4-5 周

- GitHub Actions 在合并 `main` 后构建镜像并推送 GHCR，使用最小化 `GITHUB_TOKEN` 权限。
- 配置 GitHub `production` Environment，部署密钥只存 Environment Secrets，并设置人工审批保护。
- CI 通过受限 SSH 部署用户调用固定部署脚本：拉取 SHA 镜像、启动、等待健康检查、失败则恢复上一镜像。
- 部署采用单并发锁，避免两次 workflow 同时修改生产环境。
- 生成 SBOM，执行依赖和镜像漏洞扫描；固定 Actions 到明确版本或 commit。
- 学习重点：CI 与 CD 分离、供应链安全、Secrets、幂等部署、健康门禁和回滚。

**验收：** 一次正常自动部署和一次故意失败后的自动回滚均有记录。

### 5. 可观测性，第 5-6 周

- 应用输出结构化 JSON 日志，包含请求 ID、状态码、耗时和版本 SHA，不记录敏感数据。
- 部署 Uptime Kuma 做外部可用性检查；异常时发送邮件或即时消息通知。
- 使用轻量 Prometheus、Node Exporter 和 Grafana 观察主机、容器、CPU、内存和响应时间。
- 给监控组件设置严格资源上限；2 核 4GB 环境不长期运行重型日志平台。
- 建立数据库加入前的备份流程：Git 内容、部署配置和 Caddy 数据卷；实际执行一次恢复演练。
- 学习重点：日志、指标、告警、SLI/SLO、容量评估和故障复盘。

**验收：** 能从监控中定位一次模拟的应用停止、CPU 异常或健康检查失败。

### 6. 迁移单节点 K3s，第 6-7 周

- 先在非生产端口或临时子域部署，不直接替换当前 Docker 生产环境。
- 学习并手写第一版 Kubernetes 资源：Namespace、Deployment、Service、Ingress、ConfigMap、Secret、探针、资源 requests/limits。
- 使用同一个 GHCR 镜像；K3s 默认 Traefik 负责入口，cert-manager 管理 TLS。
- 先手动 `kubectl apply` 理解资源状态，再引入 Helm 打包环境差异。
- 验证滚动更新、失败探针、Pod 重建、配置变更和镜像回退。
- 稳定后切换正式域名，Docker Compose 保留一周作为快速回滚路径。
- 第二步引入 Argo CD：GitHub Actions 只负责测试和构建，Argo CD 负责从 Git 声明状态同步集群。
- 学习重点：声明式系统、控制器、调度、Service 网络、Ingress、滚动发布和 GitOps。

**验收：** 删除 Pod 后服务自动恢复；错误镜像不会成为 Ready；可通过 Git 提交完成部署和回滚。

### 7. 动态全栈平台，第 8-10 周及以后

- 引入 PostgreSQL、Drizzle ORM 和版本化 migration；数据库不直接暴露公网。
- `ContentRepository` 增加数据库实现，先提供 MDX 导入器，再逐步把数据库切为主数据源。
- 管理后台使用 Auth.js 和 GitHub OAuth；仅白名单管理员可进入。
- 后台支持草稿、预览、发布、撤回、标签管理和图片上传。
- 数据库中的正文使用 Markdown，不允许用户提交任意 MDX React 代码；图片存入 S3 兼容对象存储。
- 保持公开文章 URL 为 `/posts/{slug}`；旧 slug 建立永久重定向，避免破坏 SEO。
- 后续按顺序增加隐私友好统计、评论审核、限流、防机器人、订阅和邮件任务。
- 不在需求和流量证明必要前拆微服务；需要学习服务拆分时，优先把邮件或图片处理拆为独立 worker。
- 学习重点：关系模型、事务、鉴权、RBAC、输入验证、OWASP、对象存储、异步任务和备份恢复。

**验收：** MDX 文章可无损导入；管理员能完成草稿到发布流程；未授权访问被拒绝；数据库备份可恢复。

## 接口与边界

- 定义稳定的 `Post`、`PostSummary`、`PostMetadata` 和 `ContentRepository` TypeScript 类型。
- `ContentRepository` 至少提供 `listPublished`、`getBySlug`、`listTags` 和 `searchIndex`，页面不得直接读取文件系统或数据库。
- 健康接口分为 `/api/health/live` 与 `/api/health/ready`；数据库加入后 readiness 检查依赖状态。
- Docker 与 K3s 都使用同一个不可变镜像和运行时环境变量契约。
- Secrets 只存在 GitHub Environments、VPS/Kubernetes Secret 中；仓库仅保留 `.env.example`。
- 数据迁移采用向前兼容顺序：先扩展 schema，再部署兼容代码，最后清理旧字段。

## 测试与验收体系

- 单元测试：内容解析、schema、排序、搜索、权限判断。
- 集成测试：Repository 两种实现、数据库 migration、鉴权和发布事务。
- E2E：浏览、搜索、SEO 元数据、登录、草稿预览、发布、撤回。
- 基础设施测试：容器健康、HTTPS、部署回滚、Pod 自愈、备份恢复。
- 安全测试：草稿泄露、未授权后台访问、XSS、恶意 Markdown、上传类型和大小限制。
- 每个里程碑都使用真实域名或临时子域验收，不以“本地能运行”作为完成标准。

## 学习方法与默认假设

- 每阶段遵循：阅读官方文档 → 最小实验 → 集成项目 → 制造故障 → 写总结。
- 首版是中文公开博客，仓库公开，文章暂时与代码同仓库。
- 默认 VPS 为 Ubuntu 24.04 LTS、2 核 4GB 或更高，并拥有公网 IP。
- 默认使用 GitHub、GHCR、pnpm、Caddy、K3s、PostgreSQL 和 TypeScript 全栈。
- 单 VPS 的 K3s 只能学习生产工程方法，不具备真正高可用性；高可用需要多个故障域和外部备份。
- 首版不做登录、评论、点赞和管理后台，但架构明确保留升级路径。
