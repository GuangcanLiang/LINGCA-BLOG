# 开发日志

这份文档记录每次开发的目标、主要变化、文件职责、验证结果和遗留工作。它服务于两类读者：正在学习项目的开发者，以及需要快速恢复上下文后继续工作的 Agent。

## 维护约定

- 新记录添加在最上方，使用 `YYYY-MM-DD：主题` 作为标题。
- 记录行为和设计原因，不逐行复述 Git diff。
- 明确区分“已实现并验证”“仅创建配置”“尚未开始”。
- 代码、接口、部署方式或目录职责发生变化时，同步更新相关说明。
- 每次开发结束前记录实际执行的测试，以及由于环境限制未执行的验证。
- 后续开发开始前依次阅读 `README.md`、本日志、`roadmap.md` 和相关 ADR。

---

## 2026-07-18：项目初始化与博客 MVP

### 本次目标

从空 Git 仓库建立一个可运行的中文个人技术博客，并为后续学习 Docker、CI/CD、K3s、PostgreSQL 和管理后台准备稳定的演进边界。

### 已完成的模块

| 模块         | 完成功能                                                                   | 主要位置                                                             |
| ------------ | -------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Web 应用     | 首页、文章列表与详情、标签、归档、关于、404                                | `app/`                                                               |
| 内容系统     | 读取本地 MDX、校验 frontmatter、草稿过滤、排序、标签统计                   | `lib/content.ts`、`content/posts/`                                   |
| 搜索与展示   | 按标题、摘要和标签进行客户端搜索；统一文章摘要展示                         | `lib/presentation.ts`、`app/components/`                             |
| 主题与响应式 | 深浅色模式、桌面导航、移动菜单、减少动画偏好                               | `app/globals.css`、`theme-toggle.tsx`、`header.tsx`                  |
| SEO 与订阅   | Metadata、Open Graph、JSON-LD、RSS、sitemap、robots                        | `app/layout.tsx`、`app/feed.xml/`、`app/sitemap.ts`、`app/robots.ts` |
| 运行状态     | 独立的 liveness 和 readiness 接口                                          | `app/api/health/`                                                    |
| 工程质量     | ESLint、TypeScript strict、Prettier、Vitest、Playwright                    | 根目录配置、`tests/`                                                 |
| 容器部署     | Next.js standalone 镜像、Compose、Caddy HTTPS、健康门禁与回滚脚本          | `Dockerfile`、`compose.yml`、`infra/caddy/`、`infra/scripts/`        |
| CI/CD        | PR 质量检查、GHCR SHA 镜像发布、GitHub Environment 生产部署                | `.github/workflows/`                                                 |
| 可观测性     | Prometheus、Node Exporter、Grafana 的轻量配置                              | `infra/monitoring/`                                                  |
| Kubernetes   | K3s 可用的基础资源、生产 overlay、cert-manager issuer、Argo CD Application | `infra/k8s/`                                                         |
| 项目文档     | 路线图、生产运行手册、架构决策和开发日志                                   | `docs/`                                                              |

### 应用文件结构

```text
app/
├── components/          # 跨页面 UI 和客户端交互组件
├── api/health/          # 容器与 Kubernetes 探针接口
├── posts/               # 文章列表和基于 slug 的详情页
├── tags/                # 标签总览和标签文章列表
├── archive/             # 按发布日期倒序的归档页
├── about/               # 项目与作者介绍页
├── feed.xml/            # 动态生成 RSS 2.0
├── layout.tsx           # 全局 Metadata、主题初始化、页头和页脚
├── page.tsx             # 首页和学习路线展示
├── globals.css          # 设计 token、布局、响应式和深色模式
├── sitemap.ts           # 搜索引擎 sitemap
└── robots.ts            # 爬虫访问规则

content/posts/           # Git 管理的 MDX 文章
lib/
├── content.ts           # 服务端内容类型、Zod schema 和 Repository 实现
├── presentation.ts      # 浏览器可用的纯搜索与日期格式化逻辑
└── site.ts              # 站点名称、域名、作者和导航等集中配置

tests/
├── unit/                # 内容 schema、Repository、排序和搜索测试
└── e2e/                 # 桌面与移动端真实浏览器流程
```

### 基础设施文件结构

```text
.github/workflows/
├── ci.yml               # PR/main 的 lint、类型、单元、构建和 E2E
└── release.yml          # 构建 GHCR 镜像并通过受保护环境部署

infra/
├── caddy/Caddyfile      # TLS 终止、安全响应头和反向代理
├── scripts/deploy.sh    # 部署不可变镜像、轮询 readiness、失败回滚
├── monitoring/          # Prometheus、Node Exporter、Grafana
└── k8s/
    ├── base/            # Namespace、Deployment、Service、Ingress、ConfigMap
    ├── overlays/        # Kustomize 生产环境覆盖
    ├── cluster-issuer.yaml
    └── argocd-application.yaml

Dockerfile               # 多阶段、非 root 的 Next.js standalone 镜像
compose.yml              # 博客与 Caddy 的单机生产编排
.env.example             # 可公开的环境变量名称，不包含真实值
```

### 内容数据流

```text
页面 Server Component
  → ContentRepository 接口
  → FileContentRepository
  → 读取 content/posts/*.mdx
  → gray-matter 解析 frontmatter
  → Zod 运行时校验
  → 过滤草稿并返回 Post/PostSummary
  → 页面预渲染或生成 RSS、sitemap
```

