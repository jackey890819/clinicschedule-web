export interface TimeSlotDto {
  id: string;
  dayOfWeek: number; // 0=Sunday, 1=Monday, ..., 6=Saturday
  period: "Morning" | "Afternoon" | "Evening";
  roomType: string;
  maxDoctors: number;
}

export interface CreateTimeSlotRequest {
  dayOfWeek: number;
  period: "Morning" | "Afternoon" | "Evening";
  roomType: string;
  maxDoctors: number;
}
