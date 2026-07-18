# 生产运行手册

## 首次上线

1. 创建非 root 部署用户，配置 SSH Key，关闭 root 与密码登录。
2. 防火墙只开放 SSH、HTTP 和 HTTPS；将域名解析到 VPS。
3. 安装 Docker Engine 与 Compose plugin，将部署用户加入受限 Docker 操作流程。
4. 检出仓库，配置 GitHub `production` Environment secrets。
5. 手动触发 Release workflow，检查 `/api/health/live` 与 `/api/health/ready`。

注意：Docker 组权限等价于主机 root 权限。更严格的环境应使用 rootless Docker 或把部署动作限制为 root 管理的固定命令。

## 故障判断

- 域名不可达：检查 DNS、云防火墙、主机防火墙和 Caddy 日志。
- 返回 502：检查 `docker compose ps`、应用健康状态与容器日志。
- readiness 失败：验证 MDX 数据是否通过 schema，以及应用版本 SHA。
- 证书失败：确认 `80/443` 公网可达，域名没有指向旧地址。

## 回滚演练

部署脚本会在 `.deploy/current-image` 保存上一成功镜像。发布一个故意返回 503 的 readiness 版本，确认 workflow 失败且旧版本恢复。演练后记录检测时间、恢复时间与遗漏步骤。

## 备份

- 文章与应用配置由远程 Git 仓库保存。
- 备份 Caddy 数据卷，保留恢复证书状态所需数据。
- 引入 PostgreSQL 后，每日生成加密备份并复制到另一故障域；每季度执行恢复演练。
