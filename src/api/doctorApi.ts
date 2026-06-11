import axiosInstance from "./axiosInstance";
import type { DoctorDto, CreateDoctorRequest } from "../types/doctor";
import type { DoctorLeaveDto, CreateLeaveRequest } from "../types/leave";

export const doctorApi = {
  // 取得所有醫生
  getDoctors: async (): Promise<DoctorDto[]> => {
    const response = await axiosInstance.get<DoctorDto[]>("/doctors");
    return response.data;
  },
  // 新增醫生
  createDoctor: async (data: CreateDoctorRequest): Promise<DoctorDto> => {
    const response = await axiosInstance.post<DoctorDto>("/doctors", data);
    return response.data;
  },
  // 查詢請假紀錄 (預設查排班那週)
  getLeaves: async (
    startDate: string,
    endDate: string,
  ): Promise<DoctorLeaveDto[]> => {
    const response = await axiosInstance.get<DoctorLeaveDto[]>(
      "/doctorleaves",
      {
        params: { startDate, endDate },
      },
    );
    return response.data;
  },
  // 登錄請假
  createLeave: async (data: CreateLeaveRequest): Promise<unknown> => {
    const response = await axiosInstance.post("/doctorleaves", data);
    return response.data;
  },
};
