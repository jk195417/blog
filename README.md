# Hong Xin's Blog

部落格用 [hexo](https://github.com/hexojs/hexo) 搭建
主題是放在 repo 裡的自製主題「小鎮海線書頁」（`themes/coastline`）：

- 中性白灰美術館紙（`#EFEFED` / `#F8F8F6`）× 低飽和松青（`#3B5F56`）× 克制暖琥珀 Highlight（`#9A673D` / `#F3ECE3`），支援「晨間／黃昏／夜燈」三態切換
- 首頁頂部採建築清線風格（Architectural Ligne Claire）連續外輪廓 SVG 描繪高雄海線家鄉天際線，搭配 2D 票根頭版卡、分類微圖示與年份站牌路線
- 文章頁側邊（行動版改為頂部收合）的「本頁行程」目錄標示每節起始閱讀時間與閱讀進度，程式碼區塊採淺紙底礦物墨水高亮
- 內建純靜態 `/search/` 站內即時搜尋（由 `/search.json` 驅動）
- 文章 front-matter 可選填 `badge:`（暖琥珀重點標記，不寫不顯示），只有明寫 `updated:` 才會顯示更新日期
- 主題設定在 `themes/coastline/_config.yml`，站台自己的覆寫放在 `_config.coastline.yml`
部屬於 Github Pages 上：<https://blog.yang-hong-xin.com>

## Usage

需要 Node.js 22 以上（建議使用 `.nvmrc` 指定的版本）

啟動 localhost server

```bash
npm install
npm start
```

連同草稿一起預覽

```bash
npm run start:draft
```

產生靜態檔案

```bash
npm run build
```

## Deployment

push 到 `main` 後，GitHub Actions 會自動 build 並部屬至 `gh-pages` branch。

也可以在本機手動部屬

```bash
npm run deploy
```
