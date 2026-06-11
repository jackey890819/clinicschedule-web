import axios from "axios";
import { notification } from "antd";

// 1. 建立 Axios 實例並配置你的 .NET 10 後端位置
const axiosInstance = axios.create({
  baseURL: "http://localhost:5208/api/v1", // 👈 請核對你後端 Scalar 執行的 Port 號
  timeout: 10000, // 10秒逾時
  headers: {
    "Content-Type": "application/json",
  },
});

// 2. 全域回應攔截器：統一幫所有分頁處理後端的噴錯
axiosInstance.interceptors.response.use(
  (response) => {
    return response; // 請求成功，直接放行
  },
  (error) => {
    // 捕捉後端傳回的錯誤訊息
    const backendMessage =
      error.response?.data?.message || "伺服器通訊失敗，請稍後再試。";
    const status = error.response?.status;

    // 利用 Ant Design 的 Notification 組件跳出高質感警示
    notification.error({
      message: ` API 錯誤 (${status || "連線逾時"})`,
      description: backendMessage,
      placement: "topRight",
      duration: 4.5, // 顯示 4.5 秒後自動關閉
    });

    return Promise.reject(error); // 繼續拋出錯誤，讓呼叫端(如 React Query)也能感知
  },
);

export default axiosInstance;
