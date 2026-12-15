# sisilab 个人主页

Status: ready-for-agent

## Problem Statement

Sisi 是一位有 8 年字节跳动 / 爱奇艺音视频内核经验的工程师，正在求职。目标是让技术 Leader / 面试官快速判断其 AI Agent 架构与跨端落地能力，同时让 HR 完成关键词与资历匹配。当前没有个人主页，Project 与 Content 散落在 B 站、公众号和私有项目里，而 PDF 简历顶部需要一个链接；现有内容平台无法在一个页面里同时回答"我是谁、做过什么、技术深度如何、如何联系"。

## Solution

一个部署在 `sisilab.me` 的**单页静态个人主页**：

- **Hero** 立即传达身份、8 年大厂音视频内核背景、AI Agent 架构主轴与联系方式。
- **Projects** 展示 2 个 AI 旗舰 Project + 1 个音视频底层 Project，弹窗展开架构图、技术挑战与关联 Content。
- **Content** 以轻量卡片索引最近 8–12 条 B 站 / 公众号内容，点击外链。
- **Contact** 提供微信二维码 / 复制微信号、点击展开邮箱、社交链接；不公开 PDF、手机号、中文姓名。
- 全站中文、浅色 Apple 极简、移动端优先、首屏极速、纯静态、零后端。

## User Stories

1. As an HR, I want to see Sisi's role and 8-year big-company background immediately, so that I can decide whether the profile matches the job.
2. As a hiring manager, I want to see the AI Agent Projects first, so that I can evaluate technical depth without downloading a resume.
3. As a hiring manager, I want to open a Project's detail in a modal, so that I can inspect architecture and challenges without losing my place.
4. As a hiring manager, I want to read the architecture diagram, key technical challenges, and solutions, so that I can judge engineering maturity.
5. As a hiring manager, I want to jump from a Project to its related Content, so that I can see how the work was explained or demoed.
6. As a visitor, I want a direct URL for a specific Project, so that I can share it with someone.
7. As a mobile visitor, I want the page to fit the screen without horizontal scrolling, so that I can read comfortably.
8. As a mobile visitor on 4G, I want the first screen to render quickly, so that I do not abandon the page.
9. As a visitor, I want no autoplaying audio or video, so that the page stays quiet and fast.
10. As a recruiter, I want to open a WeChat QR code and copy the WeChat ID, so that I can contact Sisi.
11. As an overseas or non-WeChat recruiter, I want to reveal an email address, so that I can still reach out.
12. As a privacy-conscious visitor, I want no phone number or PDF download exposed, so that the site does not leak sensitive information.
13. As a visitor, I want to see the company names and years, so that I can verify the claimed background.
14. As a visitor, I want to browse recent videos and articles with platform and date, so that I can assess recency and expertise.
15. As a visitor, I want a link to the full Bilibili channel, so that I can explore more Content.
16. As a visitor, I want Project cards to show title, one-line summary, year, role, and 2–4 tech tags, so that I can scan quickly.
17. As a visitor, I want flagship Projects to stand out visually, so that I know where to start.
18. As a visitor, I want architecture diagrams to be zoomable, so that I can read details on a small screen.
19. As a keyboard user, I want to open and close dialogs with the keyboard and keep focus managed, so that I can navigate without a mouse.
20. As a visitor who prefers reduced motion, I want animations disabled, so that the page is comfortable.
21. As a visitor, I want anchor navigation to account for the fixed header, so that headings are not hidden.
22. As a visitor without JavaScript, I want the core profile, Projects, and Content readable, so that I am not blocked.
23. As a visitor, I want external links to open safely in a new tab, so that the site remains open.
24. As a visitor, I want Chinese UI copy throughout, so that the page matches my language.
25. As Sisi, I want to add or edit a Project by editing a local file, so that maintenance is low.
26. As Sisi, I want invalid Project or Content data to fail the build, so that broken entries never ship.
27. As Sisi, I want a single i18n dictionary, so that English can be added later without rewriting components.
28. As Sisi, I want the site to deploy on Cloudflare Pages with zero ICP filing, so that I can launch quickly.
29. As Sisi, I want page views and CTA click counts, so that I can see what recruiters respond to.
30. As Sisi, I want no CMS or backend, so that the site stays cheap and low-maintenance.
31. As a search engine or social platform, I want title, description, OG tags, sitemap, and robots, so that the page can be indexed and shared.
32. As a visitor sharing the link in WeChat, I want a polished title, description, and logo preview, so that the link looks credible.
33. As Sisi, I want the site to remain visually consistent with the approved Apple-minimal prototype, so that the brand feels reliable and professional.
34. As a visitor, I want the closing of a Project modal to restore the page URL cleanly, so that refreshing or sharing does not reopen an unexpected modal.
35. As a recruiter, I want the three social links at the bottom of Contact, so that I can verify Sisi's work on GitHub and Bilibili if I want more.

