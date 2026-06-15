# AGENTS.md

這個專案是 React + TypeScript + Vite 的前端應用，用於門診排班管理與醫師/請假維護。

## 1. 專案重點
- 前端框架：React 19、TypeScript、Vite
- UI 元件：Ant Design
- 路由：React Router v7 (Data Mode)
- API 通訊：Axios，統一走 `src/api/axiosInstance.ts`
- 主要功能：排班看板、醫師名冊、請假登錄、常態診表範本

## 2. 常用指令
- 啟動開發環境：`pnpm dev`
- 建置正式版本：`pnpm build`
- 執行 ESLint：`pnpm lint`
- 預覽建置結果：`pnpm preview`

> 目前請優先用 `pnpm`，不要用 `npm` 來補依賴或執行腳本。

## 3. 目錄結構與責任邊界
- `src/pages/`：頁面元件，依功能分組（doctor / schedule / timeslot）
- `src/api/`：所有 API 封裝與 Axios 實例
- `src/routes/`：路由定義、Loader、RootLayout
- `src/types/`：TypeScript 型別定義
- `src/assets/`：靜態資源

## 4. 開發約定
- 新增功能時，優先遵循「頁面在 `src/pages/`、API 在 `src/api/`、型別在 `src/types/`」的分層方式。
- 目前專案大量使用 React Router Loader 提前載入資料；若要新增頁面資料，請先考慮在 `src/routes/loaders.ts` 補 Loader。
- 未來規劃會把部分資料改為在指定頁面中自行抓取，不再完全依賴 Loader。
- 載入體驗上：簡單內容優先使用骨架模擬（Skeleton）加上轉圈動畫；複雜內容則使用轉圈動畫即可。
- API 失敗時，請保持現有的全域錯誤處理行為：由 `src/api/axiosInstance.ts` 的 interceptors 顯示 Ant Design notification。
- UI 文字目前以繁體中文為主，維持現有語境與命名風格。

## 5. 重要實作細節
- 後端基底 URL 在 `src/api/axiosInstance.ts`，目前設定為：
  `http://localhost:5208/api/v1`
- 排班頁面資料來源是 `scheduleLoader`，會依 `startDate` / `endDate` 讀取班表、醫師、診間資料。
- 醫師管理頁面使用 `doctorLoader` 讀取醫師與請假資料。
- 新增或修改表單時，請優先使用 Ant Design 的 `Form`、`Modal`、`Table` 等元件，與現有風格一致。

## 6. 需特別注意的坑
- 建置目前已知有 TypeScript 錯誤；在修改程式前，請先確認是否有未使用的 import 或未定義的函式名稱。
- 若改動 `ScheduleCanvasPage.tsx`，要特別確認 `openEditModal` 等處理函式是否真的存在，避免編譯失敗。
- 若新增頁面，請確認 `src/routes/index.tsx` 有正確掛入路徑，並補上對應 Loader。

## 7. 文件參考
- 主要專案說明：`README.md`
- 路由與資料載入：`src/routes/index.tsx`、`src/routes/loaders.ts`
- API 入口：`src/api/axiosInstance.ts`

## 8. 協作原則
- 保持變更小而聚焦，避免一次改動過多不相關的檔案。
- 修改 UI 時，優先沿用目前的 Ant Design 與中文介面風格。
- 若要補新功能，先確認資料流（API → Loader → Page）是否完整，再進行實作。
