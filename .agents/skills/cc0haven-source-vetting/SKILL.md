---
name: cc0haven-source-vetting
description: Vet, audit, and optionally integrate new 3D asset websites for the CC0Haven project (namsil007/cc0haven). Use whenever the user shares a 3D model, texture, HDRI, or game asset website URL and asks to check its license, free content, login requirements, thumbnails, API feasibility, or add it to CC0Haven.
---

# CC0Haven Source Vetting & Integration Skill

Use this workflow whenever the user shares a candidate 3D asset website URL for **CC0Haven** (`/home/antigravity/meshzero`, GitHub `namsil007/cc0haven`, live at `https://namsil007.github.io/cc0haven/`).

## 1. Non-Negotiable Curation Rules

1. **Zero-Login Direct Download (`noLogin: true`)**
   - Browsing without an account is NOT enough. Always inspect an actual item page and trace where the **Download** button leads.
   - If downloading requires signing up, logging in, adding to a checkout cart with account registration, or redirects to a login-gated host (e.g., Sketchfab, BlendSwap, MyMiniFactory), mark **Login Required → Reject / Skip**.
2. **Commercial-Safe License Radar**
   - Always check BOTH the site's license/terms page AND at least 1–2 individual asset pages (some sites claim "open" on the homepage while individual uploads are `CC BY-NC`).
   - Classify strictly into one of four tiers:
     - `cc0` (`strictCC0: true`): 100% CC0 / Public Domain — commercial use allowed, zero attribution, no redistribution restrictions. -> **Approve**.
     - `custom-cc0` (`strictCC0: false`, `licenseTier: "custom-cc0"`): Commercial use & modification allowed with zero attribution inside games/renders, only restricts re-uploading raw files to other stock sites (e.g., BlenderBoom, Share Textures). -> **Approve with amber `商用OK` badge & explicit license note**.
     - `mixed` (`strictCC0: false`, `licenseTier: "mixed"`): Mixes CC0 with CC-BY or NC uploads. -> **Only integrate individual items if an official API can strictly filter to pure CC0**; otherwise skip or only list as a clearly warned portal if explicitly requested.
     - `reject`: Predominantly CC-BY, NC (non-commercial), paid-only, or login-walled. -> **Reject / Skip**.
3. **Real Official Source Thumbnails Only (Zero AI Placeholders)**
   - Never generate AI placeholder images for 3D asset cards; users rely on thumbnails to compare real models before clicking through.
   - Always test thumbnail URLs with a standard browser `User-Agent` AND `Referer: https://namsil007.github.io/cc0haven/` (do not rely on default `curl` UA alone, as some hosts like `kenney.nl` reject curl UA with 403 while returning 200 to browsers).
   - If a directory-portal card has no hotlinkable official preview image, leave `thumbnailUrl: ""` so `src/app.js` and `scripts/build.mjs` render the clean typographic SVG card.
4. **Respect Original Creators & ToS**
   - Always check `robots.txt` and Terms of Service first.
   - Never scrape sites whose ToS forbid scraping or whose `robots.txt` disallows `/api/`.
   - Never re-host or mirror raw 3D files; store metadata only and link directly to the creator's original asset/pack page.
5. **Skip Duplicates & Mirror Aggregators Automatically**
   - Before integrating any URL, check `config/site.json`, `scripts/sources/`, and `data/curated_packs.json` to see if that domain/source is already included. If already present, skip it cleanly and notify the user.
   - Always inspect sample asset pages/slugs to verify the site hosts **original** creator assets rather than re-mirroring upstream sources already in CC0Haven (e.g., `cc0-textures.com` re-mirrors ambientCG / Poly Haven / Share Textures). Skip duplicate aggregators and, if they contain any unique upstream creator, recommend vetting the original creator directly instead.

## 2. Live 5-Step Audit Procedure

Before writing any code, run these checks for every URL the user provides:

1. **Connectivity & Policy Check**:
   - Check HTTP status (`curl -sIL`), `robots.txt`, and whether official public APIs exist (e.g., WordPress REST `/wp-json/wp/v2/`, WooCommerce Store API `/wp-json/wc/store/v1/products`, documented JSON API, or sitemap).
2. **Real Download Flow Check**:
   - Inspect an actual individual asset page (or use web search if Cloudflare-gated) to confirm whether clicking Download immediately serves the file without login or checkout.
3. **License & Scope Audit**:
   - Verify exact license(s), free vs paid ratio, total asset count, supported formats (`GLB`, `GLTF`, `FBX`, `OBJ`, `BLEND`, `STL`), and whether it fits Phase 1 (3D models / game kits / characters / scans) or Phase 2 (PBR textures / HDRIs).
4. **Thumbnail Hotlink Check**:
   - Extract 1–3 real preview image URLs from item pages and test `HTTP 200` using a desktop Chrome `User-Agent` and `-e "https://namsil007.github.io/cc0haven/"`.
5. **Select Integration Tier**:
   - **Tier 1 — Automated Per-Model Syncer** (best for clean public APIs with individual model pages, e.g., Poly Haven, Three D Scans, BlenderBoom):
     - Add `scripts/sources/<slug>.mjs` with offline fallback cache `data/<slug>_items_cache.json` and HTML-entity decoding.
     - Add toggle in `config/site.json`, wire in `scripts/sync_assets.mjs`, and add cache file to `.github/workflows/weekly-sync.yml`.
   - **Tier 2 — Curated Pack Entries** (best for pack-based sites like Kenney, Quaternius, KayKit, 3DModelsCC0):
     - Add verified entries to `data/curated_packs.json` with real `thumbnailUrl`, `noLogin: true`, `licenseTier`, and rich sub-item keywords in `tagsZh`/`tagsEn`.
   - **Tier 3 — Portal Entry** (when scraping/API is disallowed or unavailable, e.g., Share Textures):
     - Add a single portal card in `data/curated_packs.json` with honest description & license note.
   - **Skip / Reject**:
     - Do not modify repo files; explain clearly why it failed the vetting rules and recommend safer alternatives if applicable.

## 3. Audit Report Format (Traditional Chinese)

Unless the user explicitly says "直接加進去", present this concise vetting table first and ask for confirmation before modifying the site:

- **來源名稱與網址**
- **免費內容與規模**（模型類型、格式、數量、屬於第一階段 3D 模型或第二階段 PBR/HDRI）
- **是否需要登入**（實測下載按鈕結果：✅ 免登入直載 / ❌ 需登入註冊）
- **授權判定**（`100% CC0` / `Custom CC0` / `混合授權` / `禁止商用 NC`）
- **縮圖與自動化可行性**（是否有原站實拍圖、是否支援 Tier 1 自動單體同步 / Tier 2 套包 / Tier 3 入口 / 跳過）
- **綜合建議**（收錄方案或跳過原因）

## 4. Post-Approval Integration & Deployment Checklist

When the user approves adding a vetted source:
1. Run `git pull --ff-only origin main` in `/home/antigravity/meshzero`.
2. Implement Tier 1 / Tier 2 / Tier 3 changes and update `data/zh_dictionary.json` if needed (audit Chinese titles to prevent word collisions like `Pan -> 平底鍋`).
3. Run syntax checks (`node --check`), `npm run sync`, and `npm run build`.
4. Assert catalog counts, `noLogin === true`, license tiers, real thumbnails, and valid generated HTML.
5. Commit, push to `origin main`, watch the GitHub Actions run (`gh run watch`), and confirm live `HTTP/2 200`.
