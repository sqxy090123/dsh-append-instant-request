English | [简体中文](READMEs/README_CN.md) | [日本語](READMEs/README_JA.md) | [Español](READMEs/README_ES.md) | [Français](READMEs/README_FR.md) | [Deutsch](READMEs/README_DE.md) | [Русский](READMEs/README_RU.md) | [Português](READMEs/README_PT.md)

> [!WARNING]
> **This plugin is no longer maintained.** DeepSeek Harness 0.4.0-rc.1 natively supports sending queued messages immediately, so the appended-info injection this plugin provided is now built in. Upgrade DSH and uninstall this plugin. The repository stays available for reference, and maintenance may resume if the native feature proves inadequate.

# Instant append request

When DeepSeek Harness is running a tool and the user sends messages that enter the waiting queue, the queue stays intact. Click the paper-plane send button on a queued message (Steer / send immediately) to move it into the next-step send list. The plugin merges the selected messages into one “Appended info” context injection in click order. Messages that are not clicked stay in the waiting queue for the next turn.

![English preview of the context injection row](docs/preview.en.png)

## Installation

Install from npm:

```sh
npm install dsh-append-instant-request
dsh plugin add dsh-append-instant-request
```

Or install directly from GitHub:

```sh
dsh plugin add github:sqxy090123/dsh-append-instant-request
```

You can also choose **Add plugin** in the DSH **Plugins** page and point it at this repository directory. The `dist/` directory contains the `npm pack` artifact. The plugin has no build step and no `prepare` script.

## Behavior

- The plugin does not automatically consume the `next-turn` waiting queue during tool phases; all queued messages stay queued by default.
- Clicking a queued message’s paper-plane button moves it into the next-step send list. Clicking several messages orders them by click order.
- Before the next model request, only the selected user messages are merged into one context message whose source is “Appended info”.
- The injected message is shown as a context-injection row. Expanding it reveals the original input, numbered and separated by line breaks.
- The model-facing injection text is English for consistent processing. The row title, source label, and summary follow the DSH interface language: English, Simplified Chinese, Japanese, Spanish, French, German, Russian, and Portuguese.
- Messages that are not clicked are neither moved nor deleted; they keep the normal DSH queue behavior for the next turn.
- If a selected step is rejected or cancelled, DSH’s claim fallback returns the selected messages to the waiting queue.
- No separate queue-row button is added; the existing paper-plane send button (internal action `steer`) is reused as “send immediately”.

## Known limitations

- The append-info merge applies only to model turns that call tools. Clicking send immediately during an ordinary text reply keeps DSH’s normal steer behavior.
- Requires DSH `0.4.0-alpha.2` behavior for `agent/pre-step`, `agent/turn-stopping`, and `session/event`.

## License

MIT
