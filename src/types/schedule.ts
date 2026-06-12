/**
 * 門診排班資料傳輸物件 (精準對齊後端 ScheduleDto)
 */
export interface ScheduleDto {
  id: string; // UUIDv7
  scheduleDate: string; // 格式: YYYY-MM-DD
  isDraft: boolean;

  // 醫生資訊扁平化
  doctorId: string;
  doctorName: string;
  doctorTitle: string;

  // 時段與診間資訊扁平化
  slotId: string;
  period: "Morning" | "Afternoon" | "Evening"; // 使用聯合型態鎖死列舉
  roomType: string; // "Clinic_01", "Laser_Room", "OR_01"
}

/**
 * 一鍵自動排班請求物件 (對齊 GenerateScheduleRequest)
 */
export interface GenerateScheduleRequest {
  startOfWeek: string; // 週一日期格式: YYYY-MM-DD
}

/**
 * 手動微調班表請求物件 (對齊 UpdateScheduleRequest)
 */
export interface UpdateScheduleRequest {
  doctorId: string;
  isDraft: boolean;
}


/**
 * 新增班表請求物件
 */
export interface CreateScheduleRequest {
  scheduleDate: string; // YYYY-MM-DD
  slotId: string;
  doctorId: string;
}