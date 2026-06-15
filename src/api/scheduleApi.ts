import axiosInstance from "./axiosInstance";
import type {
  ScheduleDto,
  GenerateScheduleRequest,
  UpdateScheduleRequest,
  CreateScheduleRequest,
} from "../types/schedule";

export const scheduleApi = {
  /**
   * 根據日期區間撈出漂亮班表 (強型態回傳 ScheduleDto 陣列)
   */
  getSchedules: async (
    startDate: string,
    endDate: string,
  ): Promise<ScheduleDto[]> => {
    const response = await axiosInstance.get<ScheduleDto[]>("/Schedules", {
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
    const response = await axiosInstance.post("/Schedules/generate", data);
    return response.data;
  },

  /**
   * 秘書手動微調班表 (更換醫生或發布草稿)
   */
  updateSchedule: async (
    id: string,
    data: UpdateScheduleRequest,
  ): Promise<unknown> => {
    const response = await axiosInstance.put(`/Schedules/${id}`, data);
    return response.data;
  },

  /**
   * 刪除某筆班表紀錄（觸發後進行軟刪除）
   * @param id 
   * @returns 
   */
  deleteSchedule: async (id: string): Promise<unknown> => {
    const response = await axiosInstance.delete(`/Schedules/${id}`);
    return response.data;
  },

  /** 手動單筆補班 */
  createSchedule: async (data: CreateScheduleRequest): Promise<unknown> => {
    const response = await axiosInstance.post('/Schedules', data);
    return response.data;
  },
};