## Implementation Decisions

- **Domain model** follows `CONTEXT.md`: `sisilab` is a single-author brand; `Sisi` is the only public identity; a **Project** is an outcome with an independent goal and deliverable; **Content** is an externally published media item; one Project can relate to many Contents, and a Content can stand alone. Do not drift to glossary-avoided synonyms such as 作品 / 案例 for Project.
- **ADR-0001** governs the shape: single-page index site; Content is index-only with external links, not self-hosted bodies; Project details use a modal with `#project-<slug>` deep links; no independent Project routes.
- **ADR-0002** governs deployment: Cloudflare Pages + `sisilab.me`; zero ICP filing; accept mainland latency jitter and weak Baidu indexing.
- **Stack**: Astro static output + Tailwind CSS, TypeScript strict. System font stack, no webfont.
- **Sections and order**: Hero → Projects → Content → Contact. Fixed nav: 项目 / 内容 / 联系; the logo returns to top.
- **Hero**: public name `Sisi`; "8 年字节跳动 / 爱奇艺音视频内核底蕴"; claim "把 AI Agent 做成真正可落地的产品。"; priority AI Agent 架构 > 跨端应用落地 > Prompt 工程; no autoplay media; CTA WeChat contact + copy WeChat ID + hidden email. No PDF, phone, or Chinese name.
- **Contact**: WeChat QR in a dialog; copy WeChat ID with toast; click-to-reveal email (base64 / click-time rendering is acceptable basic anti-scrape); social links GitHub / B 站 / 公众号. Keep the social links — they are an intentional trust signal.
- **Projects**: 4–6 total; 2 AI flagships (Muse 写文助手, 体感小游戏) get larger cards; 1 wide audio/video engineering Project; remaining Projects uniform. Card fields: cover, title, one-line summary, year, role, 2–4 tech tags, `featured` flag, order.
- **Project detail modal**: overview → static SVG architecture diagram (zoomable) → 2–3 "challenge → solution" items → related Content cards → optional Demo / repository links.
- **Content**: 8–12 items; desktop 3–4 columns, mobile 1–2 columns; fields: title, platform (Bilibili / WeChat), URL, published date, thumbnail, optional related Project; no vanity metrics; section footer links to the full Bilibili channel.
- **Data source**: local Markdown / JSON in the repo, Astro content collections with Zod schemas, build-time validation; no CMS, database, or backend.
- **Decision-level schemas**:
  - Project: `slug`, `title`, `tagline`, `year`, `role`, `tags` (2–4), `cover`, `featured`, `order`, `architecture` (`src`, `alt`), `challenges` (2–3 × `title` / `problem` / `solution`), `relatedContent` (slugs), optional `demoUrl`, optional `repoUrl`.
  - Content: `title`, `platform` (`bilibili` | `wechat`), `url`, `publishedAt`, `thumbnail`, optional `relatedProject`.
  - Site config: `publicName` (`Sisi`), `claim`, `wechatId`, `email`, `socialLinks`, `analyticsId`.
