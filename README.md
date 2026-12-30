# Blender × AI Agent（MCP）3D 建模入門課

專為零基礎新手設計的繁體中文互動式教學網站：從安裝 **Blender** 與 **Antigravity**、連接 **Blender MCP**，到透過自然語言對話完成「低多邊形療癒小房間／咖啡廳角落」並匯出 `.glb` 3D 模型。

- 主線全程免費（`execute_blender_code` + Poly Haven CC0 免費素材 + 本機 Eevee 渲染）
- 內建仿 Blender 操作邏輯的 `three.js` 3D 視角模擬器（8 項互動任務）
- 全站支援 `macOS / Windows` 快捷鍵切換與 `localStorage` 學習進度追蹤

## 本機開發與建置

```bash
npm install
npm run dev      # 啟動開發伺服器
npm run build    # 打包靜態檔到 dist/
npm run preview  # 預覽 dist/ 打包結果
```

## 部署至 GitHub Pages

本專案已內建 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 並設定 `vite.config.js` 的 `base: './'`：

1. 將此專案推送到 GitHub 儲存庫的 `main` 分支。
2. 前往 Repo 的 **Settings → Pages**，將 **Source** 設為 **GitHub Actions**。
3. 每次推送到 `main` 分支即會自動建置並發佈到外網網址 `https://<你的帳號>.github.io/<儲存庫名稱>/`。
