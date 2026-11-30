---
title: 多台電腦、多種 AI 工具怎麼共用同一份設定？我的單一事實來源（SSOT）架構
date: 2026-11-30 01:00:00
thumbnail: single-source-of-truth-for-ai-agent-configs/cover.png
cover: single-source-of-truth-for-ai-agent-configs/cover.png
toc: true
yi: 規則正本只維護一份、各 AI 工具只留薄入口
ji: 換一台電腦或工具就把設定檔再複製一份
categories:
  - 技術文章
tags:
  - AI
  - Claude Code
  - Antigravity
  - AGENTS.md
  - 工作流程
---

開始把 AI 代理（AI agent）當成日常助手後，很快會遇到一個麻煩：**只要換一台電腦，或換一套 AI 工具，就要把自己的習慣從頭教一遍。**

我平常在 Windows 桌機、WSL 和 MacBook 三個環境之間切換，工具則同時用 Claude Code 與 Google Antigravity，偶爾也會碰到 Codex 或 GitHub Copilot。早期每多一個環境就把設定檔複製一份，幾週後各台電腦的規則就各自走樣，改了一邊忘了改另一邊。

這篇整理我在這三個環境實測跑通的做法：**把「規則正本」與「工具入口」拆開，維持單一事實來源（SSOT）**。不論你是靠雲端硬碟整理檔案的一般 AI 使用者，還是維護多個專案的軟體工程師，都能直接套用。

<!-- more -->

## 一、先認識三個「正在收斂中」的開放標準

文中會提到兩個名詞：**AI 工具殼（AI harness）**是指包在語言模型外面的操作介面與執行環境（如 Claude Code、Antigravity、Codex、Copilot），負責決定 AI 讀哪些檔、能跑哪些指令；**單一事實來源（SSOT）**則是每份規則只維護一個正本，其他地方只放指標，就像聯絡人存在同一個雲端帳號，換手機只要登入同步，不必手抄電話簿。

目前 AI 生態有三個開放規範正在努力成為跨工具標準，但**各家工具的支援度還在演進中，並非每個工具都全套支援**：

- **`AGENTS.md`** [1]：由 Linux Foundation 旗下 Agentic AI Foundation 託管的「資料夾說明書」，告訴 AI 這個目錄怎麼運作。目前接受度最高，但各家在無 `.git` 目錄下的上層繼承做法不同，部分網頁／桌面主畫面也不會自動讀取。
- **Agent Skills（`SKILL.md`）** [2]：由 Anthropic 發起的開放規格，把多步驟 SOP 封裝成資料夾；AI 平常只看標題與簡介，用到才讀全文以節省上下文。格式已成共識，但掃描路徑尚未統一——Antigravity 與 Codex 讀 `.agents/skills/`，Claude Code 目前只讀 `.claude/skills/` [5][7]。
- **Agent Plugins（`plugin.json`）** [3]：把一組 Skills、MCP 與設定打包成可安裝、有版本號的外掛。仍在收斂期：Antigravity 與 VS Code／Copilot 支援根目錄 `plugin.json`，Claude Code 目前則只認 `.claude-plugin/plugin.json` [5][8]。

正因為標準還在路上、各家使用者層入口位置也還沒統一，我們才需要一套「正本與入口分離」的結構。

## 二、核心架構：四層正本 ＋ 各工具薄入口

把所有提醒塞在同一份檔，跨機跨工具一定打架（例如 Windows 用 `uv`、`winget`，Mac 用 Homebrew）。依照「誰會變、多久變一次」，我把內容正本拆成四層純 Markdown，各工具入口只保留幾行轉接指標：

```text
四層正本（純 Markdown，不含工具專屬語法）
├── 1. 通用原則   ~/code/<public-plugins>/principles.md    ← 公開 repo，跨人跨機
├── 2. 個人偏好   ~/code/<private-plugins>/personal.md     ← 私人 repo，跨機共用
├── 3. 本機環境   ~/.config/agents/machine.md              ← 本機維護，不進 git
└── 4. 資料夾規則 各專案／雲端資料夾的 AGENTS.md            ← 跟著資料夾走
        │
        ├─▶ Claude Code 入口：~/.claude/CLAUDE.md（3 行 @ 匯入）
        └─▶ Antigravity 入口：~/.gemini/config/AGENTS.md（3 行 @[label](path) ＋ 補讀行）
```

