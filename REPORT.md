# Pop Blog（Astro）專案評估報告

> 報告日期：2026-12-06
> 分析範圍：`src/`、`public/`、`astro.config.mjs`、`package.json`、`.github/workflows/`
> 驗證方式：`npm run build`（成功，38 頁 / 3.0 秒）、產物與原始碼靜態掃描、`rg` 資產引用檢查
> 備註：本檔取代先前的亂碼版本，內容已重新以 UTF-8 撰寫。

---

## 一、總覽

### 1.1 專案定位

個人開發部落格（PopJ0ker Workshop），以 Astro 靜態輸出部署於 GitHub Pages，子路徑 `/pop-blog`。
內容為技術筆記、專案紀錄與個人簡歷，並附帶 Decap CMS 後台。

### 1.2 技術棧

| 類別 | 使用項目 |
| --- | --- |
| 框架 | Astro 7（SSG、Content Collections、View Transitions） |
| 樣式 | Tailwind CSS 4（`@theme`、oklch 色票）、`@tailwindcss/typography` |
| 互動 | React 19（僅 `InteractiveGrid`）、原生 `<script>` |
| 內容 | MDX、glob loader、Zod schema |
| 附加 | RSS、Sitemap、Giscus 留言、Decap CMS、PWA manifest |
| 部署 | GitHub Actions → GitHub Pages |
| 型別 | TypeScript strict + `@/*` 路徑別名 |

### 1.3 規模數據（本次實測）

| 指標 | 數值 |
| --- | --- |
| 建置頁面數 | 38 頁 |
| 建置時間 | 3.0 秒 |
| `dist/` 總大小 | **11.58 MB** |
| 其中 `dist/static/images` | **9.70 MB（84%）** |
| 文章數 | 4 篇 |
| 標籤數 | 15 個 |
| 殘留舊 feed 檔 | 30 個 |

### 1.4 健康度評分

| 面向 | 評分 | 說明 |
| --- | --- | --- |
| 架構設計 | A− | 分層清楚，但共用邏輯重複 |
| 效能 | B− | 程式面有意識優化，但資產未優化，9.7 MB 圖片 |
| SEO | B | 基礎完整，缺 article meta / JSON-LD |
| 可維護性 | C+ | 無 lint/type check/test，設定硬編碼多 |
| 無障礙 | B− | 基本語意良好，缺 skip link 與部分 ARIA 狀態 |
| 內容一致性 | C | 分頁/重複頁面/殘留檔有實際錯誤 |
| **整體** | **B−** | 體質良好，問題集中在「資產、重複邏輯、分頁正確性」 |

---

## 二、優點

1. **架構分層清楚**
   `layouts/`、`components/`、`pages/`、`data/`、`content/` 職責分明；`BaseLayout.astro` 統一 head 與版面，避免重複。

2. **純靜態輸出，部署成本極低**
   全站 SSG，無伺服器；GitHub Actions 自動建置與部署（`.github/workflows/pages.yml`），流程完整。

3. **深色模式處理正確**
   `BaseLayout.astro` 在 `<head>` 內以 inline script 讀取 `localStorage` 與系統偏好，**無 FOUC（白閃）**；`localStorage` 持久化 + `themechange` 事件讓 Giscus 與 WebGL 同步換色，設計成熟。

4. **效能已有意識地優化**
   - WebGL 背景以 `client:media="(min-width: 768px)"` 只在桌面載入。
   - 手機端改用純 CSS 網格背景，並在 shader 內以 `uIsMobile` 降低取樣次數（`InteractiveGrid.tsx`）。
   - 全域支援 `prefers-reduced-motion`（`global.css`）。
   - 使用 View Transitions，頁面切換有質感。

5. **SEO 基礎齊備**
   canonical、Open Graph、Twitter Card、`sitemap`、`robots.txt`、RSS、`lang="zh-TW"`、`theme-color`、Google 站長驗證皆已設定。

6. **功能完整度高**
   站內搜尋（Ctrl/⌘+K）、標籤索引與分頁、文章目錄（TOC）、上一篇/下一篇、Giscus 留言（含主題同步）、PWA 安裝提示、Decap CMS 後台。

7. **型別與別名設定**
   `tsconfig.json` 繼承 `astro/tsconfigs/strict` 並開啟 `strictNullChecks`，設定 `@/*` 別名。

8. **可及性細節**
   外部連結使用 `rel="noopener noreferrer"`、裝飾性圖片 `alt=""`、表單與導覽有 `aria-label`、`dialog` 使用原生 `showModal()`。

