# 稿成 Gaocheng

专业设计微信公众号推文的 AI 助手，为公众号「AI深思智汇」而建。

对话式创作：选题沟通 → 文章骨架 → 正文写作 → 封面配图 → 精修排版。内置创作方法论与场景化写作 DNA、灵感雷达（GitHub / Hacker News / arXiv / Product Hunt 热点获取与选题识别）、八套封面模板、七套排版模板、十五类图解组件、日历排期与任务看板、素材查证、微信草稿箱对接。

## 目录

- `web/` — astra 重构的前端（暖纸色 Muse 式对话界面，mock 数据 + `window.GaochengAPI` 接口层）
- `mvp/` — 本地 Node MVP（真实模型流式接口，密钥仅服务端读取）
- `docs/` — 设计文档、账号定位卡、开源技能盘点

## 运行 MVP

```bash
cd mvp
JARVIS_API_KEY=<your-key> node server.js
# 打开 http://127.0.0.1:8787
```

模型服务为 OpenAI Responses 兼容接口（流式），默认模型 `gpt-6.1-sol`，复杂任务 `gpt-6-astra`。

## 说明

部署版为 Muse Space「稿成」，含服务端密钥管理、草稿持久化、微信草稿箱推送等完整链路；本仓库为前端与本地原型源码。密钥切勿提交到仓库。
