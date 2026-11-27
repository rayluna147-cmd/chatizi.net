import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

function writeMd(dir, slug, frontmatter, body) {
  const fullDir = path.join(root, 'src', 'content', dir);
  fs.mkdirSync(fullDir, { recursive: true });
  const fmLines = ['---'];
  for (const [k, v] of Object.entries(frontmatter)) {
    if (Array.isArray(v)) {
      fmLines.push(`${k}: ${JSON.stringify(v)}`);
    } else if (typeof v === 'boolean' || typeof v === 'number') {
      fmLines.push(`${k}: ${v}`);
    } else {
      fmLines.push(`${k}: ${JSON.stringify(String(v))}`);
    }
  }
  fmLines.push('---', '', body.trim(), '');
  fs.writeFileSync(path.join(fullDir, `${slug}.md`), fmLines.join('\n'), 'utf8');
}

// 1. CLIENTS (8 articles)
const clients = [
  {
    slug: 'clash-verge',
    platform: 'Windows / macOS / Linux',
    title: 'Clash Verge 客户端使用指南：订阅导入、规则分流与 TUN 模式配置',
    description: '系统介绍 Clash Verge（Rev）桌面客户端的核心特性、订阅链接导入流程、规则模式（Rule）与 TUN 模式切换要点。',
    primaryKeyword: 'Clash Verge 教程',
    body: `**Clash Verge**（及社区维护的 Clash Verge Rev）是目前 Windows、macOS 与 Linux 桌面端最主流的代理客户端之一，底层默认支持 Clash Meta（mihomo）内核，能够兼容绝大多数机场服务商提供的标准 Clash 订阅。

## 一、核心概念与上手步骤
1. **获取订阅链接**：在已购买月付套餐的服务商后台（如[光年梯](/directory/guangnianti/)、[极连云](/directory/jilianyun/)等）复制标准 Clash 订阅地址。
2. **导入订阅配置**：打开 Clash Verge 左侧“订阅（Profiles）”栏，粘贴订阅链接并点击导入。若遇到拉取超时，可先检查本地网络或参考[订阅链接更新失败排查](/wiki/subscription-update-failed/)。
3. **开启系统代理或 TUN 模式**：日常浏览器与常规应用只需开启“系统代理”；若需要让命令行、游戏或不遵循系统代理的桌面软件也走代理，再开启“TUN 模式”。

## 二、为什么必须优先使用规则（Rule）模式？
新手最容易犯的错误是直接切到“全局（Global）”模式。全局模式会让国内视频、系统更新和网盘同步全部消耗你的月付流量（尤其是 50GB/60GB 套餐用户）。保持 **Rule（规则）模式**，才能实现国内直连、海外走节点。`
  },
  {
    slug: 'clash-meta',
    platform: '跨平台内核',
    title: 'Clash Meta（mihomo）内核是什么？与传统 Clash 的核心区别',
    description: '解释 Clash Meta（现称 mihomo）内核的协议支持优势，以及它与 Clash Verge 等前端图形界面的关系。',
    primaryKeyword: 'Clash Meta 是什么',
    body: `许多新手会把 **Clash Verge** 和 **Clash Meta（现已更名为 mihomo）** 混为一谈。简单来说，**Clash Meta 是底层核心引擎（内核）**，而 Clash Verge 是套在它外面的图形界面。

## 一、为什么现在服务商普遍推荐支持 Meta 内核的客户端？
传统原版 Clash 内核早已停止维护，不支持 VLESS-Reality、Hysteria2、TUIC 等新一代抗干扰传输协议。如果服务商后台下发了包含新协议的订阅，老旧客户端会直接报错或无法解析节点。使用内置 mihomo 内核的客户端（如 Clash Verge Rev）就能原生兼容这些新协议。

## 二、选型建议
在购买任何月付套餐（详见[机场推荐中心](/find/)）之前，先在电脑或手机上准备好支持 mihomo 或 sing-box 的主流客户端，可以避免 90% 的订阅导入失败问题。`
  },
  {
    slug: 'shadowrocket',
    platform: 'iOS / iPadOS',
    title: 'Shadowrocket（小火箭）iOS 使用基础：订阅导入与分流规则说明',
    description: '面向 iPhone 与 iPad 用户的 Shadowrocket 基础说明，涵盖外区 Apple ID 获取原则、订阅添加与防流量偷跑设置。',
    primaryKeyword: 'Shadowrocket 教程',
    body: `**Shadowrocket**（中文用户俗称“小火箭”）是 iOS 与 iPadOS 平台上使用率最高的代理客户端之一。它属于 App Store 付费工具，需要非中国大陆地区的 Apple ID 才能下载。

## 一、基础配置流程
1. **添加订阅**：点击右上角“+”号，类型选择 ` + '`Subscribe`' + `，在 URL 栏粘贴服务商后台提供的订阅链接，备注填写品牌名称后保存。
2. **开启连通性测试**：在首页点击“连通性测试”，过滤掉超时的节点，选择延迟较低的地区节点。
3. **全局路由设为“配置”**：在首页“全局路由”选项中务必选择**配置（Config）**而非“代理”，否则国内 App 流量也会全部走代理，导致 50GB 或 60GB 月付套餐迅速见底。`
  },
  {
    slug: 'sing-box',
    platform: '全平台',
    title: 'sing-box 客户端与新一代通用代理平台入门解析',
    description: '介绍 sing-box 的架构特点、适用人群以及与 Clash Meta 生态的差异，帮助进阶用户合理选择客户端。',
    primaryKeyword: 'sing-box 教程',
    body: `**sing-box** 是近年来快速普及的新一代通用代理平台，覆盖 Windows、macOS、Linux、Android 与 iOS。相比传统客户端，它对内存占用控制更严格，并原生支持各类现代传输协议。

## 新手与进阶用户怎么选？
如果你刚接触网络代理，[Clash Verge](/clients/clash-verge/) 或 [Shadowrocket](/clients/shadowrocket/) 的图形界面和机场一键订阅适配度更高；如果你熟悉 JSON 规则配置或服务商明确提供了 sing-box 专用订阅，那么 sing-box 会带来非常清爽的运行体验。`
  },
  {
    slug: 'windows-guide',
    platform: 'Windows',
    title: 'Windows 电脑使用机场代理完整配置思路与常见问题',
    description: '总结 Windows 10/11 环境下选择客户端、开启系统代理、配置 TUN 虚拟网卡及排查端口冲突的实用方法。',
    primaryKeyword: 'Windows 代理客户端',
    body: `在 Windows 10 和 Windows 11 上配置代理服务，核心是处理好**系统代理**与**虚拟网卡（TUN）**两种模式的关系。

## 一、推荐客户端路径
桌面端优先考虑内置 mihomo 内核的 [Clash Verge](/clients/clash-verge/)。安装完成后，导入[月付套餐](/pricing/monthly/)订阅即可在浏览器中直接生效。

## 二、Windows 常见排错点
- **浏览器无法上网但客户端显示已连接**：检查 Windows 设置 → 网络和 Internet → 代理，确认代理端口与客户端一致；关闭多余的浏览器代理扩展（如 SwitchyOmega 冲突）。
- **终端（PowerShell / Git）不走代理**：要么在终端手动设置 ` + '`HTTP_PROXY`' + `，要么直接在客户端开启 TUN 模式。`
  },
  {
    slug: 'macos-guide',
    platform: 'macOS',
    title: 'macOS（Apple Silicon / Intel）网络代理客户端选择与配置要点',
    description: '针对 macOS 用户的客户端选型、网络扩展权限授权以及防止系统更新消耗代理流量的实用建议。',
    primaryKeyword: 'macOS 代理客户端',
    body: `在 macOS 上使用网络代理，无论是 M 系列芯片还是 Intel 芯片，都建议优先选择原生适配的通用客户端（如 Clash Verge Rev 或 sing-box 生态客户端）。

## macOS 专属注意事项
1. **授权网络扩展**：首次开启 TUN 模式时，macOS 会弹出系统权限确认框，需要输入开机密码授权。
2. **避免 iCloud 与系统更新走代理**：确保规则分流中将 Apple CDN 与国内直连域名放行，防止一次系统更新白白扣掉 10GB 以上的月付流量。`
  },
  {
    slug: 'android-guide',
    platform: 'Android',
    title: 'Android 安卓手机代理客户端配置指南与后台保活技巧',
    description: '说明 Android 手机导入机场订阅、开启分应用代理（绕过国内 App）以及防止系统杀后台的实用设置。',
    primaryKeyword: 'Android 代理客户端',
    body: `Android 系统由于开放了标准的 VPN Service 接口，客户端选择非常丰富，常见如 Clash Meta for Android（ClashMetaForAndroid）或 sing-box Android 客户端。

## 安卓端两个最实用的技巧
- **开启分应用代理**：把微信、支付宝、国内银行和国内视频 App 加入“绕过列表”，既不影响国内支付与网速，又能省下大量月付流量。
- **关闭电池优化**：在系统应用管理中将客户端设为“无限制/允许后台运行”，避免锁屏后系统自动断开连接。`
  },
  {
    slug: 'ios-guide',
    platform: 'iOS',
    title: 'iOS（iPhone / iPad）网络代理使用入门与省流配置',
    description: '汇总 iOS 平台代理工具获取逻辑、订阅更新注意事项及规则模式配置，帮助新手顺利完成手机端部署。',
    primaryKeyword: 'iOS 代理客户端',
    body: `在 iPhone 和 iPad 上使用机场服务，最关键的前置条件是准备好一个非中国大陆地区的 Apple ID，以便在 App Store 下载 [Shadowrocket](/clients/shadowrocket/) 或其他合规代理工具。

## 日常使用建议
1. **切勿在未配置规则时开启全局**：iOS 后台的相册同步和 App Store 更新流量极大，务必使用规则分流模式。
2. **定期手动刷新订阅**：当发现节点大面积超时，先尝试在客户端内更新订阅，获取服务商最新的节点 IP 列表。`
  },
];