---

## 三、缺點與風險（依嚴重度）

### P0：正確性與內容一致性（會產生壞連結 / 重複內容）

| # | 問題 | 證據 | 影響 |
| --- | --- | --- | --- |
| P0-1 | **標籤分頁重複頁面**：`/tags/x/`（顯示全部文章）與 `/tags/x/page/1/`（只顯示 5 篇）同時存在 | `src/pages/tags/[tag].astro` 未分頁；`src/pages/tags/[tag]/page/[page].astro` 第 12–15 行對每個標籤都產生 `page/1`；`dist/sitemap-0.xml` 可見成對 URL | 重複內容、SEO 分散權重、兩頁內容不一致 |
| P0-2 | **標籤頁分頁無法到達**：標籤首頁沒有任何「下一頁」連結 | `tags/[tag].astro` 只輸出 `taggedPosts` 全部 | 文章超過 5 篇的標籤，使用者無法透過 UI 翻頁 |
| P0-3 | **部落格最後一頁「Next」連到不存在的頁** | `blog/page/[page].astro` 第 20 行條件 `current < pageCount + 1`，在最後一頁仍為真 | 404 壞連結 |
| P0-4 | **30 個殘留的舊 feed 檔被部署** | `public/tags/**/feed.xml`（含 `book`、`canada`、`next-js` 等已不存在標籤），`dist/tags/algorithm/feed.xml` 仍為 2026/12/05 舊內容 | 舊網址被搜尋引擎索引、內容過期、部署體積增加 |
| P0-5 | **RSS 連結硬編碼** | `src/pages/rss.xml.js` 第 15 行寫死 `https://popjoker.github.io/pop-blog/blog/...` | 換網域/子路徑即失效，且忽略 `context.site` |
| P0-6 | **專案連結不一致** | `src/data/projectsData.json`：Meney 的 `href` 為 `/blog/meney`（無結尾斜線），其餘為 `/blog/mc_server/`；`description` 仍為「待更新」 | 與 `trailingSlash: 'always'` 衝突（多一次轉址）、首頁出現未完成文案 |

### P1：效能與資產（體積 11.58 MB，84% 是圖片）

| # | 問題 | 證據 |
| --- | --- | --- |
| P1-1 | **未使用 Astro 圖片管線**：全部用 `<img src="/pop-blog/static/images/...">`，無 `srcset`、無 WebP/AVIF、無尺寸 | `about.astro`、`blog/[...slug].astro`、`projects.astro` |
| P1-2 | **超大圖片**：2.47 MB、1.68 MB、1.30 MB、1.12 MB 各一張；頭像 388 KB | `public/static/images/` 實測 |
| P1-3 | **未使用資產仍隨站部署**：`logo.svg`(71 KB)、`logo-save.svg`(38 KB)、`logoold.svg`、`references-data.bib`、`canada/*`、`ocean.jpeg`、`time-machine.jpg`、`google.png`、`github-traffic.png` 等 | `rg` 全專案引用掃描無命中 |
| P1-4 | **圖片缺 `width`/`height`** → CLS（版面位移） | 文章封面、專案卡片 |
| P1-5 | **CSS 重複與死碼**：`styles/css/tailwind.css` 內含 shadcn 風格的 `sidebar/chart/ring` 變數（未使用）、`@theme` 與 `global.css` 重複定義 `primary` 色票、`--font-space-grotesk` 未定義、`transition: all .3s` 套用到所有 `a/button` | `src/styles/css/tailwind.css` 第 5–71、231–341 行 |
| P1-6 | **WebGL 持續以 rAF 全速繪製**，未在分頁隱藏時暫停，也未檢查 `prefers-reduced-motion` | `InteractiveGrid.tsx` 第 256–269 行 |
| P1-7 | **搜尋索引內嵌到每一頁**：`Header.astro` 以 `define:vars` 把全部文章標題/摘要寫進每頁 HTML | `Header.astro` 第 6–11、187 行 |

### P1：可維護性與重複邏輯

