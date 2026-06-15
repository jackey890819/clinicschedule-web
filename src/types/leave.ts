export interface DoctorLeaveDto {
  id: string;
  doctorId: string;
  doctorName: string;
  leaveDate: string; // YYYY-MM-DD
  period: "Morning" | "Afternoon" | "Evening";
  reason: string | null;
}

export interface CreateLeaveRequest {
  doctorId: string;
  leaveDate: string;
  period: "Morning" | "Afternoon" | "Evening";
  reason: string | null;
}

export interface PagedDoctorLeaveResponse {
  items: DoctorLeaveDto[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
