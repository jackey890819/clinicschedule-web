import axiosInstance from "./axiosInstance";
import type {
  DoctorDto,
  CreateDoctorRequest,
  PagedDoctorResponse,
  UpdateDoctorRequest,
} from "../types/doctor";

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
    data: UpdateDoctorRequest,
  ): Promise<void> => {
    await axiosInstance.put(`/Doctors/${id}`, data);
  },

  /**
   * 軟刪除醫師
   * @param id 
   * @returns 
   */
  deleteDoctor: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/Doctors/${id}`);
  },
};
