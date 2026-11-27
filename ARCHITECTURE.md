# 技术架构文档（ARCHITECTURE）

- 框架：Astro 5（`output: 'static'`，`trailingSlash: 'always'`）
- 数据层：`src/data/*.json` + `src/lib/providers.ts` 单一数据源
- 内容层：Astro Content Collections（`reviews`, `comparisons`, `topics`, `clients`, `wiki`, `notes`）
- 交互与动效：首页按需加载 `src/webgl/IndexLabScene.ts`（Three.js），全局由 `src/motion/index-lab-motion.ts`（GSAP/ScrollTrigger）驱动，普通文章页不加载 WebGL。
- 商业跳转：`functions/go/[slug].js`（白名单 302）+ 静态直链双保险。
