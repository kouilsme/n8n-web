# 部署与鉴权

## 本地开发

按 [README](../README.md) 创建 `backend/.env`，使用 `--env-file backend/.env -f docker-compose.dev.yml`。数据库与 API 默认只映射到本机。Compose 根据 `POSTGRES_PASSWORD` 构造连接串，请使用随机十六进制密码。若在宿主机直接启动 Node，请同时替换 `DATABASE_URL` 中的密码。

```sh
docker compose --env-file backend/.env -f docker-compose.dev.yml up -d --build backend
npm run dev
# 停止容器，保留数据卷
docker compose --env-file backend/.env -f docker-compose.dev.yml down
```

## n8n

1. 按需导入模板。检查所有 Code 节点、存储路径、子工作流及外部请求。为模型和 Dify 单独建立凭据，勿与应用入口共用密钥。
2. 在 n8n 创建 Header Auth 凭据。Header Name 为 `X-Webhook-Secret`，Value 为独立随机值（建议 32 随机字节的十六进制表示）。为所有 Webhook 节点选择该凭据，后端配置相同的 `N8N_WEBHOOK_SECRET`。不要在工作流输出、固定数据或日志中保留请求头。
3. 按需自定义路由。启用后复制 **Production URL** 到 `XHS_*` 和 `DOUYIN_*`。示例中的图文操作和重新生图共用入口；如分开实现，应分别设置。未实现的可选接口设为空。只使用自己控制的 HTTPS 目标，不经重定向；后端会将同一鉴权头发给所有已配置的工作流请求。
4. 重新创建后端容器以应用新配置。在隔离环境确认无凭据请求被拒绝，再测试正常启动、查询和审核。建议额外限制 n8n 入口来源。客户端需要下载文件时，提供有时效的签名链接，不要将密钥放在 URL 中。

兼容旧部署：未设置 `N8N_WEBHOOK_SECRET` 时后端不附加鉴权头，新模板将拒绝该请求。升级旧工作流时须同步配置 n8n 与后端；更改仓库不会更改运行中的 n8n 实例。

## 生产部署

在服务器项目根目录执行 `cp production.env.example .env`，限制文件访问权限。与本地开发分开生成以下值：

- `POSTGRES_PASSWORD`：新数据库的随机十六进制密码。将 `DATABASE_URL` 中的 `REPLACE_WITH_HEX` 换成同一密码。使用其他用户名或数据库名时同步修改连接串。
- `SESSION_SECRET`、`ADMIN_INITIAL_PASSWORD`、`N8N_WEBHOOK_SECRET`：各自独立随机生成。`ADMIN_EMAIL` 改成管理员邮箱。
- `FRONTEND_ORIGIN`：浏览器实际使用的 HTTPS 来源，无路径和末尾斜杠。保持 `COOKIE_SECURE=true`。`PUBLIC_BASE_URL` 用于拼接公开参考图地址，请勿上传私密图片。
- 配置好上节中的服务端工作流地址。在应用前部署 HTTPS 反向代理，防火墙只允许代理访问应用端口。维护 PostgreSQL 和上传卷的备份。

```sh
docker compose config --quiet
docker compose up -d --build
```

Compose 默认从源码构建，不再依赖特定 Docker Hub 账号。发布镜像需手动运行 GitHub Actions 的 Docker 工作流，并自行配置 `DOCKERHUB_USERNAME` 与 `DOCKERHUB_TOKEN`。不要打印完整的 `docker compose config` 到公共日志。

后端启动时执行数据库迁移和管理员初始化。**修改环境变量不会重置已有数据库用户或管理员的密码**，请在对应系统中另行轮换。升级时保留现有卷，先备份，不要用 `down -v` 作为更新操作。
