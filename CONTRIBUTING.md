# 参与贡献

1. 使用 Node.js 24，执行 `npm ci`。在独立分支中修改代码，行为变更请附回归测试。
2. 用 `npm test` 和 `npm run build` 验证更改。更新 Compose 时使用测试配置运行 `docker compose config --quiet`。
3. 确认 `git diff --cached` 不含实际地址、账号、密钥、截图、构建文件或本地配置。工作流应默认停用，清除 `pinData`、凭据引用、实例及子工作流标识，并保留 Header Auth 要求。
4. PR 中说明用途、测试结果及部署配置是否有变化。安全问题请按 [SECURITY.md](SECURITY.md) 私下报告。
