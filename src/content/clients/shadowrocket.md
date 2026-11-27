---
title: "Shadowrocket（小火箭）iOS 使用基础：订阅导入与分流规则说明"
description: "面向 iPhone 与 iPad 用户的 Shadowrocket 基础说明，涵盖外区 Apple ID 获取原则、订阅添加与防流量偷跑设置。"
pubDate: "2026-11-27"
updatedDate: "2026-11-27"
category: "客户端知识"
platform: "iOS / iPadOS"
tags: ["客户端","iOS / iPadOS","Shadowrocket 教程"]
primaryKeyword: "Shadowrocket 教程"
searchIntent: "informational"
relatedProviders: ["guangnianti","jilianyun","kuaili"]
---

**Shadowrocket**（中文用户俗称“小火箭”）是 iOS 与 iPadOS 平台上使用率最高的代理客户端之一。它属于 App Store 付费工具，需要非中国大陆地区的 Apple ID 才能下载。

## 一、基础配置流程
1. **添加订阅**：点击右上角“+”号，类型选择 `Subscribe`，在 URL 栏粘贴服务商后台提供的订阅链接，备注填写品牌名称后保存。
2. **开启连通性测试**：在首页点击“连通性测试”，过滤掉超时的节点，选择延迟较低的地区节点。
3. **全局路由设为“配置”**：在首页“全局路由”选项中务必选择**配置（Config）**而非“代理”，否则国内 App 流量也会全部走代理，导致 50GB 或 60GB 月付套餐迅速见底。
