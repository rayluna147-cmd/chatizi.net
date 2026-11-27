---
title: "Clash Verge 客户端使用指南：订阅导入、规则分流与 TUN 模式配置"
description: "系统介绍 Clash Verge（Rev）桌面客户端的核心特性、订阅链接导入流程、规则模式（Rule）与 TUN 模式切换要点。"
pubDate: "2026-11-27"
updatedDate: "2026-11-27"
category: "客户端知识"
platform: "Windows / macOS / Linux"
tags: ["客户端","Windows / macOS / Linux","Clash Verge 教程"]
primaryKeyword: "Clash Verge 教程"
searchIntent: "informational"
relatedProviders: ["guangnianti","jilianyun","kuaili"]
---

**Clash Verge**（及社区维护的 Clash Verge Rev）是目前 Windows、macOS 与 Linux 桌面端最主流的代理客户端之一，底层默认支持 Clash Meta（mihomo）内核，能够兼容绝大多数机场服务商提供的标准 Clash 订阅。

## 一、核心概念与上手步骤
1. **获取订阅链接**：在已购买月付套餐的服务商后台（如[光年梯](/directory/guangnianti/)、[极连云](/directory/jilianyun/)等）复制标准 Clash 订阅地址。
2. **导入订阅配置**：打开 Clash Verge 左侧“订阅（Profiles）”栏，粘贴订阅链接并点击导入。若遇到拉取超时，可先检查本地网络或参考[订阅链接更新失败排查](/wiki/subscription-update-failed/)。
3. **开启系统代理或 TUN 模式**：日常浏览器与常规应用只需开启“系统代理”；若需要让命令行、游戏或不遵循系统代理的桌面软件也走代理，再开启“TUN 模式”。

## 二、为什么必须优先使用规则（Rule）模式？
新手最容易犯的错误是直接切到“全局（Global）”模式。全局模式会让国内视频、系统更新和网盘同步全部消耗你的月付流量（尤其是 50GB/60GB 套餐用户）。保持 **Rule（规则）模式**，才能实现国内直连、海外走节点。
