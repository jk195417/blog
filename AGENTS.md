# Blog Repo Guidelines

Hexo 8 static blog deployed to <https://blog.yang-hong-xin.com>.

## Theme & Config

- Active theme is the custom in-repo theme `coastline` (`themes/coastline/`); site overrides live in `_config.coastline.yml`.
- `themes/calendar/`, `_config.calendar.yml`, `_config.icarus.yml`, and `hexo-theme-icarus` are legacy and unused — do not edit them for site changes.
- Reference [README.md](README.md) for theme-specific features (`badge`, `updated`, reading-time TOC, morning/dusk/night modes, static `/search/`).

## Writing Posts

- Place posts at `source/_posts/YYYY/MM/<slug>.md` with `post_asset_folder: true` (put post images in the matching sibling folder).
- Use `scaffolds/post.md` as the front-matter template (`title`, `date`, `categories`, `tags`, `toc`, optional `thumbnail`/`cover`/`badge`/`updated`).
- When a post's content changes substantively (new or corrected information, rewritten sections), add or bump `updated:` to the current time; ask the author if unsure. Do not bump it for typo fixes, tag/category changes, formatting, or asset-only changes. `updated:` drives both the sitemap `lastmod` and the "更新於" date shown on the post.
- Reuse existing canonical tags (1–4 per post) instead of inventing synonyms or one-off tags; use standard casing for proper nouns (`macOS`, `Rails`, `HTTPS`) and Traditional Chinese for concepts (`報稅`, `開發工具`).

## Build & Deploy

- Requires Node.js >= 22 (see `.nvmrc`).
- Preview locally with `npm start` (or `npm run start:draft`), and verify changes with `npm run build` before opening a PR.
- Pushing/merging to `main` automatically builds and deploys to `gh-pages` via `.github/workflows/pages.yml`; do not run `npm run deploy` manually.