| # | 問題 | 證據 |
| --- | --- | --- |
| P1-8 | **`getCollection` + 排序 + `perPage` 在 6 個檔案各自重寫** | `index.astro`、`blog/index.astro`、`blog/page/[page].astro`、`tags/*`、`[...slug].astro` |
| P1-9 | **兩套搜尋 + 一套死設定**：Header 自建 substring 搜尋；`search.json.ts` 產生索引但無 UI 使用；`siteMetadata.search.kbarConfig` 指向 kbar，但專案未安裝 kbar | `siteMetadata.js` 第 51–57 行 |
| P1-10 | **未接線的設定**：`analytics.umamiAnalytics`、`newsletter.buttondown` 有設定但沒有任何載入程式 | `siteMetadata.js` 第 27–35 行 |
| P1-11 | **子路徑 `/pop-blog` 硬編碼在多處**：`siteUrl`、`ogImage`、`siteLogo`、`avatar`、`socialBanner`、`robots.txt.ts` | 換 base 需人工改 6+ 處 |
| P1-12 | **Content schema 過寬**：`.passthrough()` + 大量未使用欄位（`layout`、`bibliography`、`categories`、`keywords`、`author`、`preview`、`images`、`updatedDate`）；`slug` 欄位實際被忽略（路由用 `post.id`） | `src/content.config.ts` |
| P1-13 | **作者資料重複與殘留**：`authors/default.mdx` 與 `authors/MaverickTu.mdx` 內容完全相同；`sparrowhawk.mdx` 是 Astro 範例作者（Wizard of Earthsea）；`avatar: /static/images/avatar.png` 缺 `/pop-blog` 前綴（若渲染會 404） | `src/data/authors/` |
| P1-14 | **無品質閘門**：沒有 ESLint / Prettier / `astro check` / 測試；`package.json` 僅 `dev/build/preview/astro`；CI 只跑 `npm ci && npm run build` | `package.json`、`pages.yml` |
| P1-15 | **文件失修**：`README.md` 仍是 Astro 範本；`TODO.md` 為亂碼；無 `.env.example` 說明 `PUBLIC_UMAMI_ID`、`PUBLIC_GISCUS_*` | 根目錄 |
| P1-16 | **未追蹤檔案風險**：`.opencode/`（含 `opencode-rag.log`）未被 `.gitignore` 忽略；`qwen3-8b-16k.Modelfile` 為雜項檔 | `git status` |
| P1-17 | **Node 版本不一致**：`engines.node >= 22.23.4`，但 CI 使用 `node-version: 22`（實際安裝最新 22.x）；本機為 Node 26.14.0 | `package.json`、`pages.yml` |

### P2：SEO、無障礙與 UX

| # | 問題 | 說明 |
| --- | --- | --- |
| P2-1 | 所有文章頁 `og:type` 都是 `website` | `BaseLayout.astro` 寫死，應為 `article` 並補 `article:published_time` / `article:tag` |
| P2-2 | 缺 JSON-LD 結構化資料 | 建議 `Person`（About）與 `BlogPosting`（文章） |
| P2-3 | `robots.txt` 允許 `/admin/` 被索引 | 應 `Disallow: /pop-blog/admin/` |
| P2-4 | 缺 skip-to-content 連結；行動選單按鈕 `aria-label` 不會在開啟後改為「關閉選單」 | `BaseLayout.astro`、`Header.astro` |
| P2-5 | **PWA 安裝提示可能永遠不出現** | 沒有 Service Worker，Chrome 不會觸發 `beforeinstallprompt`；`InstallPrompt.astro` 的「安裝」按鈕因此多半隱藏 |
| P2-6 | 首頁中英混排（`Featured Posts` / `Read Blog` vs 中文內容） | 語系一致性 |
| P2-7 | `enter-stagger` 只定義到第 6 個子元素 | 第 7 個之後無延遲，視覺節奏不完整 |
| P2-8 | Decap CMS 從 unpkg 載入 `decap-cms@3.1.2` 無 SRI，OAuth 依賴第三方 `decap-cms-oauth.vercel.app` | 供應鏈與可用性風險 |
| P2-9 | `og:image` 為正式站絕對網址 | 本機預覽分享預覽圖錯誤；建議依 `Astro.site` 組出 |
| P2-10 | 兩個 feed 路由（`/feed.xml` 與 `/rss.xml`）內容相同 | 可保留一個並轉址 |

---

## 四、量化重點

```
建置：38 頁 / 3.0 秒 / 0 錯誤
輸出：11.58 MB
  └─ static/images：9.70 MB（84%）
       ├─ 2.47 MB  chatgpt-image-*.png
       ├─ 1.68 MB  dijkstra-visualizer-projectpic.png
       ├─ 1.30 MB  dijkstra-visualizer-fc.png
       ├─ 1.12 MB  minecraft_docker.png
       └─ 0.39 MB  avatar.png
未使用資產：約 2.2 MB（canada/*、ocean、time-machine、logo.svg 等）
殘留舊 feed：30 檔
重複/錯誤頁面：15 組（每個標籤一組 /tags/x/ 與 /tags/x/page/1/）
```

