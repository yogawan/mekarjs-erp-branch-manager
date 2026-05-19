export interface EmployeeBranch {
  _id: string;
  namaCabang: string;
  kodeCabang: string;
  alamat?: string;
}

export type EmployeeStatus = "aktif" | "nonaktif";

export interface Employee {
  _id: string;
  cabangId: EmployeeBranch;
  nama: string;
  email: string;
  telepon: string;
  alamat: string;
  gaji: number;
  tanggalMasuk: string;
  status: EmployeeStatus;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface EmployeesResponse {
  success: boolean;
  data: Employee[];
}

export interface EmployeeDetailResponse {
  success: boolean;
  data: Employee;
}

export interface EmployeeMutationResponse {
  success: boolean;
  data: Employee;
}

export interface EmployeeDeleteResponse {
  success: boolean;
  message: string;
}

export interface EmployeeMutationInput {
  cabangId: string;
  nama: string;
  email: string;
  telepon?: string;
  alamat?: string;
  gaji?: number;
  tanggalMasuk?: string;
  status?: EmployeeStatus;
}

export type EmployeeCreateInput = EmployeeMutationInput;

export type EmployeeUpdateInput = EmployeeMutationInput;
