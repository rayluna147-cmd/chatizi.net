# SEO 质量检查清单（SEO_QUALITY_CHECKLIST）

由 `scripts/validate-site.mjs` 在每次 `npm run build` 后自动执行：
- 校验 6 品牌顺序、价格、流量、优惠码大小写与推广链接逐字符一致
- 校验所有 HTML 具备独立 Title、Meta Description、Canonical、JSON-LD
- 校验 Sitemap、Robots.txt、RSS、IndexNow Key 文件与 404.html 存在
- 校验全站无旧域名（airportcha.com / youxuanjichang.cc）残留
