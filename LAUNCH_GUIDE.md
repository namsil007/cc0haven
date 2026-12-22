# MeshZero 上線與賺錢啟動手冊（GitHub 新手傻瓜版）

這個專案採用 **零相依（Zero-dependency）靜態網站＋每週自動同步** 架構，固定主機費用為 **\$0/月**，第一版已自動抓好 **536 筆真實 3D 資產**（522 筆 Poly Haven CC0 模型＋14 筆精選遊戲／Blender 套件與授權除雷範例），並自動產生 **540 個獨立 SEO 頁面與 `sitemap.xml`**。

---

## 第一步：把網站免費發布到 GitHub Pages（約 10 分鐘）

1. 到 GitHub 建立一個新的 **Public** Repository，名字取 `meshzero`（也可以取你喜歡的站名）。
2. 修改 `config/site.json` 裡的 `baseUrl`，把 `YOUR_GITHUB_USERNAME` 換成你的 GitHub 帳號：
   ```json
   "baseUrl": "https://你的帳號.github.io/meshzero"
   ```
3. 把本資料夾所有檔案推送到該 Repository 的 `main` 分支（或直接在 GitHub 網頁點 `Add file → Upload files`）。
4. 到 Repository 的 **Settings → Pages → Build and deployment**：
   * **Source** 選擇 **GitHub Actions**。
5. 切到 **Actions** 分頁，等待 `Build & Deploy to GitHub Pages` 跑出綠色勾勾（約 30 秒），你的網站就正式上線了！

> **自動更新已內建**：每週一台灣時間上午 11:00，GitHub Actions 會自動呼叫 Poly Haven 公開 API 抓取新上架 CC0 模型、補上繁中標籤並自動重新發布，**不用你手動開電腦**。

---

## 第二步：帶著上線網址去申請高佣金聯盟分潤（約 15 分鐘）

網站上線後，帶著你的網址依序申請這 3 個 SaaS 持續分潤計畫（過審後通常 1～3 天生效）：

1. **Tripo 3D Affiliate**（新戶高佣金＋續訂分潤）：`https://www.tripo3d.ai/affiliate`
2. **Meshy AI Affiliate**（20% 持續 12 個月）：`https://www.meshy.ai/affiliates`
3. **3D AI Studio Affiliate**（25% 持續分潤）：`https://www.3daistudio.com/Affiliate`

**通過後怎麼換上你的分潤連結？**
你完全不需要改程式碼！只要打開 GitHub 上的 **`config/affiliates.json`**，把對應工具的 `affiliateUrl` 換成你的專屬連結並按 Commit，網站就會在 30 秒內自動更新全站 540 個頁面的所有按鈕。

---

## 第三步：串接免費電子報（約 5 分鐘）

1. 到 **Buttondown** 或 **Brevo** 申請免費帳號。
2. 取得你的訂閱表單 POST 網址，貼進 **`config/site.json`** 的 `newsletter.formAction` 欄位即可。

---

## 第四步：未來擴充到 PBR 材質與 HDRI（只要改 2 行！）

等你第一階段（遊戲／Blender 3D 模型）開始有自然流量後，想要打開 **Poly Haven 的 850+ PBR 材質與 990+ HDRI**（瞬間讓站內 SEO 頁面從 540 頁暴增到 **2,300+ 頁**）：

只要打開 **`config/site.json`**，把 `false` 改成 `true`：
```json
"sources": {
  "polyhaven": {
    "models": true,
    "textures": true,
    "hdris": true
  }
}
```
接著到 GitHub **Actions → Weekly CC0 Asset Sync & Deploy → Run workflow** 手動按一次執行，全站就會自動長出 PBR 與 HDRI 分類！

---

## （選配）讓 AI 自動潤飾新模型的繁體中文介紹

目前內建 `data/zh_dictionary.json` 免費詞庫就能零成本運作。如果你希望未來新同步的模型都有更自然的繁中名稱與描述：
* 到 Repository 的 **Settings → Secrets and variables → Actions → New repository secret**
* 新增 `GEMINI_API_KEY`（或 `OPENAI_API_KEY`）
* 腳本只會針對「新增還沒翻譯過」的模型呼叫 API，並永久快取在 `data/zh_translations_cache.json`，每月花費幾乎趨近 \$0。

---

## 第五步：第一週零成本冷啟動導流清單

上線後不要乾等 Google SEO，立刻去這幾個地方發一篇真誠的「工具分享文」：
* **繁中圈**：巴哈姆特（Blender / 獨立遊戲相關板）、台灣獨立遊戲開發者 FB 社團、Blender Taiwan 社團、Threads。
* **英文圈**：Reddit `r/gamedev`、`r/blender`、`r/indiedev`、`r/godot`（用 `/en/` 英文版網址分享）。
* **Google Search Console**：把 `https://你的帳號.github.io/meshzero/sitemap.xml` 提交給 Google，加速收錄 540 個雙語頁面。
