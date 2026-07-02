# Beginner Guide | 新手指南

## 中文

### 这个工具适合谁

如果你经常用 Codex、Claude Code、Cursor 或其他 AI 编程工具，并且经常忘记“上次为什么这样决定”“用户有什么偏好”“上个 agent 留了什么坑”，这个工具可以帮你整理长期记忆。

### 第一次使用

1. 打开 Agent Memory Arena 页面。
2. 在左侧输入框粘贴一段 AI 编程会话。
3. 点击“抽取候选记忆”。
4. 在中间列表检查每条候选。
5. 对有价值的条目点击“保存”。
6. 对无价值的条目点击“忽略”。
7. 在右侧记忆库中搜索或筛选。
8. 点击“加入交接包”提高重要条目的优先级。
9. 点击“导出 Markdown”，把生成内容交给下一个 agent。
10. 点击“导出 JSON”，保存自己的记忆库备份。

### 数据会上传吗

不会。当前版本只使用浏览器本地存储，解析和导出都在你的浏览器里完成。

### 推荐输入格式

你可以直接粘贴普通会话文本。如果想提高抽取质量，可以在重要行前写：

```text
Decision: ...
Failure: ...
Preference: ...
Handoff: ...
```

## English

### Who This Is For

Use this if you work with Codex, Claude Code, Cursor, or other AI coding agents and often lose track of why a decision was made, what the user prefers, or what the next agent should know.

### First Use

1. Open Agent Memory Arena.
2. Paste an AI coding session into the left text area.
3. Click Extract Memory.
4. Review each candidate in the middle pane.
5. Save valuable items.
6. Ignore noisy items.
7. Search or filter the vault on the right.
8. Add important items to the handoff pack.
9. Export Markdown for the next agent.
10. Export JSON to back up your memory vault.

### Is Data Uploaded?

No. The current version uses browser local storage. Parsing and export happen inside your browser.

### Recommended Input Format

Plain session text works. For better extraction, prefix important lines with:

```text
Decision: ...
Failure: ...
Preference: ...
Handoff: ...
```
