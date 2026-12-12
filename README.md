# WorkflowStudio

用 React 工作台管理 n8n 内容生成任务。支持图文草稿确认、图片审核、视频分镜修改和任务历史。后端负责登录、任务归属、上传与工作流调用，浏览器只访问应用 API。

```text
浏览器 → Vite（开发）或 Nginx（生产） → Express → PostgreSQL
                                           └─→ n8n → 自选模型服务
```

## 快速开始

需要 Node.js 24、npm、Docker 和 Docker Compose v2 或更新版本。n8n 和模型服务需自行准备，不包含在 Compose 中。

```sh
npm ci
cp backend/.env.example backend/.env
```

编辑 `backend/.env`。分别为 `POSTGRES_PASSWORD`、`SESSION_SECRET`、`ADMIN_INITIAL_PASSWORD`、`N8N_WEBHOOK_SECRET` 生成独立随机值。每次运行以下命令生成一个值，保存在本地，不要提交：

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

开发版 Compose 会自动构造数据库连接串。填写管理员邮箱，再启动服务：

```sh
docker compose --env-file backend/.env -f docker-compose.dev.yml up -d --build backend
npm run dev
```

打开 <http://localhost:3000>，用配置的管理员账号登录。未接入 n8n 时，可在 `src/config.js` 将 `MOCK_ENABLED` 临时设为 `true` 预览任务流程；登录仍需要后端。使用真实工作流前先替换示例地址。

## 接入 n8n

| 模板 | 示例入口 | 还需配置 |
| --- | --- | --- |
| [n8nwebtests.json](n8nwebtests.json) | 图文启动、操作、状态查询 | DeepSeek 凭据、生图子工作流 |
| [n8nweb.json](n8nweb.json) | 简化版图文启动、操作 | 另建状态查询接口、绑定模型及子工作流 |
| [douyin.json](douyin.json) | 视频启动、状态查询、操作 | Dify 地址、凭据和存储；完整视频流程需补充节点 |

模板是起点，不包含真实凭据、执行记录或完整的下游工作流。导入后默认停用。给每个 Webhook 选择 **Header Auth** 凭据，名称填 `X-Webhook-Secret`，值与后端 `N8N_WEBHOOK_SECRET` 相同。绑定第三方凭据，核对路由和存储，再启用工作流。把 n8n 的 Production URL 写入后端环境文件，不要写入前端或 `VITE_*`。

- [部署、鉴权与升级](docs/deployment-auth-platform.md)
- [工作流接口字段](docs/webhook-contract.md)
- [图文流程参考](docs/article-workflow.md) · [视频流程参考](docs/video-workflow.md)

## 开发与贡献

```sh
npm test
npm run build
```

测试覆盖前端请求与轮询、后端任务处理、Webhook 鉴权和模板脱敏。提交 PR 前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。不要将敏感资料发到公开 Issue，参见[安全说明](SECURITY.md)。

## 许可

项目代码采用 [MIT](LICENSE) 许可。n8n、第三方模型、服务和依赖遵循各自的许可与服务条款。