- **`principles.md`**（通用原則）：跨專案都成立的工作方法，放在公開 repo [aaronyang-agent-plugins](https://github.com/jk195417/aaronyang-agent-plugins)。
- **`personal.md`**（個人偏好）：繁中習慣、知識庫位置與專案慣例，放私人 repo，換電腦 `git clone` 就有。
- **`~/.config/agents/machine.md`**（本機環境）：只寫「換機器就不同、不寫會踩雷」的事實（如 Windows 的 `uv`/`fnm`、Mac 的 Homebrew 與雲端路徑）。選這個位置與檔名，可避免跟 repo 的 `personal.md` 撞名，也不會被任何工具誤掃成專案規則。
- **各工具全域入口只留薄指標**：

Claude Code（`~/.claude/CLAUDE.md`）：

```markdown
@~/code/aaronyang-agent-plugins/principles.md
@~/code/aaronyang-personal-plugins/personal.md
@~/.config/agents/machine.md
```

Antigravity（`~/.gemini/config/AGENTS.md`）：

```markdown
@[principles](/Users/<user>/code/aaronyang-agent-plugins/principles.md)
@[personal](/Users/<user>/code/aaronyang-personal-plugins/personal.md)
@[machine](/Users/<user>/.config/agents/machine.md)

在 OneDrive 的資料夾工作時，先讀從該資料夾到 OneDrive 根目錄的每份 AGENTS.md。
```

最後這一行只寫在 Antigravity 入口，而不放進共用的 `personal.md`——因為 Claude Code 在 OneDrive 裡本來就會自動往上找 `AGENTS.md`，哪個工具的缺口就只補在那個工具的入口，保持規則精簡。

## 三、實務落地：一般使用者與工程師的做法

### 一般 AI 使用者：雲端硬碟資料夾整理法

如果不寫程式，只是用 AI 整理財務、報帳或工作文件，直接把 `AGENTS.md` 放進 OneDrive 或 Google Drive 的各層資料夾即可：

```text
OneDrive/
├── AGENTS.md           ← 整個雲端硬碟的命名與歸檔總則
├── 財務/AGENTS.md      ← 財務資料夾地圖與報稅流程
└── 專案A/AGENTS.md     ← 專案 A 的背景與交接規則
```

實務上有三個細節要注意：
1. **同一棵資料夾只留 `AGENTS.md`，不要混放 `CLAUDE.md`**，以免觸發下方提到的遮蔽規則。
2. **「檔案隨選（Files On-Demand）」要先下載本機**：只留在雲端的 `AGENTS.md` 容易讓工具首次掃描時漏讀，建議設成永遠保留在此裝置。
3. **不自動讀檔的網頁／主畫面介面**（如 claude.ai 的 Cowork），在帳號自訂指示補一句「工作前先讀從該資料夾到根目錄的每份 `AGENTS.md`」即可。

### 軟體工程師：外掛共用、Worktree 與自動同步

如果同時用多套工具管理自己的 Plugin 與 Skill，三個做法就能把跨機維護降到最低：

1. **雙 Manifest 單一來源**：以 `.claude-plugin/plugin.json` 為正本，用同步腳本（如 `sync_manifests.py`）自動產生根目錄的 `plugin.json` 並在 CI 檢查，確保 Claude Code 與支援 Agent Plugins 的工具永遠一致。
2. **主 checkout 永遠停在 `main`，開發一律開 `git worktree`**：Antigravity 可在 `~/.gemini/config/plugins.json` 直接掛載本機 `~/code/<repo>/plugins`（零複製）[7]。把「主 checkout 停在 `main`、開發開 `git worktree`」寫進 `personal.md` 讓所有 AI 共同遵守，工具就能永遠讀到穩定的 `main`，不會因切換開發分支而讀到半成品。
3. **啟動時背景自動同步 `main`**：在各機 Claude Code 的 `~/.claude/settings.json` 加一個 `SessionStart` 背景 hook（只在 repo 停在 `main` 且工作樹乾淨時執行 `git pull --ff-only -q`，實測耗時不到 0.1 秒），任何一台電腦合併 PR 後，其他機器開工就自動拉回最新版：

```json
{
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "(for r in aaronyang-agent-plugins aaronyang-personal-plugins; do [ -d ~/code/$r ] && [ \"$(git -C ~/code/$r branch --show-current)\" = \"main\" ] && [ -z \"$(git -C ~/code/$r status --porcelain)\" ] && git -C ~/code/$r pull --ff-only -q; done) >/dev/null 2>&1 &"
          }
        ]
      }
    ]
  }
}
```

## 四、各工具實測對照與四個關鍵踩坑

截至 **2026-11-30** 的實測與官方文件對照（未在本機實測者已標註）：

| AI 工具殼 | `AGENTS.md` | `.agents/skills` | 根目錄 `plugin.json` | 無 `.git` 資料夾繼承行為 | 來源 |
| --- | --- | --- | --- | --- | --- |
| **Claude Code CLI**（v2.1.277+） | ✅ 原生 | ❌ 只讀 `.claude/skills` | ❌ 只讀 `.claude-plugin/` | 往上找到磁碟根目錄；讀到子資料夾檔案時補載 | Win／WSL／Mac 實測 [4][5] |
| **Claude 主畫面（Cowork）** | ❌ 不自動讀 | — | — | 不自動讀檔案，需靠帳戶指示補讀 | 實測 |
| **Antigravity**（App／CLI／IDE） | ✅ 原生 | ✅ 原生（一層深） | ✅ 原生 | 只讀工作區本身，不往上找也不往下補載 | Win／Mac 實測 ＋ 官方文件 [6][7][8] |
| **OpenAI Codex** | ✅ 原生 | ✅ 原生 | — | 只讀目前資料夾，可用 `project_root_markers` 補救 | 官方文件，未本機實測 [9] |

四個實測踩過的陷阱，先幫你排雷：

1. **Claude Code 遮蔽規則**：預設 `claude-md-or-agents-md` 是 fallback 而非合併 [4]——只要工作目錄或**任一層上層**留有 `CLAUDE.md`（使用者層 `~/.claude/CLAUDE.md` 除外），底下所有 `AGENTS.md` 都會被跳過。Mac 記得檢查 `~`、`~/Library`、`~/Library/CloudStorage` 有沒有殘留檔。
2. **WSL 跨磁碟遮蔽**：在 WSL 從 `/mnt/c/Users/<user>/...` 啟動 Claude Code 時，Windows 的 `.claude/CLAUDE.md` 會被誤當成上層專案檔而擋掉 `AGENTS.md`；在 WSL `~/.claude/settings.json` 加上 `"claudeMdExcludes": ["/mnt/c/Users/<user>/.claude/CLAUDE.md"]` 即可排除。
3. **Antigravity 的兩個語法細節**：`plugins.json` 等 manifest **不展開 `~`**，必須寫展開後的絕對路徑 [7]；規則檔內嵌檔案要用 `@[標籤](路徑)`，裸 `@檔名` 只會解析路徑、不會展開內文 [6]。
4. **不在雲端硬碟放假 `.git`**：雲端同步容易把 `.git` 索引搞壞，改用多資料夾工作區或補讀指示安全得多。

## 結語

把規則拆成通用原則、個人偏好、本機環境與資料夾規則四層之後，真正的收穫不只是省去複製貼上，而是把「換工具的成本」降到最低。AI 工具迭代很快，只要正本跟著開放標準走、入口保持輕薄，不管明天多了一台新電腦還是換了新工具，接上正本就能立刻開工。

## 參考資料

> [4]–[8] 皆已閱讀官方文件原文並搭配 Windows／WSL／Mac 實機驗證；[1]–[3]、[9] 為官方規格與文件（[9] 尚未本機實測）。

1. [AGENTS.md Open Standard](https://agents.md/)
2. [Agent Skills Specification](https://agentskills.io/)
3. [Agent Plugins 1.0 Specification](https://agent-plugins.org/)
4. [Manage Claude's memory（Claude Code Docs）](https://code.claude.com/docs/en/memory)
5. [Agent Skills（Claude Code Docs）](https://code.claude.com/docs/en/skills)
6. [Rules（Antigravity Docs）](https://antigravity.google/docs/rules)
7. [Customization discovery（Antigravity Docs）](https://antigravity.google/docs/customization-discovery)
8. [Plugins（Antigravity Docs）](https://antigravity.google/docs/plugins)
9. [AGENTS.md（OpenAI Codex Docs）](https://developers.openai.com/codex/guides/agents-md)
