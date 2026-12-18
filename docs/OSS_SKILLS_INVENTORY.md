# 高质量开源项目与设计技能盘点（为「稿成」补充）

盘点日期：2026-12-17。星标为盘点时公开数据的约数。原则：只吸收方法论与可商用授权的资源；引用代码前逐项核对许可证；不复制专有提示词。

## 一、公众号排版（最相关）
| 项目 | 约星标 | 许可证 | 价值 | 稿成吸收方式 |
|---|---|---|---|---|
| doocs/md | 9.5k–10k+ | WTFPL | 微信 Markdown 编辑器标杆：主题样式、代码高亮、Mermaid、公式、多图床、AI 排版 | 排版主题结构、代码块高亮主题、复制为公众号格式的管线 |
| mdnice（墨滴） | 4.5k | 开源（核对仓库） | 多平台同步、海量主题、免费图床 | 主题库组织方式、一键排版的组件样式 |
| baoyu-markdown-to-html（baoyu-skills 内） | 仓库 2万+ | 核对仓库 | Markdown 转公众号兼容 HTML、主题 | 转换管线与主题命名参考 |

## 二、封面与配图生成
| 项目/技能 | 约星标 | 许可证 | 价值 | 稿成吸收方式 |
|---|---|---|---|---|
| vercel/satori | 14.3k | MPL-2.0 | JSX/HTML+CSS 转 SVG，OG 图/社交卡片引擎，无浏览器渲染 | 封面模板声明式布局思路；后续服务端渲染封面 |
| baoyu-cover-image | 仓库 2万+ | 核对仓库 | 封面五维系统：类型×配色×渲染×文字×氛围，77 种组合、11 预设（blueprint、chalkboard 等） | 封面模板的维度化设计：模板=类型+配色+文字层级+氛围 |
| baoyu-article-illustrator | 同上 | 核对仓库 | 通读文章自动决定配图位置与类型 | 配图规划：按小节自动建议图型（示意图/对比图/流程图） |
| baoyu-infographic | 同上 | 核对仓库 | 21 种布局×22 种风格信息图，支持 2.35:1 | 信息图组件布局库：bento-grid、对比矩阵、漏斗、冰山、时间轴等 |
| baoyu-diagram | 同上 | 核对仓库 | 手写 SVG 技术图解（架构/流程/时序） | SVG 示意图组件，蓝白科技风 |
| anthropics/skills: canvas-design | 仓库约178k | Apache-2.0 | 先写设计哲学再做海报/PNG，90% 视觉 10% 文字 | 封面生成前的设计意图确认步骤 |
| anthropics/skills: theme-factory | 同上 | Apache-2.0 | 10 套预设主题（配色+字体），可生成新主题 | 排版/封面主题预设体系 |
| anthropics/skills: frontend-design | 同上 | Apache-2.0 | 反模板化审美方向与字体选择 | 工作台与模板的审美守则（避免 AI 默认风） |
| anthropics/skills: algorithmic-art | 同上 | Apache-2.0 | 生成艺术 | 封面装饰纹理的程序化生成灵感 |

## 三、图解与数据可视化（正文配图）
| 项目 | 约星标 | 许可证 | 用途 |
|---|---|---|---|
| Excalidraw | 137k | MIT | 手绘风示意图/架构草图，适合感悟与拆解文的轻松图解 |
| Mermaid | 91k | MIT | 文本写流程图/时序图/甘特图，公众号技术文标配 |
| draw.io | 64k（桌面） | Apache-2.0 | 精确架构图 |
| D2 | 26k | MPL-2.0 | 现代文本转图解语言 |
| Apache ECharts | 68k | Apache-2.0 | 数据图表配图（柱/线/饼/雷达），导出 PNG 进正文 |
| AntV G2 | 12.7k | MIT | 图形语法可视化，中文文档友好；另有 antvis/chart-visualization-skills |
| tldraw | 51k | 源码可用（非开源，生产需授权） | 仅作交互参考，不引入 |

## 四、图标与品牌素材
| 项目 | 约星标 | 许可证 | 用途 |
|---|---|---|---|
| Lucide | 26k | ISC | 2000+ 线性图标，封面/组件图标统一风格 |
| Simple Icons | 26k | CC0（商标归品牌方） | 3400+ 品牌 Logo，产品分析文配图 |
| Iconify | 6.4k | MIT | 200+ 图标集统一入口 |
| Tabler Icons | 23k | MIT | 备选线性图标集 |

## 五、开源字体（封面与排版）
| 字体 | 许可证 | 场景 |
|---|---|---|
| 思源黑体 Noto Sans SC | OFL-1.1 | 正文/标题/UI 基本盘，7 字重 |
| 思源宋体 Noto Serif SC | OFL-1.1 | 感悟/长文标题 |
| 得意黑 Smiley Sans | OFL-1.1 | 封面大字、潮流标题（字重少） |
| 霞鹜文楷 LXGW WenKai | OFL-1.1 | 引用、序言、温和气质（勿小字号） |
| JetBrains Mono | OFL-1.1 | 代码块 |
| 阿里巴巴普惠体 / MiSans | 厂商免费商用声明 | 备选正文字体，逐款核对条款 |

## 六、落地优先级（给稿成）
P0（本轮）：baoyu 五维封面体系 + 信息图布局、canvas-design 设计意图、theme-factory 主题预设、doocs/md 排版主题与代码高亮、Lucide 图标、思源/得意黑/霞鹜文楷/JetBrains Mono 字体选项——做成应用内「技能库」并真实作用于封面与排版。
P1：Mermaid/Excalidraw 风图解组件、ECharts 数据图组件、Simple Icons 品牌图标。
P2：Satori 服务端封面渲染、baoyu-post-to-wechat 三通道发布参考（API 通道需 AppID/AppSecret+IP 白名单）。
