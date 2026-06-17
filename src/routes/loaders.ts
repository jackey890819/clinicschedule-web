import type { LoaderFunction } from "react-router";
import { scheduleApi } from "../api/scheduleApi";
import type { ScheduleDto } from "../types/schedule";
import { doctorApi } from "../api/doctorApi";
import { doctorLeaveApi } from "../api/doctorLeaveApi";
import type { DoctorDto } from "../types/doctor";
import { timeSlotApi } from "../api/timeSlotApi";
import type { TimeSlotDto } from "../types/timeSlot";
import type { DoctorLeaveDto } from "../types/leave";

export interface ScheduleLoaderData {
  schedules: ScheduleDto[];
  doctors: DoctorDto[];
  timeSlots: TimeSlotDto[];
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
    const [schedules, doctorsResponse, timeSlots] = await Promise.all([
      scheduleApi.getSchedules(startDate, endDate),
      doctorApi.getDoctors(),
      timeSlotApi.getTimeSlots(),
    ]);
    const doctors = doctorsResponse.items ?? [];
    console.log("scheduleLoader", { schedules, doctors, timeSlots, startDate, endDate });
    return { schedules, doctors, timeSlots, startDate, endDate };
  } catch (error) {
    console.error(error);

    // 即使後端噴錯（Axios 攔截器已處理警告），這裡依然回傳空陣列防止前端頁面大崩潰
    return { schedules: [], doctors: [], timeSlots: [], startDate, endDate };
  }
};

export interface DoctorPageData {
  doctors: DoctorDto[];
}

export const doctorLoader: LoaderFunction =
  async (): Promise<DoctorPageData> => {
    try {
      const doctorsResponse = await doctorApi.getDoctors();
      return { doctors: doctorsResponse.items ?? [] };
    } catch {
      return { doctors: [] };
    }
  };

export interface LeavePageData {
  doctors: DoctorDto[];
  leaves: DoctorLeaveDto[];
}

export const leaveLoader: LoaderFunction =
  async (): Promise<LeavePageData> => {
    try {
      const [doctorsResponse, leaves] = await Promise.all([
        doctorApi.getDoctors(),
        doctorLeaveApi.getLeaves("2026-06-01", "2026-06-30"),
      ]);
      return { doctors: doctorsResponse.items ?? [], leaves };
    } catch {
      return { doctors: [], leaves: [] };
    }
  };

export const timeSlotLoader: LoaderFunction = async (): Promise<
  TimeSlotDto[]
> => {
  try {
    return await timeSlotApi.getTimeSlots();
  } catch {
    return [];
  }
};
