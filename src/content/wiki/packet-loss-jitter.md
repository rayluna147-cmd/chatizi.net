---
title: "网络丢包与抖动如何影响实际使用体验？"
description: "为什么延迟只有 60ms 却依然卡顿？从丢包率与延迟抖动（Jitter）角度拆解晚高峰卡顿真相。"
pubDate: "2026-11-27"
updatedDate: "2026-11-27"
category: "网络百科"
difficulty: "进阶"
tags: ["网络百科","进阶","网络丢包和抖动"]
primaryKeyword: "网络丢包和抖动"
searchIntent: "informational"
relatedProviders: ["guangnianti","kuaili"]
---

如果一条节点的平均延迟只有 60ms，但丢包率达到 5% 以上，TCP 协议就会频繁触发重传，反映到体感上就是网页转圈、视频加载中断、语音会议断断续续。

**抖动（Jitter）**则是指延迟忽高忽低（例如这一秒 50ms，下一秒 300ms）。判断一家机场是否适合自己，晚高峰（20:00—23:00）的丢包与抖动比白天峰值测速更有参考价值。
