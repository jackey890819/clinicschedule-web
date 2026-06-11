import React from "react";
import { RouterProvider } from "react-router";
import { ConfigProvider, theme } from "antd";
import { router } from "./routes";

const App: React.FC = () => {
  return (
    // 1. 注入 Ant Design 全域主題配置 (可在此一鍵切換深色/淺色或品牌色)
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm, // 使用標準明亮主題
        token: {
          colorPrimary: "#1677ff", // 診所系統愛用的專業藍色調
          borderRadius: 6,
        },
      }}
    >
      {/* 2. 注入 React Router v7 Data Mode 路由供應器 */}
      <RouterProvider router={router} />
    </ConfigProvider>
  );
};

export default App;
