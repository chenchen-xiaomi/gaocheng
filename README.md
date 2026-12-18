# 稿成 Gaocheng

专业设计微信公众号推文的 AI 助手，为公众号「AI深思智汇」而建。

对话式创作：选题沟通 → 文章骨架 → 正文写作 → 封面配图 → 精修排版。内置创作方法论与场景化写作 DNA、灵感雷达（GitHub / Hacker News / arXiv / Product Hunt 热点获取与选题识别）、八套封面模板、七套排版模板、十五类图解组件、日历排期与任务看板、素材查证、微信草稿箱对接。

## 目录

- `web/` — astra 重构的前端（暖纸色 Muse 式对话界面，mock 数据 + `window.GaochengAPI` 接口层）
- `functions/` — Cloudflare Pages Functions：`/api/health` 与 `/api/generate`，让公开部署也能走真实模型（密钥只在服务端）
- `mvp/` — 本地 Node MVP（真实模型流式接口，密钥仅服务端读取）
- `docs/` — 设计文档、账号定位卡、开源技能盘点

## 部署到 Cloudflare Pages

仓库根目录已带 `wrangler.toml`（输出目录 `web/`，Functions 在 `functions/`）。连接 GitHub 仓库到 Cloudflare Pages 后即可部署，构建命令留空。

不配密钥时站点是演示模式（本地 mock 草稿）。要启用真实模型，在 Pages 项目的「Settings → Variables and Secrets」添加两个密钥（或用 `npx wrangler pages secret put <NAME>`）：

- `JARVIS_API_KEY` — 模型服务密钥，只存 Cloudflare 服务端，绝不进仓库、绝不下发浏览器
- `GAOCHENG_ACCESS_CODE` — 你自己定的访问码。站点 URL 是公开的，没有访问码任何人都能消耗模型额度，所以两个密钥缺一不可；首次生成时在浏览器输入访问码，只保存在本机浏览器

配好后刷新页面，输入框旁的标签会从「演示模式」变成「真实模型」。

## 运行 MVP

```bash
cd mvp
JARVIS_API_KEY=<your-key> node server.js
# 打开 http://127.0.0.1:8787
```

模型服务为 OpenAI Responses 兼容接口（流式），默认模型 `gpt-6.1-sol`，复杂任务 `gpt-6-astra`。

## 说明

部署版为 Muse Space「稿成」，含服务端密钥管理、草稿持久化、微信草稿箱推送等完整链路；本仓库为前端与本地原型源码。密钥切勿提交到仓库。
