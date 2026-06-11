import axiosInstance from "./axiosInstance";
import type {
  ScheduleDto,
  GenerateScheduleRequest,
  UpdateScheduleRequest,
} from "../types/schedule";

export const scheduleApi = {
  /**
   * 根據日期區間撈出漂亮班表 (強型態回傳 ScheduleDto 陣列)
   */
  getSchedules: async (
    startDate: string,
    endDate: string,
  ): Promise<ScheduleDto[]> => {
    const response = await axiosInstance.get<ScheduleDto[]>("/schedules", {
      params: { startDate, endDate },
    });
    return response.data;
  },

  /**
   * 觸發一鍵自動排班演算法
   */
  generateWeeklySchedule: async (
    data: GenerateScheduleRequest,
  ): Promise<unknown> => {
    const response = await axiosInstance.post("/schedules/generate", data);
    return response.data;
  },

  /**
   * 秘書手動微調班表 (更換醫生或發布草稿)
   */
  updateSchedule: async (
    id: string,
    data: UpdateScheduleRequest,
  ): Promise<unknown> => {
    const response = await axiosInstance.put(`/schedules/${id}`, data);
    return response.data;
  },
};
