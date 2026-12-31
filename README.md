# Blender × AI Agent（MCP）3D 建模入門課

專為零基礎新手設計的繁體中文互動式教學網站：從安裝 **Blender** 與 **Antigravity**、連接 **Blender MCP**，到透過自然語言對話完成「低多邊形療癒小房間／咖啡廳角落」並匯出 `.glb` 3D 模型。

- **6 支核心章節實機 3D 動畫影片**（第 0、2、4、6、7、8 章）：`1600×900` Blender 5.2.1 實機 3D 運鏡與動態演示、`PingFang TC` 磨砂玻璃介面字卡、1.2× 台灣中文旁白、繁中字幕與柔和電鋼琴＋Pad 背景音樂（第 1、3、5、9 章改為精簡圖文與互動練習）
- **完整互動練習**：`three.js` 仿 Blender 3D 視角模擬器（第 2 章）、五要素 Prompt 積木練習場（第 5 章）、前後對比滑桿與除錯決策（第 0／7 章）、按需載入 `room.glb` 網頁 3D 預覽器（第 8 章）
- **實戰流程**：第 6 章統一採用「步驟 1–4」分段定稿指令（搭配 Poly Haven CC0 素材與本機 Eevee 渲染）；第 9 章提供付費選修 `generate_3d` 觀念補充
- **全站體驗**：右側常駐課程地圖側邊欄與抽屜、`macOS / Windows` 快捷鍵切換、`localStorage` 學習進度追蹤

## 本機開發與建置

```bash
npm install
npm run dev      # 啟動開發伺服器
npm run build    # 打包靜態檔到 dist/
npm run preview  # 預覽 dist/ 打包結果
```

## 部署至 GitHub Pages / Vercel

本專案已設定 `vite.config.js` 的 `base: './'` 並提供兩種靜態部署方式：

- **Vercel**：連線本倉庫 `main` 分支即可自動建置部署。
- **GitHub Pages**：`gh-pages` 分支同步存放打包完成的 `dist/` 靜態檔案（另附 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)）。
