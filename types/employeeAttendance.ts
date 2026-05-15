export interface EmployeeAttendanceBranch {
  _id: string;
  namaCabang: string;
  kodeCabang: string;
}

export interface EmployeeAttendanceEmployee {
  _id: string;
  nama: string;
  email: string;
  status: string;
  cabangId: string;
}

export interface EmployeeAttendanceEntity {
  _id: string;
  cabangId: EmployeeAttendanceBranch;
  employeeId: EmployeeAttendanceEmployee;
  tanggal: string;
  hari: string;
  status: string;
  checkInAt?: string;
  checkOutAt?: string;
  jamKerjaMulai?: string;
  jamKerjaSelesai?: string;
  durasiMenit?: number;
  catatan?: string;
  dibuatOleh: string;
  updatedBy: string;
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

export interface EmployeeAttendanceCreateResponse {
  success: boolean;
  data: EmployeeAttendanceEntity;
}
