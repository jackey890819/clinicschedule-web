import type { LoaderFunction } from "react-router";
import { scheduleApi } from "../api/scheduleApi";
import type { ScheduleDto } from "../types/schedule";

export interface ScheduleLoaderData {
  schedules: ScheduleDto[];
  startDate: string;
  endDate: string;
}

/**
 * 進入排班畫布前提早加載後端班表資料
 */
export const scheduleLoader: LoaderFunction = async ({
  request,
}): Promise<ScheduleLoaderData> => {
  const url = new URL(request.url);

  // 💡 如果網址沒有帶日期參數，預設讀取我們在後端測試的黃金週 2026-06-15
  const startDate = url.searchParams.get("startDate") || "2026-06-15";
  const endDate = url.searchParams.get("endDate") || "2026-06-21";

  try {
    const schedules = await scheduleApi.getSchedules(startDate, endDate);
    return { schedules, startDate, endDate };
  } catch (error) {
    console.error(error);
    
    // 即使後端噴錯（Axios 攔截器已處理警告），這裡依然回傳空陣列防止前端頁面大崩潰
    return { schedules: [], startDate, endDate };
  }
};
