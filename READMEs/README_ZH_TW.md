[English](../README.md) | [简体中文](README_CN.md) | [日本語](README_JA.md) | [Español](README_ES.md) | [Français](README_FR.md) | [Deutsch](README_DE.md) | [Русский](README_RU.md) | [Português](README_PT.md)

> [!WARNING]
> **本外掛已停止維護。** DeepSeek Harness 已在 0.4.0-rc.1 中原生支援立即傳送排隊訊息，本外掛提供的附加資訊注入能力已由官方內建。請升級 DSH 並解除安裝本外掛。儲存庫繼續保留供參考，若官方功能不足，維護可能恢復。

# 立即附加請求

> 最小化說明：DSH 目前的語言選擇器不提供繁體中文。本外掛只讀取 DSH 的語言設定，不讀取系統語言，因此此語系在 DSH 中不會生效；本地化失敗時會回退英文。

![English fallback preview](../docs/preview.en.png)

當 DeepSeek Harness 正在執行工具，而使用者送出的訊息進入等待佇列時，等待佇列會保持原樣。點擊佇列訊息右側的紙飛機傳送按鈕（Steer／立即傳送），即可將該訊息加入下一步傳送清單。外掛會依點擊順序，將選取的訊息合併為一則「附加資訊」上下文注入。沒有點擊的訊息會繼續留在等待佇列，作為下一輪對話處理。

## 安裝

從 npm 安裝：

```sh
npm install dsh-append-instant-request
dsh plugin add dsh-append-instant-request
```

或直接從 GitHub 安裝：

```sh
dsh plugin add github:sqxy090123/dsh-append-instant-request
```

在 DSH 的「外掛」頁面選擇「新增外掛」，指向本儲存庫目錄即可安裝為本機外掛。儲存庫的 `dist/` 目錄也包含 `npm pack` 產生的安裝包。

## 行為

- 工具階段內不會自動消費 `next-turn` 等待佇列；所有佇列訊息預設保留到下一輪。
- 點擊佇列訊息的紙飛機按鈕，會將該訊息移至下一步傳送清單；連續點擊多則訊息時，會依點擊順序排列。
- 在下一次模型請求前，只會將傳送清單中的使用者訊息合併為一則上下文訊息，來源標記為「附加資訊」。
- 注入訊息會顯示為「上下文注入」列，展開後可看到依編號排列、逐則換行的原始輸入。
- 模型側注入內文使用英文，以維持英文提示詞的一致性與處理效率；介面標題、來源標籤與摘要跟隨 DSH 介面語言：英文、簡體中文、日文、西班牙文、法文、德文、俄文、葡萄牙文。繁體中文與韓文的介面字典已預置，待 DSH 語言選擇器支援後自動生效。
- 未被點擊的訊息不會被外掛移動或刪除，仍依 DSH 原有佇列行為在下一輪處理。
- 若已選取訊息所在的步驟被拒絕或取消，DSH 的 claim 回退機制會將訊息送回等待佇列。
- 佇列列沒有新增獨立按鈕；沿用現有紙飛機傳送按鈕（內部動作為 `steer`）作為「立即傳送」。

## 已知限制

- 僅適用於會呼叫工具的模型輪次；一般文字回覆期間點擊立即傳送，仍依 DSH 原有引導行為處理。
- 依賴目前 DSH 的 `agent/pre-step`、`agent/turn-stopping` 與 `session/event` 行為，已在 DSH `0.4.0-alpha.2` 上驗證。

## 授權條款

MIT
