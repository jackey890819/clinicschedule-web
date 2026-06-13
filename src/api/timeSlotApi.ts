import axiosInstance from "./axiosInstance";
import type { TimeSlotDto, CreateTimeSlotRequest } from "../types/timeSlot";

export const timeSlotApi = {
  // 取得所有常態診表範本
  getTimeSlots: async (): Promise<TimeSlotDto[]> => {
    const response = await axiosInstance.get<TimeSlotDto[]>("/timeslots");
    return response.data;
  },

  // 新增時段範本
  createTimeSlot: async (data: CreateTimeSlotRequest): Promise<TimeSlotDto> => {
    const response = await axiosInstance.post<TimeSlotDto>("/timeslots", data);
    return response.data;
  },

  // 👇 新增：修改時段範本
  updateTimeSlot: async (
    id: string,
    data: CreateTimeSlotRequest,
  ): Promise<any> => {
    const response = await axiosInstance.put(`/timeslots/${id}`, data);
    return response.data;
  },

  // 👇 新增：刪除時段範本 (觸發後端軟刪除)
  deleteTimeSlot: async (id: string): Promise<any> => {
    const response = await axiosInstance.delete(`/timeslots/${id}`);
    return response.data;
  },
};
