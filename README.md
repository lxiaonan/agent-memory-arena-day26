# Agent Memory Arena | AI 协作记忆竞技场

> Day 26 practical site. A local-first workbench that extracts durable AI coding memories from messy agent sessions.

![Screenshot](docs/screenshot.png)

![Demo](docs/demo.gif)

## 中文

Agent Memory Arena 解决的是 AI 编程用户每天都会遇到的一个小而烦的问题：一段 Codex、Claude Code 或 Cursor 会话里有很多关键决策、失败教训、用户偏好和交接点，但会话结束后它们很快被上下文冲掉。

这个项目已经实现了可用的本地工作流：

- 粘贴一段 AI 编程会话文本。
- 自动抽取候选记忆，并按决策、失败教训、用户偏好、交接分组。
- 给每条候选生成可解释的实用分数和标签。
- 人工审阅候选，保存或忽略。
- 在记忆库里搜索、按类型过滤、按最低分筛选。
- 把关键记忆加入交接包。
- 导出 Markdown 交接包或 JSON 记忆库。
- 导入 JSON 记忆库继续使用。
- 使用浏览器本地存储，不上传文本。
- UI 内置中英文切换。

### 真实用户流程

1. 打开页面，粘贴一段 AI coding 会话。
2. 点击“抽取候选记忆”。
3. 检查候选里的决策、失败教训、偏好和交接点。
4. 保存有价值的项目，忽略噪音。
5. 在记忆库中搜索或筛选，调整最低分。
6. 把重要条目加入交接包。
7. 导出 Markdown 给下一个 agent，或导出 JSON 作为自己的长期记忆库。

### 今天真正实现了什么

实现了本地文本解析、记忆分类、评分、标签、候选审阅、记忆库、本地持久化、搜索筛选、Markdown 导出、JSON 导入导出、双语界面和响应式三栏工作台。

诚实限制：它不是连接大模型的“自动总结 AI”。当前版本使用确定性规则从文本里找出高价值记忆，因此不需要 API key，也不会把会话发给第三方。

### 同日灵感来源

- linux.do：当天看到 Codex/Claude Code 工作流、Agent 框架、模型切换和会话连续性相关讨论，说明开发者正在频繁切换 agent 与工具。
- GitHub Trending：当天趋势集中在 AI gateway、agent multiplexer、sandbox、agent-ready design system 等项目，说明 agent 工具链越来越碎片化。
- Hacker News Show HN：当天出现 local memory for coding agents 方向的项目，印证“跨会话记忆”是当前真实需求。
- 掘金/开发社区：AI 工程化、前端效率、开发者工作流仍是热门内容。

### 创新点

它不是聊天记录阅读器，而是把“候选记忆审阅”和“交接包导出”放进同一个本地工具：用户能明确决定哪些记忆进入长期 vault，避免 agent 自动总结时把噪音也写进上下文。

### Frontend Design Pass

- 目标用户：重度使用 AI 编程 agent 的开发者和产品构建者。
- 视觉方向：研究实验室里的密集控制台，纸墨底、三栏流程、状态色标签。
- 字体策略：窄体大标题、清晰正文、monospace 元数据。
- 色彩系统：paper/ink 基底，teal 表示保存价值，red 表示失败教训，ochre 表示偏好，blue 表示决策。
- 布局策略：输入、审阅、记忆库三栏，不使用 hero 加卡片墙。
- 动效计划：轻量 hover、focus-visible，强调效率而非装饰。
- 防 AI 味：无紫蓝渐变、无空洞营销 hero、无重复 dashboard shell。

## English

Agent Memory Arena solves a small but persistent pain for AI coding users: a Codex, Claude Code, or Cursor session contains decisions, failures, preferences, and handoff notes, but those useful details disappear when the context window moves on.

The shipped product includes a real local workflow:

- Paste an AI coding session transcript.
- Extract candidate memories grouped as decisions, lessons, preferences, and handoff notes.
- Score and tag each candidate.
- Review candidates manually, then save or ignore them.
- Search the memory vault, filter by type, and adjust the minimum score.
- Promote important items into a handoff pack.
- Export Markdown handoff packs or JSON archives.
- Import a JSON archive back into the vault.
- Store data in the browser locally.
- Switch the product UI between Chinese and English.

### Real User Workflow

1. Open the page and paste an AI coding session.
2. Click extract memory.
3. Review decisions, failures, preferences, and handoff notes.
4. Save useful items and ignore noise.
5. Search or filter the vault and adjust the score threshold.
6. Promote important items into the handoff pack.
7. Export Markdown for the next agent or JSON for long-term reuse.

### What Is Implemented Today

The build includes deterministic transcript parsing, memory classification, scoring, tagging, candidate review, a local vault, local persistence, search/filter, Markdown export, JSON import/export, bilingual UI, and a responsive three-pane workbench.

Honest limitation: this is not a model-connected automatic summarizer. It uses deterministic rules to identify high-value memory, so it needs no API key and does not send transcripts to third parties.

### Differentiator

It is not a transcript reader. It combines candidate memory review with handoff-pack export so the user decides what becomes durable context instead of letting an automatic summary preserve noise.

## Development

```bash
npm install
npm run dev
npm run build
```

GitHub Pages URL: https://lxiaonan.github.io/agent-memory-arena-day26/