for (const c of clients) {
  writeMd('clients', c.slug, {
    title: c.title,
    description: c.description,
    pubDate: '2026-11-27',
    updatedDate: '2026-11-27',
    category: '客户端知识',
    platform: c.platform,
    tags: ['客户端', c.platform, c.primaryKeyword],
    primaryKeyword: c.primaryKeyword,
    searchIntent: 'informational',
    relatedProviders: ['guangnianti', 'jilianyun', 'kuaili'],
  }, c.body);
}

// 2. WIKI (12 articles)
const wiki = [
  {
    slug: 'what-is-airport',
    difficulty: '入门',
    title: '机场是什么意思？为什么网络代理服务会被称为“机场”？',
    description: '用通俗语言解释“机场”一词的由来、订阅链接的工作机制，以及普通用户该如何理性看待机场服务。',
    primaryKeyword: '机场是什么意思',
    body: `在中文网络语境中，“机场”并不是指民航客运站，而是指**提供多地区网络代理节点订阅的服务商**。这个称呼最早源于早期代理工具 Shadowsocks 的图标是一架纸飞机，提供大量“纸飞机节点”的平台便被网友戏称为“机场”。

## 机场服务的核心构成
一个正规运转的机场服务通常包含三部分：用户注册与套餐管理面板、分布在不同国家/地区的代理服务器节点，以及一条可供客户端一键导入的**订阅链接**。想查看当前六大真实月付方案，可直接前往[机场推荐中心](/find/)。`
  },
  {
    slug: 'airport-vs-vpn',
    difficulty: '入门',
    title: '梯子、机场和传统 VPN 有什么区别？普通用户该选哪一种？',
    description: '从传输协议、分流能力、抗干扰特性与月付价格四个维度，客观比较机场代理与传统商业 VPN 的差异。',
    primaryKeyword: '机场和VPN的区别',
    body: `很多新手会把“梯子”“机场”和“VPN”当成完全相同的东西。其实“梯子”是泛称，而**机场代理**与**传统商业 VPN**在技术实现和体验上有明显区别：

- **分流精细度**：机场配合 Clash Verge、Shadowrocket 等客户端可以实现按域名与 IP 精确分流（国内直连、海外走代理）；传统 VPN 往往默认全局接管，容易拖慢国内网站速度。
- **价格门槛**：传统海外 VPN 月付常在 50—80 元人民币，而中文机场月付门槛通常在 15—25 元之间（参见[套餐价格中心](/pricing/)）。`
  },
  {
    slug: 'provider-vs-client',
    difficulty: '入门',
    title: '机场服务商和客户端有什么区别？为什么不能混为一谈？',
    description: '厘清“买套餐的服务商”与“装在手机电脑上的客户端软件”之间的边界，避免新手下载到盗版或捆绑客户端。',
    primaryKeyword: '机场服务商和客户端的区别',
    body: `新手最常见的误区，是以为买了某家机场就必须找“这家机场专属的软件”。实际上，**服务商（机场）只负责卖流量和节点**，而**客户端（如 Clash Verge、Shadowrocket、sing-box）是独立开源或第三方软件**。

你只需要把服务商后台生成的订阅链接导入通用客户端即可使用。这样做的好处是：将来你想更换服务商时，不需要卸载重装软件，只需替换订阅链接。`
  },
  {
    slug: 'iplc-vs-iepl',
    difficulty: '进阶',
    title: 'IPLC 与 IEPL 有什么区别？看懂机场宣传里的专线术语',
    description: '客观解释 IPLC（国际以太网/私有专线）与 IEPL 的技术差异，提醒用户不要仅凭营销名词盲目支付溢价。',
    primaryKeyword: 'IPLC和IEPL区别',
    body: `在浏览机场套餐介绍时，经常会看到 **IPLC** 和 **IEPL** 这两个缩写。两者都属于运营商级别的跨境点对点专线电路，核心特点是不经过公网拥堵路由，在理想状态下延迟更低、晚高峰丢包率更小。

其中 IPLC 通常指国际私有租用线路，IEPL 则强调基于以太网架构的专线。需要提醒的是：**普通用户很难仅凭官网文字判断某条节点是否真的是独立专线**。因此，无论官网怎么宣传，首次购买都应坚持月付实测，切忌盲目相信宣传词而直接买年付。`
  },
  {
    slug: 'traffic-multiplier',
    difficulty: '入门',
    title: '流量倍率是什么意思？1x、2x、0.5x 如何影响你的实际可用流量？',
    description: '用具体算术拆解机场节点名称中的 1x、2x、3x 倍率含义，教你算出 50GB、100GB、120GB 套餐的真实可用额度。',
    primaryKeyword: '机场流量倍率是什么意思',
    body: `很多用户在节点列表里会看到类似 ` + '`香港 01 [1x]`' + ` 或 ` + '`日本 02 [2x]`' + ` 的标记。括号里的数字就是**流量倍率**。

- **1x（一倍）**：实际消耗 1GB，扣除套餐 1GB 额度。
- **2x（两倍）**：实际消耗 1GB，扣除套餐 2GB 额度。也就是说，你的 100GB 套餐如果全程连 2x 节点，实际只能用 50GB。

因此，在比较[光年梯（120GB）](/assessment/guangnianti/)、[极连云（100GB）](/assessment/jilianyun/)或 15 元档位套餐时，下单前务必去官网确认常用节点是否为 1x 计费。`
  },
  {
    slug: 'tun-vs-system-proxy',
    difficulty: '进阶',
    title: 'TUN 模式与系统代理有什么区别？什么时候需要开启 TUN？',
    description: '解释桌面端客户端中“系统代理”与“TUN 虚拟网卡”的工作层级差异，解决终端和部分桌面软件不走代理的问题。',
    primaryKeyword: 'TUN模式和系统代理区别',
    body: `在 [Clash Verge](/clients/clash-verge/) 等桌面客户端中，你会看到两个开关：**系统代理（System Proxy）**和 **TUN 模式**。

- **系统代理**：工作在应用层，只对主动读取系统代理设置的软件（如 Chrome、Edge、Safari）生效，资源占用极低。
- **TUN 模式**：在操作系统底层创建一张虚拟网卡，接管绝大多数应用的流量（包括命令行终端、游戏客户端、部分 Electron 应用）。

**建议**：平时只用浏览器时开系统代理即可；遇到命令行或特定软件无法代理时，再打开 TUN 模式。`
  },
  {
    slug: 'latency-and-bandwidth',
    difficulty: '入门',
    title: '网络延迟（Ping）和下载速度（带宽）有什么关系？',
    description: '破除“延迟低就一定下载快”的常见误区，解释延迟、带宽上限与晚高峰体验的真实关系。',
    primaryKeyword: '网络延迟和下载速度的关系',
    body: `新手测节点时经常只盯着客户端里的毫秒数（ms）。其实**延迟（Latency）**决定的是“点开网页那一瞬间反应快不快”，而**带宽（Bandwidth）**决定的是“看高清视频和下载文件跑得多快”。

香港、日本节点物理距离近，延迟往往在 40ms—80ms；美国节点物理距离远，延迟通常在 150ms—220ms，但并不妨碍美国节点流畅播放 4K 视频。选节点时应结合用途：网页交互与 AI 对话优先低延迟，大文件下载则看重稳定带宽。`
  },
  {
    slug: 'packet-loss-jitter',
    difficulty: '进阶',
    title: '网络丢包与抖动如何影响实际使用体验？',
    description: '为什么延迟只有 60ms 却依然卡顿？从丢包率与延迟抖动（Jitter）角度拆解晚高峰卡顿真相。',
    primaryKeyword: '网络丢包和抖动',
    body: `如果一条节点的平均延迟只有 60ms，但丢包率达到 5% 以上，TCP 协议就会频繁触发重传，反映到体感上就是网页转圈、视频加载中断、语音会议断断续续。

**抖动（Jitter）**则是指延迟忽高忽低（例如这一秒 50ms，下一秒 300ms）。判断一家机场是否适合自己，晚高峰（20:00—23:00）的丢包与抖动比白天峰值测速更有参考价值。`
  },
  {
    slug: 'dns-troubleshooting',
    difficulty: '排错',
    title: 'DNS 解析异常的常见表现与排查思路',
    description: '当节点显示延迟正常但浏览器打不开特定网页时，如何判断并解决本地 DNS 污染或 Fake-IP 冲突问题。',
    primaryKeyword: 'DNS解析异常排查',
    body: `如果客户端显示节点延迟正常，但浏览器却提示“无法访问此网站”或“DNS_PROBE_FINISHED_NXDOMAIN”，多半是 DNS 解析出了问题。

## 三步快速排查
1. 检查客户端是否开启了内置 DNS 接管（如 Clash 的 Fake-IP 或 Redir-Host 模式）；
2. 关闭浏览器自带的“安全 DNS（DoH）”避免与客户端 DNS 冲突；
3. 切换完代理模式后刷新本地 DNS 缓存，或重启浏览器标签页再试。`
  },
  {
    slug: 'subscription-update-failed',
    difficulty: '排错',
    title: '订阅链接更新失败的常见原因与解决方法',
    description: '汇总机场订阅无法导入或更新报错的五大常见原因，包括本地网络拦截、链接过期、客户端版本过旧等。',
    primaryKeyword: '订阅链接更新失败',
    body: `在客户端里点击“更新订阅”却弹出超时或解析错误，通常由以下五种情况导致：

1. **订阅域名在本地网络环境下波动**：可先开启已有可用节点，再用“通过代理更新订阅”的方式刷新；
2. **复制链接时带入了多余空格或换行符**；
3. **客户端内核过旧**：老版本 Clash 无法解析包含 Reality 或 Hysteria2 协议的新订阅，建议升级至 [Clash Verge](/clients/clash-verge/)；
4. **套餐已过期或流量已耗尽**；
5. **服务商更换了订阅域名**：需重新登录官网后台复制最新订阅链接。`
  },
  {
    slug: 'node-timeout-guide',
    difficulty: '排错',
    title: '节点全部显示连接超时（Timeout）如何逐步判断？',
    description: '遇到客户端节点大面积超时不要慌，按系统时间、订阅状态、本地宽带和防火墙四步定位根因。',
    primaryKeyword: '节点连接超时怎么办',
    body: `打开客户端测速，发现所有节点清一色显示 ` + '`Timeout`' + ` 时，按以下顺序排查最省时间：

1. **校准设备系统时间**：代理协议对本地时间误差极其敏感，如果电脑或手机时间偏差超过 1 分钟，所有节点都会握手失败；
2. **更新订阅链接**：节点 IP 可能已变更；
3. **检查本地网络与防火墙**：尝试用手机 4G/5G 热点测试，判断是否是公司或校园网防火墙拦截；
4. **核实套餐余额**：登录服务商面板确认月付套餐未到期、流量未耗尽。`
  },
  {
    slug: 'account-security-guide',
    difficulty: '入门',
    title: '如何保护机场服务账号与订阅链接安全？',
    description: '提醒用户使用独立密码、切勿泄露订阅 URL，并防范来路不明的在线订阅转换站点。',
    primaryKeyword: '订阅链接安全',
    body: `你的订阅链接本质上等同于**免密流量凭证**——任何人拿到你的完整订阅 URL，都可以直接把节点导入自己的客户端消耗你的月付流量。

## 四条基本安全守则
- 注册服务商账号时使用**独立随机密码**，切勿与常用邮箱、社交或银行密码重复；
- 不要在公开截图、论坛帖子或群聊中暴露订阅链接；
- 尽量使用服务商原生提供的标准订阅，非必要不把订阅地址粘贴到不明第三方在线转换网站；
- 若怀疑订阅已泄露，立即登录服务商官网面板点击“重置订阅链接”。`
  },
];

