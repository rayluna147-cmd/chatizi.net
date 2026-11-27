import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const docs = {
  'README.md': `# 查梯子 CHAtizi（chatizi.net）— INDEX LAB 动态索引实验室

独立原创中文网络服务查询、机场推荐、品牌档案、套餐价格研究与深度评测平台。

- 正式域名：https://chatizi.net/
- 视觉主题：INDEX LAB 动态索引实验室（陶瓷白 #F4F2EC · 朱砂红 #E43623 · 石墨黑 #20201E · 钛银 #B4B8B7）
- 技术栈：Astro 5 (output: static) + TypeScript + 原生 CSS + Three.js + GSAP/ScrollTrigger + Pagefind + Cloudflare Pages

## 常用命令
- \`npm run dev\`：启动本地开发服务器
- \`npm run build\`：执行 Astro 静态构建、Pagefind 中文索引、Sitemap/IndexNow 清单生成与全站质量校验
- \`npm run preview\`：启动本地生产预览服务器（Windows 可直接双击 \`打开网站预览.bat\`）
- \`npm run seo:audit\`：输出 Sitemap 与评测字数审计
- \`npm run indexnow:dry\`：IndexNow 差异化提交预演
`,
  'AGENTS.md': `# AGENTS.md — 查梯子 CHAtizi 永久开发规范

1. **独立原创**：查梯子（chatizi.net）采用独立 INDEX LAB 视觉与内容体系，严禁复用任何旧站点代码、样式或文案。
2. **核心目标**：第一目标搜索引擎为 Microsoft Bing 中文搜索，第一核心关键词为“机场推荐”，归属路径 \`/find/\`。
3. **固定品牌白名单与顺序（01—06）**：
   - 01 光年梯（guangnianti，PRIMARY，18元/月，120GB，GNT80）
   - 02 极连云（jilianyun，FEATURED，18元/月，100GB，JLY888）
   - 03 快狸（kuaili，FEATURED，15元/月，50GB，kl888）
   - 04 速界（sujie，PARTNER，15元/月，50GB，sujie888）
   - 05 边缘节点（edgenova，PARTNER，25元/月，100GB，xk808）
   - 06 可信云（kexinyun，PARTNER，15元/月，60GB，kxy80）
4. **真实数据原则**：所有价格、流量、优惠码与推广链接统一读取自 \`src/data/providers.json\`，禁止硬编码，禁止虚构测速与折后价，严格保留可信云推广链接中的双斜杠。
`,
  'PROJECT_CONTEXT.md': `# 项目背景（PROJECT_CONTEXT）

查梯子（CHAtizi）定位为“查清楚，再选择（FIND. CHECK. COMPARE.）”的专业中文网络服务查询平台。面向从零基础新手到进阶网络用户，通过真实品牌档案、交互式预算与流量工作台、六篇深度评测、八篇横向对比及百余篇专题与百科，实现自然搜索流量获取与多品牌合规商业转化。
`,
  'PROJECT_HANDOVER.md': `# 项目交接文档（PROJECT_HANDOVER）

- 本地项目根目录：\`d:\\Users\\asus\\Desktop\\博客\\chatizi.net\`
- 静态构建产物：\`dist/\`（109 个静态 HTML 页面 + Pagefind 中文索引 + Sitemap + Robots + RSS）
- Cloudflare Pages Functions：\`functions/go/[slug].js\`（白名单 302 跳转，支持可选 D1 点击统计）
- Windows 一键预览：双击根目录 \`打开网站预览.bat\` 即可启动本地 HTTP 服务并打开浏览器。
`,
  'DEVELOPMENT_STATUS.md': `# 开发状态报告（DEVELOPMENT_STATUS）

- 框架初始化与静态构建：已完成
- INDEX LAB 视觉系统与 Three.js 三维档案装置：已完成
- GSAP + ScrollTrigger 动效与红色档案遮罩页面转场：已完成
- 六大品牌统一数据库与白名单校验：已完成
- 六篇独立深度评测 + 八篇品牌横向对比 + 10 篇一级/二级专题 + 8 篇客户端指南 + 12 篇网络百科 + 42 篇长尾研究笔记：已完成
- Pagefind 中文全文搜索 + Sitemap + Robots + RSS + IndexNow 工程：已完成
- 外部待授权事项：GitHub 独立远程仓库地址与推送凭证、Cloudflare Pages 账户部署授权。
`,
  'ARCHITECTURE.md': `# 技术架构文档（ARCHITECTURE）

- 框架：Astro 5（\`output: 'static'\`，\`trailingSlash: 'always'\`）
- 数据层：\`src/data/*.json\` + \`src/lib/providers.ts\` 单一数据源
- 内容层：Astro Content Collections（\`reviews\`, \`comparisons\`, \`topics\`, \`clients\`, \`wiki\`, \`notes\`）
- 交互与动效：首页按需加载 \`src/webgl/IndexLabScene.ts\`（Three.js），全局由 \`src/motion/index-lab-motion.ts\`（GSAP/ScrollTrigger）驱动，普通文章页不加载 WebGL。
- 商业跳转：\`functions/go/[slug].js\`（白名单 302）+ 静态直链双保险。
`,
  'DESIGN_SYSTEM.md': `# 视觉设计规范（DESIGN_SYSTEM — INDEX LAB）

- 主背景：陶瓷白 \`#F4F2EC\`
- 次级背景：档案纸 \`#E4DDD1\`
- 品牌主色：朱砂红 \`#E43623\`
- 主要文字：石墨黑 \`#20201E\`
- 辅助金属色：钛银 \`#B4B8B7\`
- 辅助边框：\`#D0CFC7\` / 次级文字 \`#62625D\`
- 图形语言：直角精密网格、档案编号、大型数字刻度、非对称杂志排版、无飞机/盾牌/地球套路图标。
`,
  'MOTION_DESIGN_SYSTEM.md': `# 动效设计规范（MOTION_DESIGN_SYSTEM）

- 首页三维机械档案装置：6 组可展开档案板 + 金属索引轨道 + 指针视差 + 滚动展开 + 离屏自动暂停 + WebGL 不可用降级。
- 页面转场：Astro ClientRouter + 4 栏朱砂红机械折页遮罩。
- 交互动效：磁吸按钮、机械折页抽屉、动态流量刻度尺、顶部阅读进度条、导航栏一键“减少动画”开关及 \`prefers-reduced-motion\` 完整支持。
`,
  'SEO_GEO_STRATEGY.md': `# SEO 与 GEO 架构策略（SEO_GEO_STRATEGY）

- 第一目标引擎：Microsoft Bing 中文搜索；第二：Google；第三：AI 搜索 / Copilot / ChatGPT Search。
- 关键词归属：第一核心词“机场推荐”归属 \`https://chatizi.net/find/\`；首页承接品牌词“查梯子”与全站入口。
- 结构化数据：Organization、WebSite、CollectionPage、Article、BreadcrumbList、ItemList、Service、FAQPage，稳定 \`@id\` 互联，严禁虚构 AggregateRating。
`,
  'BRAND_WHITELIST.md': `# 正式推广品牌白名单（BRAND_WHITELIST）

仅允许以下六个品牌进入本站商业推荐体系（推广链接逐字符锁定）：
1. 光年梯（guangnianti）：\`https://gnt001.gntvipaff.cc/#/?code=FRrxGbbY\` | 优惠码 \`GNT80\`
2. 极连云（jilianyun）：\`https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW\` | 优惠码 \`JLY888\`
3. 快狸（kuaili）：\`https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY\` | 优惠码 \`kl888\`
4. 速界（sujie）：\`https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w\` | 优惠码 \`sujie888\`
5. 边缘节点（edgenova）：\`https://wep.edgenovaaff.com/#/?code=4wmwcLDL\` | 优惠码 \`xk808\`
6. 可信云（kexinyun）：\`https://everett7623.kosingaff.com//#/?code=4PQnpXx6\` | 优惠码 \`kxy80\`（严格保留双斜杠）
`,
  'BRAND_DATA_SCHEMA.md': `# 品牌数据结构说明（BRAND_DATA_SCHEMA）

统一数据源位于 \`src/data/\`：
- \`providers.json\`：品牌核心元数据、固定顺位、价格、流量、优惠码、推广链接、优缺点与适用人群
- \`plans.json\`：套餐明细与标称单位流量成本
- \`affiliates.json\`：推广白名单映射
- \`editorial-ranking.json\`：编辑顺位策略说明
- \`evidence.json\`：已核实字段与待补充独立实测字段审计记录
`,
  'EDITORIAL_RANKING.md': `# 综合推荐顺序说明（EDITORIAL_RANKING）

本站默认 01—06 顺位为指定编辑推荐与商业推广优先级顺序，非独立测速排行榜。用户可在 \`/find/\` 和 \`/pricing/\` 工作台按折前价格、标称月流量或标称单位流量成本自由重排。
`,
  'BRAND_REVIEW_INVENTORY.md': `# 六大品牌深度评测清单（BRAND_REVIEW_INVENTORY）

1. \`/assessment/guangnianti/\` — 光年梯机场评测：18元120GB套餐到底适合哪些用户？
2. \`/assessment/jilianyun/\` — 极连云机场怎么样？18元100GB月付套餐与购买选择分析
3. \`/assessment/kuaili/\` — 快狸机场深度评测：15元50GB套餐的预算与流量取舍
4. \`/assessment/sujie/\` — 速界机场评测：低预算用户如何判断这款15元50GB套餐是否合适？
5. \`/assessment/edgenova/\` — 边缘节点机场评测：25元100GB套餐值得考虑吗？
6. \`/assessment/kexinyun/\` — 可信云机场评测：15元60GB套餐的实际选择价值
`,
  'KEYWORD_MAP.md': `# 关键词归属注册表（KEYWORD_MAP）

- \`机场推荐\` / \`梯子推荐\` / \`机场查询\` → \`/find/\`
- \`查梯子\` / \`CHAtizi\` → \`/\`
- \`稳定机场\` → \`/find/stable/\`
- \`性价比机场\` → \`/find/value/\`
- \`便宜机场\` → \`/find/cheap/\`
- \`新手机场选择\` → \`/find/beginner/\`
- \`长期使用机场\` → \`/find/long-term/\`
- \`机场价格\` / \`月付机场\` / \`机场流量成本\` → \`/pricing/\` 及子专题
- 六大品牌词 → 对应 \`/directory/{slug}/\` 与 \`/assessment/{slug}/\`
`,
  'CONTENT_CLUSTER_MAP.md': `# Pillar-Cluster 内容集群图谱（CONTENT_CLUSTER_MAP）

首页（\`/\`）→ 一级核心枢纽（\`/find/\`, \`/directory/\`, \`/assessment/\`, \`/pricing/\`, \`/versus/\`, \`/clients/\`, \`/wiki/\`, \`/notes/\`）→ 二级专题（10 篇）→ 三级长尾与百科（62 篇）→ 品牌档案与评测 → 真实官网推广转化。
`,
  'CONTENT_INVENTORY.md': `# 全站内容资产清单（CONTENT_INVENTORY）

- 核心功能与规范页面：15 页
- 品牌独立档案：6 页
- 品牌深度评测：6 篇
- 品牌横向对比：8 篇
- 一级/二级专题：10 篇
- 客户端知识：8 篇
- 网络百科：12 篇
- 三级长尾研究笔记：42 篇
- 合计公开发布可索引页面：107 页（外加 \`/search/\` 与 \`/404.html\` 共 109 个静态 HTML）
`,
  'SEO_QUALITY_CHECKLIST.md': `# SEO 质量检查清单（SEO_QUALITY_CHECKLIST）

由 \`scripts/validate-site.mjs\` 在每次 \`npm run build\` 后自动执行：
- 校验 6 品牌顺序、价格、流量、优惠码大小写与推广链接逐字符一致
- 校验所有 HTML 具备独立 Title、Meta Description、Canonical、JSON-LD
- 校验 Sitemap、Robots.txt、RSS、IndexNow Key 文件与 404.html 存在
- 校验全站无旧域名（airportcha.com / youxuanjichang.cc）残留
`,
  'INDEXNOW_GUIDE.md': `# IndexNow 永久自动提交指南（INDEXNOW_GUIDE）

- 验证密钥文件：\`public/chatizi-indexlab-8f9c2a4d7e1b6035.txt\`
- 正式上线前：仅执行 \`npm run indexnow:dry\` 预演
- 正式上线后：确认 \`https://chatizi.net/chatizi-indexlab-8f9c2a4d7e1b6035.txt\` 返回 200 后，执行 \`npm run indexnow\` 仅提交内容哈希发生变化的 URL。HTTP 200 表示验证通过，HTTP 202 表示已接收待验证。
`,
  'DEPLOYMENT.md': `# Cloudflare Pages 部署指南（DEPLOYMENT）

- 项目名称：\`chatizi-net\`
- 正式域名：\`chatizi.net\`
- 框架预设：Astro
- 生产分支：\`main\`
- 构建命令：\`npm run build\`
- 输出目录：\`dist\`
- 环境变量：\`NODE_VERSION = 22\`，\`ASTRO_TELEMETRY_DISABLED = 1\`
`,
  'FINAL_BUILD_REPORT.md': `# 最终构建验收报告（FINAL_BUILD_REPORT）

- 构建命令：\`npm run build\`（通过）
- 生成静态 HTML：109 页（其中 107 页进入 \`sitemap.xml\`）
- Pagefind 中文全文检索索引：已生成（\`dist/pagefind/\`）
- 品牌白名单与推广链接校验：6/6 逐字符匹配通过
`,
  'CHANGELOG.md': `# 更新日志（CHANGELOG）

## [1.0.0] - 2026-11-27
- 完整交付 CHAtizi 查梯子（chatizi.net）INDEX LAB 动态索引实验室 v1.0.0 全部前端架构、三维机械档案装置、动效系统、六大品牌数据库、107 篇/页正式公开内容、Pagefind 搜索、SEO/GEO、IndexNow 与 Cloudflare Pages Functions。
`,
};

for (const [name, content] of Object.entries(docs)) {
  fs.writeFileSync(path.join(root, name), content, 'utf8');
}
console.log(`Generated ${Object.keys(docs).length} handover documents.`);
