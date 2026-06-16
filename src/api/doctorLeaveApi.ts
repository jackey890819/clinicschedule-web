import axiosInstance from "./axiosInstance";
import type {
  DoctorLeaveDto,
  CreateLeaveRequest,
  PagedDoctorLeaveResponse,
} from "../types/leave";

export const doctorLeaveApi = {
  /**
   * 查詢請假紀錄 (預設查排班那週)
   */
  getLeaves: async (
    startDate: string,
    endDate: string,
  ): Promise<DoctorLeaveDto[]> => {
    const response = await axiosInstance.get<PagedDoctorLeaveResponse>(
      "/DoctorLeaves",
      {
        params: { StartDate: startDate, EndDate: endDate },
      },
    );

    return response.data.items ?? [];
  },

  /**
   * 登錄請假
   */
  createLeave: async (data: CreateLeaveRequest): Promise<void> => {
    await axiosInstance.post("/DoctorLeaves", data);
  },

  /**
   * 撤銷請假
   */
  cancelLeave: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/DoctorLeaves/${id}`);
  },
};
