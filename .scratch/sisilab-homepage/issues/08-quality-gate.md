# 08: 无障碍、性能与端到端质量门禁

**What to build:** 整站达到上线门槛：针对生产构建启动站点，用 Playwright 覆盖所有用户可见行为；键盘、读屏、减少动态效果、无 JavaScript、390px 视口均可正常使用；移动端 Lighthouse 性能 ≥95、4G 节流下 LCP <1.5s；axe 无 critical 违规；无效内容数据仍会阻止构建。发现的问题在本票内修复。

**Blocked by:** 02, 03, 04, 05, 06, 07

**Status:** ready-for-agent

- [ ] Playwright 套件针对生产构建运行，覆盖各区块、项目卡、项目弹窗、深链、微信弹窗、复制 toast、邮箱展开和外链。
- [ ] axe 扫描无 critical 违规（地标、标签、对比度、弹窗命名）。
- [ ] 纯键盘可完成导航、打开/关闭项目弹窗、放大架构图、打开/关闭微信弹窗。
- [ ] 390px 视口下所有区块无横向溢出。
- [ ] `prefers-reduced-motion: reduce` 下 reveal 与过渡动画被禁用。
- [ ] 禁用 JavaScript 时 Hero、Projects、Content、Contact 的核心内容仍可读。
- [ ] 移动端 Lighthouse 性能 ≥95，4G 节流下 LCP <1.5s。
- [ ] 故意非法的 Project / Content 数据仍会导致构建失败，并有回归测试。
- [ ] 无自动播放的音频或视频，控制台无错误。
