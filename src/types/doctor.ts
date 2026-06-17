export interface DoctorDto {
  id: string;
  name: string;
  title: string;
  specialty: string | null;
  maxNightShifts: number;
  isActive: boolean;
}

export interface CreateDoctorRequest {
  name: string;
  title: string;
  specialty: string | null;
  maxNightShifts: number;
}

export interface UpdateDoctorRequest extends CreateDoctorRequest {
  isActive: boolean;
}

export interface PagedDoctorResponse {
  items: DoctorDto[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DoctorQueryParams {
  name?: string;
  title?: string;
  specialty?: string;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
}
