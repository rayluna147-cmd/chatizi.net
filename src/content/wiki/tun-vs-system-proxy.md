---
title: "TUN 模式与系统代理有什么区别？什么时候需要开启 TUN？"
description: "解释桌面端客户端中“系统代理”与“TUN 虚拟网卡”的工作层级差异，解决终端和部分桌面软件不走代理的问题。"
pubDate: "2026-11-27"
updatedDate: "2026-11-27"
category: "网络百科"
difficulty: "进阶"
tags: ["网络百科","进阶","TUN模式和系统代理区别"]
primaryKeyword: "TUN模式和系统代理区别"
searchIntent: "informational"
relatedProviders: ["guangnianti","kuaili"]
---

在 [Clash Verge](/clients/clash-verge/) 等桌面客户端中，你会看到两个开关：**系统代理（System Proxy）**和 **TUN 模式**。

- **系统代理**：工作在应用层，只对主动读取系统代理设置的软件（如 Chrome、Edge、Safari）生效，资源占用极低。
- **TUN 模式**：在操作系统底层创建一张虚拟网卡，接管绝大多数应用的流量（包括命令行终端、游戏客户端、部分 Electron 应用）。

**建议**：平时只用浏览器时开系统代理即可；遇到命令行或特定软件无法代理时，再打开 TUN 模式。