**結論：只要處理「圖片體積 + 未使用資產 + 殘留 feed」，`dist` 可由 11.58 MB 降到約 2 MB 以內。**

---

## 五、改進方向（策略）

### 原則

1. **先修正確性，再談優化**：壞連結與重複頁面會直接傷害 SEO 與信任感。
2. **先減量，再加速**：刪掉不用的東西比任何優化都有效。
3. **把重複邏輯收斂成單一來源**：`getCollection`、排序、`perPage`、base 路徑都應只有一份。
4. **用工具防止退化**：CI 加上 type check 與格式檢查，避免問題回來。

### 三階段路線

| 階段 | 時間 | 目標 | 內容 |
| --- | --- | --- | --- |
| 第一階段：止血 | 0.5–1 天 | 消除錯誤與浪費 | 清殘留 feed、修分頁、刪未使用資產、補圖片尺寸 |
| 第二階段：瘦身 | 2–3 天 | 體積與載入速度 | 導入 `astro:assets`、轉 WebP、延遲載入、CSS 去重 |
| 第三階段：體質 | 1 週 | 可維護與可觀測 | 抽 `lib/content`、統一 SEO head、CI 品質閘門、補文件 |

### 架構建議（重構後長相）

```
src/
├─ lib/
│  ├─ posts.ts        # getSortedPosts / paginate / getTags / getPostsByTag
│  ├─ seo.ts          # buildSeo({ title, description, type, image, publishedTime })
│  └─ paths.ts        # withBase()、absoluteUrl()
├─ components/
│  ├─ Seo.astro       # 統一 head meta + JSON-LD
│  ├─ PostCard.astro  # 首頁/列表/標籤共用
│  └─ Pagination.astro
└─ content.config.ts  # 移除 passthrough，只留實際使用欄位
```

---

## 六、重點（Top 5 必做）

1. **刪除 30 個 `public/tags/**/feed.xml`**，並修正標籤分頁（首頁顯示第 1 頁、`page/1` 不再產生）。
2. **導入 `astro:assets`**：文章與專案圖片改用 `<Image>` + `import`，輸出 WebP/AVIF 與 `srcset`，目標 `dist < 3 MB`。
3. **抽出 `lib/posts.ts`**：統一排序、分頁、標籤查詢，六處重複邏輯收斂為一處。
4. **統一 SEO head**：`og:type=article`、`article:*`、JSON-LD、`robots` 排除 `/admin/`。
5. **CI 加上 `astro check` + Prettier**，並把 `engines.node` 與 CI Node 版本對齊。

---

## 七、TODO List

### P0 — 立即修正（建議 1 天內）

- [ ] **P0-1** 移除 `public/tags/**/feed.xml` 全部 30 個殘留檔（`Get-ChildItem public/tags -Recurse -Filter feed.xml | Remove-Item`）
- [ ] **P0-2** 修正 `src/pages/tags/[tag]/page/[page].astro`：`getStaticPaths` 從第 2 頁開始產生，避免與 `/tags/[tag]/` 重複
- [ ] **P0-3** 讓 `src/pages/tags/[tag].astro` 只顯示第 1 頁並加上分頁導覽（或改為導向 `page/1` 的轉址）
- [ ] **P0-4** 修正 `src/pages/blog/page/[page].astro` 第 20 行：`current < pageCount` 才顯示 Next
- [ ] **P0-5** `src/pages/rss.xml.js` 改用 `context.site` + `import.meta.env.BASE_URL` 組連結，移除硬編碼網域
- [ ] **P0-6** 修正 `src/data/projectsData.json`：Meney `href` 改 `/blog/meney/`；補完「待更新」描述
- [ ] **P0-7** 確認 `astro.config.mjs` 的 `site`/`base` 慣例（`site` 建議只放 origin，`base` 另設），同步調整 `robots.txt.ts`

### P1 — 效能與資產（建議 1 週內）

