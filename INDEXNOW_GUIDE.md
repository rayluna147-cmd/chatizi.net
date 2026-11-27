# IndexNow 永久自动提交指南（INDEXNOW_GUIDE）

- 验证密钥文件：`public/chatizi-indexlab-8f9c2a4d7e1b6035.txt`
- 正式上线前：仅执行 `npm run indexnow:dry` 预演
- 正式上线后：确认 `https://chatizi.net/chatizi-indexlab-8f9c2a4d7e1b6035.txt` 返回 200 后，执行 `npm run indexnow` 仅提交内容哈希发生变化的 URL。HTTP 200 表示验证通过，HTTP 202 表示已接收待验证。
