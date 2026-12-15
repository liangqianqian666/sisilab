# 07: SEO 与分享元数据

**What to build:** 搜索引擎和社交平台能正确索引与预览站点：构建产物包含标题、描述、canonical、Open Graph / Twitter 卡片、favicon，并生成 sitemap 与 robots；在微信中分享时显示可信的标题、描述和 logo。项目弹窗不产生独立可索引 URL。

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] 构建出的 HTML 包含 title、meta description、canonical、og:title / description / type / url / image、twitter:card 与 twitter:image，`lang="zh-CN"`。
- [ ] 生成 sitemap.xml 与 robots.txt，并引用配置的站点 URL。
- [ ] favicon 存在；OG 分享图（可用占位图）以绝对 URL 提供。
- [ ] sitemap 中不出现独立项目 URL。
- [ ] E2E 或构建产物断言覆盖上述元数据。
