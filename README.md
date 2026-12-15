# sisilab

Sisi 的个人主页（AI Agent / 跨端应用）。

- 线上（过渡）：<https://liangqianqian666.github.io/sisilab/>
- 页面入口：[`index.html`](index.html)
- 视觉原型（已批准的设计基准）：[`prototype/index.html`](prototype/index.html)
- 领域模型：[`CONTEXT.md`](CONTEXT.md)；架构决策：[`docs/adr/`](docs/adr/)
- 规划与 issue：[`.scratch/sisilab-homepage/spec.md`](.scratch/sisilab-homepage/spec.md)

## 部署

GitHub Pages 直接托管 `main` 分支根目录（`.nojekyll` 关闭 Jekyll 处理）。
修改 `index.html` 后提交并推送 `main` 即自动发布。

后续按 ADR-0002 迁移到 Astro + Cloudflare Pages + `sisilab.me`。
