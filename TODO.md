# 📌 TODO 清單

## 📌 版面設計改進項目

### ⭐⭐⭐ 高優先級
1. **移除首頁 `animate-pulse` 動畫**
   - 移除首頁 `animate-pulse` 動畫以提升首屏載入速度
   - 針對移動端簡化動畫效果

2. **圖片優化**
   - 為 `avatar.png` 添加 `loading="lazy"` 並使用 `srcset` 提供多尺寸版本
   - 檢查圖片壓縮率（建議使用 [TinyPNG](https://tinypng.com/)）

### ⭐⭐ 中優先級
3. **SEO 補強**
   - 在 `siteMetadata.js` 添加 `ogImage` 與 `twitterCard` 字段
   - 增加 `alt` 文字於 `avatar.png` 圖片與按鈕元件

4. **代碼潔淨度**
   - 提取 `about.astro` 的 `nav` 區塊為獨立元件（如 `SocialLinks.astro`）
   - 檢查 `siteMetadata` 的連結是否完整（如 `facebook`、`instagram` 等）

## 📈 運行效果改進項目

### ⭐⭐⭐ 高優先級
5. **首屏載入優化**
   - 使用 `Suspense` 或 `loading` 模板避免資料載入時的空白畫面
   - 檢查 `blog` 頁面的 `page/[page].astro` 分頁邏輯是否影響首屏速度

6. **啟用 CDN 與 HTTP/2**
   - 配置 Vercel/Netlify 的 CDN 支援加速靜態資源分發
   - 確認 `import.meta.env.BASE_URL` 是否正確解析 `avatar.png` 路徑

### ⭐⭐ 中優先級
7. **SEO 與結構化資料**
   - 添加 `schema.org` 結構化資料（如 `Person` 類型）
   - 在 `blog/[...slug].astro` 中加入 `og:description` 與 `twitter:card` 增強文章 SEO

## 🛠️ 建議行動清單
| 類別 | 建議動作 | 優先級 |
|------|----------|--------|
| **版面設計** | 移除首頁 `animate-pulse` 動畫 | ⭐⭐⭐ |
| **性能優化** | 添加 `loading="lazy"` 給圖片 | ⭐⭐⭐ |
| **SEO 補強** | 在 `siteMetadata.js` 添加 `ogImage` 與 `twitterCard` | ⭐⭐ |
| **代碼潔淨度** | 提取 `SocialLinks.astro` 為獨立元件 | ⭐⭐ |
| **技術架構** | 啟用 Vercel/Netlify 的 CDN 支援 | ⭐⭐ |

## 📌 下一步行動
1. **運行 Lighthouse**
   - 使用 `npx astro build` 生成靜態網站
   - 透過 [Google Lighthouse](https://developers.google.com/lighthouse) 分析性能、可訪問性與 SEO 得分

2. **圖片優化**
   - 使用 [WebP Converter](https://webpconverter.com/) 將 `avatar.png` 轉為 WebP 格式
   - 更新 `srcset` 提供多尺寸版本

3. **建立結構化資料**
   - 在 `siteMetadata.js` 添加 `ogImage` 與 `twitterCard`，例如：
     ```js
     ogImage: `${base}static/images/og-image.jpg`,
     twitterCard: 'summary_large_image',
     ```

如需進一步分析 `blog/[...slug].astro` 或 `404.astro` 的表現，可提供相關代碼或請求我協助生成測試頁面。