for (const w of wiki) {
  writeMd('wiki', w.slug, {
    title: w.title,
    description: w.description,
    pubDate: '2026-11-27',
    updatedDate: '2026-11-27',
    category: '网络百科',
    difficulty: w.difficulty,
    tags: ['网络百科', w.difficulty, w.primaryKeyword],
    primaryKeyword: w.primaryKeyword,
    searchIntent: 'informational',
    relatedProviders: ['guangnianti', 'kuaili'],
  }, w.body);
}

// 3. LONG-TAIL NOTES (42 articles covering all requested long-tail directions)
const notes = [
  ['is-50gb-enough', '流量需求', '50GB 月流量够用吗？不同使用场景下的真实消耗测算', '测算网页办公、AI工具、社交媒体与1080P视频的月流量消耗，判断快狸与速界15元50GB套餐是否适合你。', ['kuaili', 'sujie']],
  ['is-60gb-enough', '流量需求', '60GB 流量适合哪些用户？比 50GB 多出的 10GB 有多大意义？', '拆解 60GB 月流量在轻中度影音与办公场景下的表现，结合可信云15元60GB真实套餐说明选择逻辑。', ['kexinyun', 'kuaili']],
  ['is-100gb-enough', '流量需求', '100GB 流量一个月够不够？常规办公与影音用户实务估算', '分析100GB月流量在日常办公、远程会议与1080P视频下的覆盖范围，参考极连云18元与边缘节点25元方案。', ['jilianyun', 'edgenova']],
  ['is-120gb-enough', '流量需求', '120GB 套餐适合什么使用频率？中高强度用户月度流量规划', '以光年梯18元120GB为例，说明120GB如何覆盖中高强度日常使用并保留安全余量。', ['guangnianti', 'jilianyun']],
  ['15-vs-18-yuan', '预算选择', '15 元机场和 18 元机场怎么选？每月 3 元价差的流量账', '对比15元档（50GB/60GB）与18元档（100GB/120GB）的边际流量收益，帮你算清这3元值不值得花。', ['guangnianti', 'kexinyun', 'kuaili']],
  ['budget-under-25', '预算选择', '25 元以内月付机场怎么挑？六大真实套餐全览与分流建议', '查梯子收录的六个品牌全部在25元以内（15元/18元/25元），一文理清三档预算的对应方案。', ['guangnianti', 'jilianyun', 'edgenova']],
  ['how-to-calculate-data-cost', '价格研究', '机场流量成本如何计算？别只看总价，先算标称每 GB 单价', '演示折前月付除以标称月流量的计算方法，并解释流量倍率如何改变真实单价。', ['guangnianti', 'kexinyun']],
  ['monthly-plan-pros-cons', '价格研究', '月付套餐有哪些优点和限制？为什么新手应优先月付', '从资金安全、宽带路由验证与流量月底清零规则三方面，客观评估月付套餐的利弊。', ['guangnianti', 'kuaili']],
  ['yearly-plan-precautions', '风险防坑', '年付套餐购买前需要注意什么？五个必须提前核实的风险点', '梳理年付套餐在退款政策、线路变更与运营持续性上的潜在风险，提醒先月付验证。', ['guangnianti', 'jilianyun']],
  ['no-expiry-vs-unlimited', '价格研究', '不限时流量与所谓“无限流量”有什么区别？', '拆解按量计费不限时套餐与营销口号中“无限流量（常伴限速或公平使用限制）”的本质差异。', ['kuaili', 'kexinyun']],
  ['where-to-find-coupons', '优惠码指南', '机场优惠码在哪里查看？六大品牌真实优惠码汇总与使用提醒', '汇总查梯子核实的六大品牌原始优惠码（GNT80、JLY888、kl888、sujie888、xk808、kxy80）及大小写注意事项。', ['guangnianti', 'jilianyun', 'kuaili', 'sujie', 'edgenova', 'kexinyun']],
  ['why-coupon-not-universal', '优惠码指南', '为什么机场优惠码不一定适用于所有套餐或续费周期？', '解释首单限定、周期限定、有效期与大小写敏感等常见优惠码失效原因，提醒以结算页为准。', ['guangnianti', 'jilianyun']],
  ['how-to-judge-reviews', '选购方法', '如何判断一篇机场评测是否可信？识别虚假测速与模板文', '总结识别编造测速图、夸大宣传与隐瞒商业关系的五个信号，说明查梯子的透明披露原则。', ['guangnianti']],
  ['app-network-issue-when-connected', '故障排查', '为什么网络连接正常，但部分应用访问依然异常？', '排查系统代理未接管、TUN 模式未开、应用自带代理配置或 DNS 缓存导致的局部异常。', ['guangnianti', 'jilianyun']],
  ['identify-fake-official-site', '风险防坑', '如何识别虚假机场官网与仿冒镜像站？', '提醒用户警惕搜索引擎广告仿冒站、核对 HTTPS 证书与官方邀请入口，保护账号资金安全。', ['guangnianti', 'kexinyun']],
  ['long-term-plan-risks', '风险防坑', '长期套餐购买有哪些风险？为什么分批月付更稳妥', '用成本与风险模型对比一次性大额预付与滚动月付的沉没成本差异。', ['jilianyun', 'edgenova']],
  ['ai-tools-network-needs', '场景研究', '使用 AI 工具对网络代理有哪些特殊要求？', '分析访问海外 AI 对话与编程助手时对节点地区纯净度、低延迟与稳定长连接的实际需求。', ['guangnianti', 'jilianyun']],
  ['streaming-network-needs', '场景研究', '观看海外高清流媒体需要多少月流量与带宽？', '估算 1080P 与 4K 流媒体每小时流量消耗，说明为什么视频用户至少应从 100GB—120GB 起步。', ['guangnianti', 'jilianyun']],
  ['remote-work-network-setup', '场景研究', '远程办公与跨境会议如何规划主备双线网络？', '介绍“18元主力 + 15元备用”的双线容灾思路，降低单一服务商临时维护对工作的影响。', ['guangnianti', 'kuaili']],
  ['student-research-budget', '预算选择', '学生党查论文、用 GitHub 选 15 元还是 18 元套餐？', '结合学术检索与文献下载的典型月消耗，对比 15 元 50GB/60GB 与 18 元 100GB/120GB 的适用性。', ['kexinyun', 'guangnianti']],
  ['guangnianti-plan-analysis', '品牌套餐研究', '光年梯 18 元 120GB 套餐深度拆解：谁最适合买这档？', '聚焦光年梯基础月付档位与优惠码 GNT80，从单位流量成本与月度余量角度给出选购参考。', ['guangnianti']],
  ['jilianyun-plan-analysis', '品牌套餐研究', '极连云 18 元 100GB 套餐分析：百 GB 预算如何理性对比', '分析极连云 18 元 100GB（优惠码 JLY888）在六品牌百 GB 梯队中的定位与核查要点。', ['jilianyun']],
  ['kuaili-price-analysis', '品牌套餐研究', '快狸 15 元 50GB 价格分析：低门槛月付的真实边界', '拆解快狸 15 元 50GB（优惠码 kl888）的起步优势与 50GB 流量管理技巧。', ['kuaili']],
  ['sujie-price-analysis', '品牌套餐研究', '速界 15 元 50GB 价格分析：同价位横向对照该看什么', '围绕速界 15 元 50GB（优惠码 sujie888），说明同参数套餐的实付核查与宽带验证方法。', ['sujie']],
  ['edgenova-plan-analysis', '品牌套餐研究', '边缘节点 25 元 100GB 套餐分析：高标价档位购买前查什么', '针对边缘节点 25 元 100GB（优惠码 xk808），列出下单前必须自行核实的五项关键细节。', ['edgenova']],
  ['kexinyun-price-analysis', '品牌套餐研究', '可信云 15 元 60GB 价格分析：15 元档位流量最高值不值得试', '如实拆解可信云 15 元 60GB（优惠码 kxy80）在低预算档位的 10GB 纸面流量优势。', ['kexinyun']],
  ['how-to-choose-airport', '选购方法', '机场怎么选不踩坑？查梯子五步理性决策框架', '从估算月消耗、设定预算上限、核对单位成本、检查客户端适配到月付实测的完整决策流程。', ['guangnianti', 'jilianyun', 'kexinyun']],
  ['backup-airport-strategy', '选购方法', '备用机场怎么挑？15 元低预算档位的应急配置思路', '说明为什么备用线路不必追求大流量，以及如何在快狸、速界、可信云之间挑一条备用订阅。', ['kuaili', 'sujie', 'kexinyun']],
  ['multi-device-traffic-tips', '使用技巧', '手机、电脑、平板多设备共用一个订阅怎么省流量？', '分享多设备同时在线时的规则分流设置、关闭后台自动更新与流量监控技巧。', ['guangnianti', 'jilianyun']],
  ['telecom-unicom-mobile-diff', '网络知识', '电信、联通、移动三大宽带选机场有什么不同感受？', '解释不同国内运营商跨境出口特性对同一家机场体验的影响，说明本地月付实测的必要性。', ['guangnianti', 'edgenova']],
  ['evening-peak-congestion', '网络知识', '为什么很多节点白天很快，一到晚上八点就变卡？', '科普晚高峰国际出口拥堵原理，教你如何在晚上 20:00—23:00 有效检验新买的月付套餐。', ['guangnianti', 'jilianyun']],
  ['rule-mode-vs-global-mode', '使用技巧', '规则模式（Rule）和全局模式（Global）日常该用哪一个？', '对比两种代理模式对国内访问速度和月付流量消耗的影响，帮新手避免流量被迅速刷空。', ['kuaili', 'kexinyun']],
  ['avoid-free-airport-risks', '风险防坑', '为什么不建议日常主力使用“永久免费机场”？', '分析免费节点在隐私安全、频繁失效、限速与恶意广告注入方面的常见隐患。', ['kuaili', 'sujie']],
  ['clash-verge-vs-clash-meta', '客户端对比', 'Clash Verge 和 Clash Meta 有什么区别？新手别再装错了', '厘清图形客户端（Clash Verge）与底层内核（Clash Meta / mihomo）的关系。', ['guangnianti']],
  ['subscription-reset-cycle', '价格研究', '机场月付流量是按自然月 1 号重置还是按购买日重置？', '说明不同面板系统的流量重置逻辑，提醒在官网套餐说明页提前确认重置日期。', ['guangnianti', 'jilianyun']],
  ['device-limit-explained', '选购方法', '机场套餐里的“同时在线设备数”限制是什么意思？', '解释设备数限制与 IP 数限制的区别，以及多设备家庭用户下单前需要核对的事项。', ['guangnianti', 'edgenova']],
  ['proxy-speed-test-mistakes', '网络知识', '为什么客户端里的“延迟测试”不能代表真实网速？', '解释 HTTPing / TCPing 延迟测试与真实大文件下载、流媒体播放体验之间的差异。', ['jilianyun', 'edgenova']],
  ['airport-alternatives-guide', '选购方法', '想换一家机场？六大合作品牌同价位替代方案速查', '按 15 元、18 元、25 元三个价位整理可互相替代的真实月付品牌清单。', ['guangnianti', 'jilianyun', 'kuaili', 'sujie', 'edgenova', 'kexinyun']],
  ['first-month-checklist', '新手指南', '买完第一个月付机场后，前 7 天应该测试哪几项？', '提供一份可执行的 7 天验收清单：白天/晚高峰连通率、常用网站加载、客户端稳定性与流量扣减核对。', ['guangnianti', 'kuaili']],
  ['overseas-developer-network', '场景研究', '开发者拉取 GitHub、Docker 与包管理器的网络流量估算', '估算日常代码克隆、依赖安装与文档查阅的月流量消耗，推荐合理月付档位。', ['guangnianti', 'jilianyun']],
  ['coupon-case-sensitivity', '优惠码指南', '输入机场优惠码提示无效？先检查大小写与空格', '以 GNT80、JLY888、kl888、sujie888、xk808、kxy80 为例，说明保留原始大小写的重要性。', ['guangnianti', 'kuaili', 'kexinyun']],
  ['rational-airport-budget', '预算选择', '每月花多少钱买网络代理才算合理？15—25元区间分析', '结合国内个人用户常见需求，分析 15 元、18 元、25 元三档月付预算的合理分配方式。', ['guangnianti', 'jilianyun', 'kexinyun']],
];

