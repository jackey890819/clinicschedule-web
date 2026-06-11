import axiosInstance from "./axiosInstance";
import type { TimeSlotDto, CreateTimeSlotRequest } from "../types/timeSlot";

export const timeSlotApi = {
  // 取得常態診表範本
  getTimeSlots: async (): Promise<TimeSlotDto[]> => {
    const response = await axiosInstance.get<TimeSlotDto[]>("/timeslots");
    return response.data;
  },
  // 新增時段範本
  createTimeSlot: async (data: CreateTimeSlotRequest): Promise<TimeSlotDto> => {
    const response = await axiosInstance.post<TimeSlotDto>("/timeslots", data);
    return response.data;
  },
};
