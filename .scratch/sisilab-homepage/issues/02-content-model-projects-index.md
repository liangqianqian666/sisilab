# 02: 内容数据模型与项目索引

**What to build:** Project 与 Content 改为由仓库内本地文件驱动，并在构建时按 spec 的字段契约校验；访客在 Projects 区看到 4–6 个项目卡片，两个 AI 旗舰（Muse 写文助手、体感小游戏）视觉更突出，一个音视频底层项目横跨整行，其余为统一卡片；每张卡可快速扫读封面、标题、一句话摘要、年份、角色和 2–4 个技术标签。无效数据或引用了不存在 Content 的 Project 必须让构建失败。

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Project 与 Content 集合按 spec 字段建立 Zod 契约，Project 的 relatedContent 能校验所引用的 Content slug。
- [ ] 缺少必填字段、标签数量越界或引用不存在的 Content slug 时构建失败，并给出可定位的错误。
- [ ] Projects 区按数据中的 order 渲染，2 个 featured 卡片得到更大的视觉权重，1 个 wide 卡片横跨整行。
- [ ] 卡片展示封面占位、标题、一句话摘要、年份、角色和 2–4 个技术标签。
- [ ] 桌面双列、移动端单列，390px 下无横向滚动。
- [ ] 区块标签与文案来自 zh-CN 字典；占位文案与封面按 spec 明确标注为占位。
- [ ] E2E 在 1440px 和 390px 下断言卡片数量、字段、featured/wide 布局。
