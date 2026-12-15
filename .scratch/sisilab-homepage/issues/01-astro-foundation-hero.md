# 01: 搭建站点骨架并交付可用首屏（Hero）

**What to build:** 从零建立可构建、可部署的 Astro 静态站点，并让访客打开首页立即看到完整的 Hero：Sisi 的公开身份、8 年字节跳动 / 爱奇艺音视频内核背景、AI Agent 架构主张与优先级，以及可用的微信二维码、复制微信号和展开邮箱。页面同时具备固定导航、跳过链接、页脚与统一的中文文案字典，为后续区块提供稳定的布局和交互基础。不引入后端、CMS 或独立路由。

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] 构建命令产出纯静态站点，本地预览无控制台错误。
- [ ] 视觉令牌与已批准原型一致：`#F5F5F7` 背景、`#1D1D1F` 主文本、`#6E6E73` 小字、1px 高光边框、系统字体栈、仅浅色。
- [ ] Hero 文案包含公开名 `Sisi`、“8 年字节跳动 / 爱奇艺音视频内核”、AI Agent 主张，以及 AI Agent 架构 > 跨端应用落地 > Prompt 工程的优先级。
- [ ] 固定导航包含 项目 / 内容 / 联系，品牌链接回到顶部；锚点跳转不被固定头遮挡。
- [ ] 存在跳过主要内容链接、语义化地标、可见焦点样式，并遵循 `prefers-reduced-motion`。
- [ ] 所有 UI 文案来自唯一的 zh-CN 字典；站配置集中保存 publicName、claim、wechatId、email、socialLinks、analyticsId。
- [ ] “微信联系”打开含二维码占位图的弹窗；“复制微信号”写入剪贴板并出现 toast；“展开邮箱”在点击时生成 mailto 链接，静态 HTML 中不出现明文邮箱。
- [ ] 弹窗可用关闭按钮、Esc、点击背景关闭；打开时焦点进入弹窗，关闭后回到触发按钮；打开期间页面滚动锁定。
- [ ] 站内不出现 PDF、手机号或中文真实姓名。
- [ ] 三个 CTA 带 `data-umami-event` 属性。
- [ ] Playwright 冒烟测试覆盖 Hero 文案、导航锚点和三个联系 CTA。