- [ ] **P1-1** 刪除未使用資產：`src/data/logo.svg`、`logo-save.svg`、`logoold.svg`、`references-data.bib`；`public/static/images/` 內 `canada/*`、`ocean.jpeg`、`time-machine.jpg`、`google.png`、`github-traffic.png` 等
- [ ] **P1-2** 將 `chatgpt-image-*.png`、`dijkstra-*.png`、`minecraft_docker.png`、`avatar.png` 壓縮為 WebP（目標單張 < 200 KB），並改為語意化英文檔名
- [ ] **P1-3** 文章封面與專案圖片改用 `astro:assets` 的 `<Image>`（自動 `srcset`/格式/尺寸）
- [ ] **P1-4** 所有 `<img>` 補 `width` / `height`（或 `aspect-ratio`）以消除 CLS
- [ ] **P1-5** 清理 `src/styles/css/tailwind.css`：移除 shadcn 死變數、重複 `@theme`、未定義的 `--font-space-grotesk`、`transition: all`
- [ ] **P1-6** `InteractiveGrid.tsx`：`visibilitychange` 時暫停 rAF；`prefers-reduced-motion` 時不啟動
- [ ] **P1-7** 搜尋改為 `fetch('/pop-blog/search.json')` 動態載入，移除每頁內嵌的 `searchEntries`

### P1 — 可維護性（建議 2 週內）

- [ ] **P1-8** 新增 `src/lib/posts.ts`：`getSortedPosts`、`paginate`、`getAllTags`、`getPostsByTag`，取代 6 處重複
- [ ] **P1-9** 移除死設定：`siteMetadata.search.kbarConfig`（或真的安裝 kbar）；二選一保留搜尋方案
- [ ] **P1-10** 接上或移除 `analytics.umamiAnalytics`、`newsletter.buttondown`
- [ ] **P1-11** 新增 `src/lib/paths.ts` 的 `withBase()`，取代硬編碼 `/pop-blog`
- [ ] **P1-12** 收斂 `content.config.ts`：移除 `.passthrough()` 與未使用欄位；決定 `slug` 是否作為路由來源
- [ ] **P1-13** 刪除 `authors/sparrowhawk.mdx` 與重複的 `MaverickTu.mdx`（或改為別名）；修正 avatar 路徑
- [ ] **P1-14** 加入 `astro check`、Prettier、ESLint，並寫入 CI
- [ ] **P1-15** 改寫 `README.md`（專案說明、指令、環境變數）與 `TODO.md`（UTF-8）；新增 `.env.example`
- [ ] **P1-16** `.gitignore` 加入 `.opencode/`、`*.log`、`*.Modelfile`；移除 `qwen3-8b-16k.Modelfile`
- [ ] **P1-17** 對齊 Node 版本：`engines.node` 與 CI `node-version` 一致（建議 `22` LTS）

### P2 — SEO / 無障礙 / UX（建議 1 個月內）

- [ ] **P2-1** `BaseLayout` 支援 `type="article"`，文章頁補 `article:published_time`、`article:tag`、`article:author`
- [ ] **P2-2** 新增 JSON-LD：`BlogPosting`（文章）、`Person`（About）、`WebSite`（首頁）
- [ ] **P2-3** `robots.txt` 增加 `Disallow: /pop-blog/admin/`
- [ ] **P2-4** 加入 skip link；行動選單 `aria-label` 隨開關切換
- [ ] **P2-5** 決定 PWA 策略：要嘛補 Service Worker（讓安裝提示可用），要嘛移除 `InstallPrompt`
- [ ] **P2-6** 統一介面語系（按鈕文字中文化或全站英文）
- [ ] **P2-7** `enter-stagger` 改用 CSS 變數或 `nth-child(n+7)` 統一延遲
- [ ] **P2-8** Decap CMS 腳本加 SRI，或改自架；評估 OAuth proxy 可用性
- [ ] **P2-9** `og:image` 改由 `Astro.site` 組出，補 `og:image:width/height`
- [ ] **P2-10** 整併 `/feed.xml` 與 `/rss.xml`（保留一個、另一個 301）

### 建議追蹤指標

- [ ] `dist` 總大小 < 3 MB
- [ ] Lighthouse Performance / SEO / Accessibility 皆 ≥ 95
- [ ] 0 個壞連結（可用 `lychee` 或 `linkinator` 掃 `dist`）
- [ ] 0 個重複 canonical
- [ ] CI 綠燈且包含 type check

---

## 八、附錄：本次使用指令

```powershell
npm run build                                  # 38 頁 / 3.0 秒
Get-ChildItem dist -Recurse -File | Measure-Object Length -Sum
rg -l --fixed-strings <檔名> src public         # 資產引用檢查
Get-Content dist/sitemap-0.xml                 # 檢視重複 URL
git status --short                             # 未追蹤檔案
```

> 建議下一步：先執行 P0 清單（預估半天），完成後重新建置並以 `dist` 大小與 sitemap 驗證；再接續 P1 資產瘦身。