- **i18n**: one `zh-CN` dictionary for all UI copy (nav, section headings, CTA labels, modal labels, empty states, footer) with a typed helper. No locale routing in this iteration.
- **Visual system**: Apple-minimal. Background `#F5F5F7`, primary text `#1D1D1F`, secondary `#86868B`, small-text accessible variant `#6E6E73`; 1px high-light borders, backdrop blur, soft shadows; large refined headings and generous whitespace; light mode only.
- **Interaction**: native `<dialog>` with focus management, Esc / backdrop close, scroll lock; `#project-<slug>` opens on load; closing clears the hash; reduced-motion support; core content is server-rendered and readable without JavaScript.
- **Performance**: no autoplay media; LCP < 1.5s on 4G; Lighthouse mobile ≥ 95; near-zero first-screen JS; inline SVG covers and diagrams; system fonts.
- **SEO**: indexable; sitemap, robots, title / description, Open Graph and Twitter card. Project modals are not individually indexed.
- **Analytics**: Umami Cloud (cookieless, no consent banner) for page views and custom events for WeChat open / copy and email reveal. Emit `data-umami-event` attributes now; wire the script when the account and website ID exist.
- **Accessibility**: semantic landmarks, skip link, keyboard-operable dialogs, visible focus, alt text for covers and diagrams, contrast-compliant small text, `prefers-reduced-motion`.
- **Deployment**: Cloudflare Pages builds from the repo; `sisilab.me` custom domain; HTTPS.
- **Prototype reference**: the approved visual prototype is the source of truth for layout, tokens, and interactions; production implementation should preserve its look while moving to Astro components.

## Testing Decisions

- **One seam**: end-to-end tests against the built static site. Build with the project's build command, serve the production output, and drive it with Playwright (Chromium).
- **Why this seam**: the site is a static, content-driven page; user-visible behavior is the rendered page plus dialog interactions. This seam covers rendering, hash routing, responsive layout, and accessibility without introducing a second unit seam.
- **Schema contract**: invalid Project / Content data must fail the build. The build failure is the test for the content schema; no separate schema unit tests.
- **Test external behavior only**: rendered sections and copy, Project card fields, modal open / close, deep link on load, hash cleanup, WeChat dialog, copy WeChat toast, email reveal, external links, no autoplay media, no horizontal overflow at 390px, no console errors.
- **Accessibility smoke**: run axe on the page; assert no critical violations (landmarks, labels, contrast, dialog naming).
- **Keyboard**: Tab to a Project card, Enter opens the modal, Esc closes it, focus returns to the trigger.
- **Motion**: with `prefers-reduced-motion: reduce`, reveal transitions are disabled.
- **Prior art**: none in the repo (greenfield). The approved prototype was manually validated with headless Chrome at 1440px and 390px; those scenarios seed the E2E suite.
- Tests must assert user-visible outcomes, not class names or component internals.

## Out of Scope

- English version and locale routing (only the dictionary seam is prepared).
- Self-hosted article bodies or a blog.
- Headless CMS, database, backend, or contact form.
- Independent Project routes and per-Project SEO.
- PDF resume hosting / download, phone number, Chinese real name.
- Dark mode.
- Search, comments, newsletter, PWA / offline.
- Domain purchase, DNS setup, ICP filing.
- Real Umami account / script integration and dashboards.
- Real Project / Content copy and final cover / diagram assets.
- Automated visual regression screenshots (can be added later).

## Further Notes

- All Project / Content copy and dates in the prototype are placeholders; the audio/video Project is explicitly labeled as a sample. Real content will replace them.
- The hero claim, 8-year background, company names (ByteDance, iQiyi), and priority order are fixed inputs from the user.
- Social links are intentionally kept per user confirmation.
- `sisilab.me` was checked via RDAP and appeared unregistered, but must be confirmed at a registrar before purchase.
- Small text uses `#6E6E73` instead of `#86868B` to satisfy 4.5:1 contrast; `#86868B` remains for decorative labels and borders.
- Closing a Project modal must clear the hash; opening `#project-<slug>` must open the matching modal.
- The no-JS requirement applies to core content; the interactive modal is JS-enhanced, and its content should be present in the DOM so it remains accessible.
- ADR-0001 and ADR-0002 govern this work. If a future decision conflicts with either, surface it rather than silently overriding.
