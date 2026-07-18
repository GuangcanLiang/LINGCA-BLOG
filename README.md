# 工程手记

面向计算机科学学习与工程实践的中文个人博客。首版以仓库内 MDX 为内容源，并保留迁移 PostgreSQL 与自建管理后台的稳定边界。

## 项目文档

- [开发日志](docs/development-log.md)
- [长期学习与实施路线图](docs/roadmap.md)
- [生产运行手册](docs/operations.md)
- [架构决策记录](docs/adr/0001-modular-monolith-and-content-boundary.md)

## 本地运行

环境要求：Node.js 22+、Corepack、pnpm。

```bash
corepack enable
pnpm install
cp .env.example .env.local
pnpm dev
```

打开 <http://localhost:3000>。站点信息集中在 `lib/site.ts`，文章位于 `content/posts`。

## 质量检查

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

## Docker Compose

```bash
DOMAIN=blog.example.com docker compose up -d --build
curl https://blog.example.com/api/health/ready
```

Caddy 自动申请 HTTPS 证书，因此域名必须提前指向服务器，并允许公网访问 `80/443`。本地只验证应用时可直接运行 `docker build` 和容器的 `3000` 端口。

## GitHub Actions 部署

创建受保护的 `production` Environment，并添加：

| Secret | 用途 |
| --- | --- |
| `DEPLOY_HOST` | VPS 地址 |
| `DEPLOY_USER` | 仅有 Docker 和项目部署权限的用户 |
| `DEPLOY_SSH_KEY` | 对应受限部署用户的私钥 |
| `DEPLOY_PATH` | VPS 上的仓库绝对路径 |
| `DOMAIN` | 正式域名 |

VPS 的部署目录需要检出本仓库，并确保 `infra/scripts/deploy.sh` 可执行。Release workflow 构建以 commit SHA 标记的 GHCR 镜像，部署脚本在 readiness 失败时恢复上一镜像。

## K3s 迁移

1. 安装 K3s 和 cert-manager。
2. 替换 `infra/k8s` 内的仓库、镜像标签、域名和 ACME 邮箱占位符。
3. 先在临时子域验证：`kubectl apply -f infra/k8s/cluster-issuer.yaml && kubectl apply -k infra/k8s/overlays/production`。
4. 验证探针、Pod 重建、滚动更新和回滚，再切换正式域名。
5. 手工流程稳定后安装 Argo CD，并应用 `infra/k8s/argocd-application.yaml`。

单节点 K3s 适合学习生产方法，但不具备多故障域高可用能力。

## 监控

监控服务只绑定本机回环地址，应通过 SSH tunnel 访问：

```bash
cd infra/monitoring
GRAFANA_ADMIN_PASSWORD='replace-me' docker compose -f compose.monitoring.yml up -d
ssh -L 3001:127.0.0.1:3001 user@server
```

生产环境还应配置外部可用性监控和异地备份。不得把真实 Secrets、数据库备份或 `.env` 提交到公开仓库。

## 演进方向

`ContentRepository` 是内容读取边界。动态阶段增加 PostgreSQL 实现、Drizzle migration 和受保护的管理后台；公开页面继续依赖相同接口和 `/posts/{slug}` URL。数据库正文使用 Markdown，不接受任意用户提交的 MDX 组件代码。
