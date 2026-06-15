import axiosInstance from "./axiosInstance";
import type {
  DoctorDto,
  CreateDoctorRequest,
  PagedDoctorResponse,
} from "../types/doctor";
import type {
  DoctorLeaveDto,
  CreateLeaveRequest,
  PagedDoctorLeaveResponse,
} from "../types/leave";

/**
 * 醫師 Apis
 */
export const doctorApi = {
  /**
   * 取得所有醫師
   * @returns
   */
  getDoctors: async (): Promise<DoctorDto[]> => {
    const response = await axiosInstance.get<PagedDoctorResponse>('/Doctors');
    return response.data.items ?? [];
  },

  /**
   * 新增醫生
   * @param data 
   * @returns 
   */
  createDoctor: async (data: CreateDoctorRequest): Promise<DoctorDto> => {
    const response = await axiosInstance.post<DoctorDto>("/Doctors", data);
    return response.data;
  },

  /**
   * 修改醫師資料
   * @param id 
   * @param data 
   * @returns 
   */
  updateDoctor: async (
    id: string,
    data: CreateDoctorRequest & { isActive: boolean },
  ): Promise<unknown> => {
    const response = await axiosInstance.put(`/Doctors/${id}`, data);
    return response.data;
  },

  /**
   * 軟刪除醫師
   * @param id 
   * @returns 
   */
  deleteDoctor: async (id: string): Promise<unknown> => {
    const response = await axiosInstance.delete(`/Doctors/${id}`);
    return response.data;
  },

  /**
   * 查詢請假紀錄 (預設查排班那週)
   * @param startDate 
   * @param endDate 
   * @returns 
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
   * @param data 
   * @returns 
   */
  createLeave: async (data: CreateLeaveRequest): Promise<unknown> => {
    const response = await axiosInstance.post("/DoctorLeaves", data);
    return response.data;
  },

  /**
   * 撤銷請假
   * @param id 
   * @returns 
   */
  cancelLeave: async (id: string): Promise<unknown> => {
    const response = await axiosInstance.delete(`/DoctorLeaves/${id}`);
    return response.data;
  }
};
