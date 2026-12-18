# 稿成 Gaocheng

专业设计微信公众号推文的 AI 助手，为公众号「AI深思智汇」而建。

对话式创作：选题沟通 → 文章骨架 → 正文写作 → 封面配图 → 精修排版。内置创作方法论与场景化写作 DNA、灵感雷达（GitHub / Hacker News / arXiv / Product Hunt 热点获取与选题识别）、八套封面模板、七套排版模板、十五类图解组件、日历排期与任务看板、素材查证、微信草稿箱对接。

## 目录

- `web/` — astra 重构的前端（暖纸色 Muse 式对话界面，mock 数据 + `window.GaochengAPI` 接口层）
- `functions/` — Cloudflare Pages Functions：`/api/health` 与 `/api/generate`，让公开部署也能走真实模型（BYOK：每个用户在应用内配置自己的模型 API Key，只存自己浏览器，服务端只转发不存储）
- `mvp/` — 本地 Node MVP（真实模型流式接口，密钥仅服务端读取）
- `docs/` — 设计文档、账号定位卡、开源技能盘点

## 部署到 Cloudflare Pages

仓库根目录已带 `wrangler.toml`（输出目录 `web/`，Functions 在 `functions/`）。连接 GitHub 仓库到 Cloudflare Pages 后即可部署，构建命令留空。

模型采用 BYOK（Bring Your Own Key）：部署方不需要在 Cloudflare 配置任何密钥。打开站点后点输入框旁的「演示模式」标签（或左下角创作空间）→「配置你的模型」，填接口地址（默认 `https://jarvisai.to/v1`，需为 OpenAI Responses 兼容接口）、自己的 API Key、日常/深度模型名，可先点「测试连接」验证。保存后标签变为「真实模型」。

Key 只保存在用户自己的浏览器里，生成时经本站 Functions 转发到模型服务，服务端不存储；每个用户消耗自己的模型额度。不配置时站点为演示模式（本地 mock 草稿）。

## 运行 MVP

```bash
cd mvp
JARVIS_API_KEY=<your-key> node server.js
# 打开 http://127.0.0.1:8787
```

模型服务为 OpenAI Responses 兼容接口（流式），默认模型 `gpt-6.1-sol`，复杂任务 `gpt-6-astra`。

## 说明

部署版为 Muse Space「稿成」，含服务端密钥管理、草稿持久化、微信草稿箱推送等完整链路；本仓库为前端与本地原型源码。密钥切勿提交到仓库。
