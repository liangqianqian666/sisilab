# 06: 联系区与社交链接

**What to build:** 页面底部 Contact 区用“聊聊 AI Agent 与产品落地”的行动号召收尾，复用微信二维码、复制微信号和展开邮箱，并提供 GitHub、B 站、公众号三个在新标签打开的社交链接。联系区不暴露 PDF、手机号或中文真实姓名。

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Contact 区渲染标题、辅助文案、微信联系与展开邮箱 CTA，行为与 Hero 一致。
- [ ] GitHub、B 站、公众号三个社交链接在新标签打开，并带 `rel="noopener"`。
- [ ] 不出现 PDF 下载、手机号或中文真实姓名。
- [ ] 微信打开 / 复制与邮箱展开 CTA 带 `data-umami-event` 属性。
- [ ] 桌面与移动端布局正常，390px 下无横向滚动。
- [ ] E2E 覆盖联系 CTA 行为和社交链接的新标签安全属性。
