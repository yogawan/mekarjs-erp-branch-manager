export interface EmployeeAttendanceBranch {
  _id: string;
  namaCabang: string;
  kodeCabang: string;
}

export type EmployeeAttendanceDay =
  | "SENIN"
  | "SELASA"
  | "RABU"
  | "KAMIS"
  | "JUMAT"
  | "SABTU"
  | "MINGGU";

export type EmployeeAttendanceStatus =
  | "HADIR"
  | "TELAT"
  | "IZIN"
  | "SAKIT"
  | "ALPHA"
  | "LIBUR";

export type EmployeeAttendanceCreateStatus = Exclude<
  EmployeeAttendanceStatus,
  "LIBUR"
>;

export interface EmployeeAttendanceEmployee {
  _id: string;
  nama: string;
  email: string;
  status: "aktif" | "nonaktif";
  cabangId: string;
}

export interface EmployeeAttendanceEntity {
  _id: string;
  cabangId: EmployeeAttendanceBranch;
  employeeId: EmployeeAttendanceEmployee;
  tanggal: string;
  hari: EmployeeAttendanceDay;
  status: EmployeeAttendanceStatus;
  checkInAt?: string;
  checkOutAt?: string;
  jamKerjaMulai?: string;
  jamKerjaSelesai?: string;
  durasiMenit?: number;
  catatan?: string;
  dibuatOleh: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeAttendancePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EmployeeAttendanceListResponse {
  success: boolean;
  data: EmployeeAttendanceEntity[];
  pagination: EmployeeAttendancePagination;
}

export interface EmployeeAttendanceMutationResponse {
  success: boolean;
  data: EmployeeAttendanceEntity;
}

export interface EmployeeAttendanceDetailResponse {
  success: boolean;
  data: EmployeeAttendanceEntity;
}

export interface EmployeeAttendanceDeleteResponse {
  success: boolean;
  message: string;
}

export interface GetEmployeeAttendancesFilters {
  cabangId?: string;
  employeeId?: string;
  tanggalMulai?: string;
  tanggalSelesai?: string;
  status?: EmployeeAttendanceStatus;
  page?: number;
  limit?: number;
}

export interface CreateEmployeeAttendanceInput {
  cabangId: string;
  employeeId: string;
  tanggal: string;
  status: EmployeeAttendanceCreateStatus;
  checkInAt?: string;
  checkOutAt?: string;
  jamKerjaMulai?: string;
  jamKerjaSelesai?: string;
  durasiMenit?: number;
  catatan?: string;
}

export type EmployeeAttendanceCreateResponse =
  EmployeeAttendanceMutationResponse;
