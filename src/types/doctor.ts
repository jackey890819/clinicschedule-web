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
