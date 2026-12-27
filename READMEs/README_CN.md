[English](../README.md) | 简体中文 | [日本語](README_JA.md) | [Español](README_ES.md) | [Français](README_FR.md) | [Deutsch](README_DE.md) | [Русский](README_RU.md) | [Português](README_PT.md)

> [!WARNING]
> **本插件已停止维护。** DeepSeek Harness 已在 0.4.0-rc.1 中原生支持立即发送排队消息，本插件提供的追加信息注入能力已由官方内置。请升级 DSH 并卸载本插件。仓库继续保留供参考，若官方功能不够用，维护可能恢复。

# 立即追加请求

当 DeepSeek Harness 正在执行工具、而用户发送的消息进入等待队列时，等待队列保持原样。点击排队消息右侧的纸飞机发送按钮（Steer / 立即发送），即可把该消息加入下一步发送列表。插件会按点击顺序，把选中的消息合并成一条“追加信息”上下文注入。没有被点击的消息继续留在等待队列，作为下一轮对话处理。

![简体中文上下文注入行预览](../docs/preview.zh.png)

## 安装

从 npm 安装：

```sh
npm install dsh-append-instant-request
dsh plugin add dsh-append-instant-request
```

或直接从 GitHub 安装：

```sh
dsh plugin add github:sqxy090123/dsh-append-instant-request
```

也可以在 DSH 的“插件”页面选择“添加插件”，指向本仓库目录进行本地安装。仓库的 `dist/` 目录同时提供 `npm pack` 生成的安装包。本插件没有构建步骤，也不需要 `prepare` 脚本。

## 行为

- 工具阶段内不自动消费 `next-turn` 等待队列；所有排队消息默认保留到下一轮。
- 点击某条排队消息的纸飞机发送按钮，会把该消息移动到下一步发送列表；连续点击多条时，按点击顺序排列。
- 到下一步模型请求前，只把发送列表中的用户消息合并为一条上下文消息，来源标记为“追加信息”。
- 注入消息会显示为“上下文注入”行，展开后可以看到按编号排列、逐条换行的原始输入。
- 模型侧注入正文使用英文，以保持英文提示词的一致性和处理效率；界面标题、来源标签和摘要跟随 DSH 界面语言：英文、简体中文、日文、西班牙文、法文、德文、俄文、葡萄牙文。
- 未被点击的消息不会被插件移动或删除，仍按 DSH 原有队列行为在下一轮处理。
- 点击后进入发送列表的消息如果所在步骤被拒绝或取消，会由 DSH 的 claim 回退机制返回等待队列。
- 队列行没有新增独立按钮；复用现有纸飞机发送按钮（其内部动作是 `steer`）作为“立即发送”。

## 已知限制

- 仅适用于会调用工具的模型轮次；普通文本回复期间点击立即发送仍按 DSH 原有引导行为处理。
- 依赖当前 DSH 的 `agent/pre-step`、`agent/turn-stopping` 与 `session/event` 行为，已在 DSH `0.4.0-alpha.2` 上验证。

## 许可证

MIT