页面不直接访问文件系统。未来增加 `DatabaseContentRepository` 时，公开页面和 `/posts/{slug}` URL 可以保持不变。

### 交付数据流

```text
Pull Request
  → GitHub Actions 质量检查
  → 合并 main
  → 构建 commit SHA 镜像
  → 推送 GHCR
  → production Environment 审批
  → SSH 调用固定部署脚本
  → Docker Compose 启动新版本
  → readiness 通过后保留，否则恢复上一镜像
```

K3s 阶段继续使用同一个镜像。手工理解 Kubernetes 资源后，再由 Argo CD 从 Git 同步声明状态。

### 关键技术决策与学习记录

1. **选择 standalone 而非纯静态导出。** 文章仍可预渲染，同时保留健康接口、运行时配置和未来数据库能力；Docker 与 K3s 使用同一产物。
2. **当前保持模块化单体。** 项目没有足够的流量或团队边界证明微服务的必要性，先通过模块和接口隔离变化。
3. **内容来源通过 Repository 隔离。** `ContentRepository` 是未来从 MDX 迁移 PostgreSQL 的主要兼容边界。
4. **运行时数据在入口校验。** TypeScript 不能校验 MDX frontmatter，因此使用 Zod 阻止错误内容进入构建。
5. **严格区分 Server 与 Client 模块。** 首次生产构建发现客户端搜索间接导入 `node:fs`；纯展示逻辑随后拆到 `lib/presentation.ts`。这说明类型检查和单元测试不能替代真实生产构建。
6. **镜像按 commit SHA 发布。** 部署必须能追溯到源码提交，生产流程不依赖含义可变的 `latest`。
7. **先 Compose 后 K3s。** 先理解镜像、网络、健康检查和回滚，再迁移相同运行契约，减少同时学习过多抽象。

详细决策见 `docs/adr/0001-modular-monolith-and-content-boundary.md`。

### 内容与视觉资产

- 创建了三篇示例文章，主题分别为 Next.js standalone、Repository 内容边界和 CI 质量门禁。
- `public/images/engineering-desk.png` 是首页及文章封面使用的原创生成式图片。
- 视觉方向为安静、工作导向的技术刊物，使用中性色、青绿色功能色和少量橙色信号色。
- 桌面和 Pixel 7 视口均做过实际截图检查；没有发现文字溢出或元素重叠。

### 验证记录

- `pnpm check` 通过：ESLint、TypeScript、4 个 Vitest 单元测试和生产构建。
- Next.js 生产构建成功生成 21 个路由，包括 3 篇文章和 6 个标签路径。
- Playwright 完整套件通过：7 个桌面/移动场景通过，1 个只适用于移动端的桌面项目跳过。
- `infra/scripts/deploy.sh` 已通过 `sh -n` 语法检查。
- liveness 和 readiness 在本地开发服务器均返回 HTTP 200。

### 仅创建配置、尚未在真实环境验证

- 当前 WSL 环境没有 Docker，尚未执行 `docker build` 或 `docker compose up`。
- 当前环境没有 `kubectl`，尚未执行 Kustomize 渲染、K3s 部署或 Pod 自愈实验。
- GitHub 仓库远程地址、Environment Secrets、分支保护和 VPS 部署尚未配置。
- Caddy 自动 HTTPS、GHCR 拉取、生产健康门禁和自动回滚尚未在真实 VPS 演练。
- Prometheus/Grafana 配置已创建，但尚未启动、添加仪表盘或配置告警。

### 已知缺口与后续优先级

1. 把 `lib/site.ts` 中的作者、邮箱、GitHub 和域名占位值替换为真实信息。
2. 配置 GitHub 远程仓库、分支保护、生产 Environment 和 VPS 基础安全。
3. 在本地或 VPS 完成 Docker 镜像、Compose、Caddy HTTPS 和失败回滚演练。
4. 补齐原 MVP 计划中的文章目录、标题锚点、上一篇/下一篇导航和标签筛选测试。
5. 执行 Lighthouse，记录 Core Web Vitals、SEO 和可访问性基线。
6. 给发布流水线增加 SBOM、镜像漏洞扫描和更严格的 Action 版本固定。
7. 完善应用结构化请求日志、外部 Uptime 监控、Grafana 仪表盘和告警。
8. Docker 生产稳定后，在临时子域部署 K3s 并验证滚动更新、Pod 自愈和回滚。
9. 内容工作流稳定后再进入 PostgreSQL、Drizzle、Auth.js 和管理后台阶段。

---

## 后续日志模板

复制下面的结构，并将新记录放到历史记录上方：

```markdown
## YYYY-MM-DD：本次开发主题

### 本次目标

说明要解决的问题和完成标准。

### 主要变化

- 新增或修改了什么模块；
- 用户可见行为发生了什么变化；
- 为什么选择当前实现。

### 文件职责变化

| 路径           | 变化           | 用途           |
| -------------- | -------------- | -------------- |
| `path/to/file` | 新增/修改/删除 | 文件承担的职责 |

### 接口、数据流或部署变化

记录类型、API、schema、环境变量、Secret、迁移或运行流程的变化。

### 验证

- 实际执行的命令和结果；
- 手工检查的页面或故障场景；
- 未能执行的验证及原因。

### 遗留工作

- 尚未解决的问题；
- 风险和兼容性注意事项；
- 推荐的下一步。
```