for (const [slug, cluster, title, desc, relProviders] of notes) {
  const body = `${desc}

## 一、核心结论与实务要点
在查梯子（CHAtizi）的日常编辑整理中，我们发现绝大多数用户在这个问题上踩坑，都是因为没有把**真实月度需求**与**已核实套餐参数**对应起来。

- **看清当前六大真实月付基准**：15元档位包含[快狸（50GB，` + '`kl888`' + `）](/assessment/kuaili/)、[速界（50GB，` + '`sujie888`' + `）](/assessment/sujie/)与[可信云（60GB，` + '`kxy80`' + `）](/assessment/kexinyun/)；18元档位包含[光年梯（120GB，` + '`GNT80`' + `）](/assessment/guangnianti/)与[极连云（100GB，` + '`JLY888`' + `）](/assessment/jilianyun/)；25元档位包含[边缘节点（100GB，` + '`xk808`' + `）](/assessment/edgenova/)。
- **坚持先月付、后评估**：在尚未取得第三方长期晚高峰实测数据前，任何纸面参数都只是初筛依据，最终体验必须由你在自己常用的宽带与设备上通过首月月付亲自验证。

## 二、进一步查询与横向比对
如果你想按自己的预算上限与最低月流量实时筛选，可以直接使用[机场推荐交互工作台](/find/)；如果想了解客户端分流与排错细节，可继续查阅[客户端知识中心](/clients/)与[网络百科](/wiki/)。`;

  writeMd('notes', slug, {
    title,
    description: desc,
    pubDate: '2026-11-27',
    updatedDate: '2026-11-27',
    category: '编辑研究笔记',
    cluster,
    tags: [cluster, '机场选购', '查梯子笔记'],
    primaryKeyword: title.split('？')[0].slice(0, 18),
    searchIntent: 'informational',
    relatedProviders: relProviders,
  }, body);
}

console.log(`Seeded: ${clients.length} clients, ${wiki.length} wiki, ${notes.length} notes.`);
