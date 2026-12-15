# 04: 项目详情弹窗与深链

**What to build:** 访客点击项目卡打开原生对话框，查看该项目的概述、角色与技术标签、架构图、2–3 个“挑战 → 方案”、关联 Content 卡片，以及可选的 Demo / 仓库链接；可用键盘与 Esc 关闭，关闭后焦点回到触发卡片。直接访问 `#project-<slug>` 会打开对应项目；关闭或用 `history.replaceState` 清理 hash 后不会刷新页面，也不会意外重开。无 JavaScript 时，Hero、Projects、Content 等核心内容仍可读，项目详情内容也已存在于 DOM 中。

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] 点击任一项目卡打开对应项目的详情弹窗，字段与该项目数据一致。
- [ ] 详情包含概述、架构图、2–3 个“挑战 → 方案”、关联 Content 和可选 Demo / 仓库链接。
- [ ] Tab 到项目卡后 Enter 可打开；Esc 关闭；关闭后焦点回到触发卡片。
- [ ] 关闭按钮与点击背景均可关闭；打开期间页面滚动锁定。
- [ ] 加载 `#project-<slug>` 时自动打开匹配项目；关闭时用 `history.replaceState` 清理 hash 且不刷新页面；hashchange 同步弹窗状态。
- [ ] 未知 slug 不打开弹窗、不抛错。
- [ ] 项目详情内容服务端渲染进 DOM；禁用 JS 时核心页面仍可读，详情内容不作为模态展示。
- [ ] 弹窗有可访问名称，关闭按钮有可访问标签。
- [ ] E2E 覆盖打开/关闭、深链加载、hash 清理、焦点归还和键盘操作。
