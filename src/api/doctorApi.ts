import axiosInstance from "./axiosInstance";
import type {
  DoctorDto,
  CreateDoctorRequest,
  DoctorQueryParams,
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
  getDoctors: async (
    params: DoctorQueryParams = {},
  ): Promise<PagedDoctorResponse> => {
    const response = await axiosInstance.get<PagedDoctorResponse>("/Doctors", {
      params: {
        Name: params.name?.trim() || undefined,
        Title: params.title?.trim() || undefined,
        Specialty: params.specialty?.trim() || undefined,
        IsActive: params.isActive,
        Page: params.page ?? 1,
        PageSize: params.pageSize ?? 10,
        SortBy: params.sortBy || undefined,
        SortDirection: params.sortDirection || undefined,
      },
    });

    return response.data;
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
