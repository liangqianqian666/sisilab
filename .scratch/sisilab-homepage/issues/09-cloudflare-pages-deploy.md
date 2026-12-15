# 09: Cloudflare Pages 部署配置与上线清单

**What to build:** 仓库包含 Cloudflare Pages 发布所需的构建配置和上线文档；人工在 Cloudflare 连接仓库、绑定 `sisilab.me` 并启用 HTTPS 后，站点可从生产 URL 访问。域名购买、DNS 与 ICP 备案不在本票范围内。由于需要 Cloudflare 账号和注册商操作，本票标记为 ready-for-human。

**Blocked by:** 08

**Status:** ready-for-human

- [ ] 仓库文档记录构建命令、输出目录、Node 版本和站点 URL 配置。
- [ ] 构建产物可直接由 Cloudflare Pages 静态托管，无需服务端。
- [ ] 上线清单覆盖：在注册商确认 `sisilab.me` 可注册、购买 / 转入、Cloudflare 添加自定义域名、HTTPS、验证生产 URL。
- [ ] 仓库不提交任何密钥或账号凭据。
- [ ] 上线后冒烟：首页加载、`#project-<slug>` 深链、微信与邮箱 CTA 均正常。
