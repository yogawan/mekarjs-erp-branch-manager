// @/types/rag.ts
// Types untuk Pola B (RAG Data per Entity) — lihat docs/integration/rag-frontend-integration.md §4

export type RagEntity =
  | "branch"
  | "employee"
  | "product"
  | "inventory"
  | "sales"
  | "transaction"
  | "supplier"
  | "summary";

export interface RagCommonParams {
  search?: string;
  limit?: number;
  page?: number;
  sort?: string;
}

export interface RagBranchParams extends RagCommonParams {
  isActive?: boolean;
}

export interface RagEmployeeParams extends RagCommonParams {
  status?: string;
  cabangId?: string;
  gajiMin?: number;
  gajiMax?: number;
  tanggalMasuk?: string;
}

export interface RagProductParams extends RagCommonParams {
  aktif?: boolean;
  cabangId?: string;
  hargaMin?: number;
  hargaMax?: number;
}

export interface RagInventoryParams extends RagCommonParams {
  stokRendah?: boolean;
  gudangId?: string;
}

export interface RagSalesParams extends RagCommonParams {
  tanggalMulai?: string;
  tanggalAkhir?: string;
}

export interface RagTransactionParams extends RagCommonParams {
  paymentStatus?: string;
  orderStatus?: string;
  tanggalMulai?: string;
  tanggalAkhir?: string;
}

export interface RagSupplierParams extends RagCommonParams {
  isActive?: boolean;
}

export interface RagMetadata {
  totalRecords: number;
  filteredRecords: number;
  activeRecords?: number;
  inactiveRecords?: number;
  generatedAt: string;
  filters: Record<string, unknown>;
}

export interface RagResponse<T> {
  success: boolean;
  entity: string;
  context: string;
  metadata: RagMetadata;
  data: T[];
}

export interface RagSummaryBreakdown {
  branches: { total: number; active: number };
  employees: { total: number; active: number };
  products: { total: number; active: number };
  inventory: { total: number; lowStock: number };
  sales: { total: number; totalRevenue: number };
  transactions: {
    total: number;
    pending: number;
    completed: number;
    settlementRevenue: number;
  };
  suppliers: { total: number };
}

export interface RagSummaryMetadata
  extends Omit<RagMetadata, "activeRecords" | "inactiveRecords"> {
  breakdown: RagSummaryBreakdown;
}

export interface RagSummaryResponse {
  success: boolean;
  entity: "summary";
  context: string;
  metadata: RagSummaryMetadata;
}

export interface RagErrorBody {
  success?: boolean;
  message?: string;
  entity?: string;
  error?: string;
}

export interface RagBranchRecord {
  _id: string;
  namaCabang: string;
  kodeCabang: string;
  alamat?: string;
  isActive: boolean;
  [key: string]: unknown;
}

export interface RagEmployeeRecord {
  _id: string;
  cabangId: { _id: string; namaCabang: string; kodeCabang: string } | string;
  nama: string;
  email: string;
  gaji: number;
  status: string;
  [key: string]: unknown;
}

export interface RagProductRecord {
  _id: string;
  nama: string;
  kodeSku: string;
  hargaJual: number;
  aktif: boolean;
  cabangId: { _id: string; namaCabang: string; kodeCabang: string } | string;
  [key: string]: unknown;
}

export interface RagInventoryRecord {
  _id: string;
  produkId: unknown;
  gudangId: unknown;
  jumlah: number;
  stokMinimum: number;
  [key: string]: unknown;
}

export interface RagSalesRecord {
  _id: string;
  customerId: unknown;
  productId: unknown;
  jumlah: number;
  totalHarga: number;
  [key: string]: unknown;
}

export interface RagTransactionRecord {
  _id: string;
  orderId: string;
  paymentStatus: string;
  orderStatus: string;
  grossAmount: number;
  [key: string]: unknown;
}

export interface RagSupplierRecord {
  _id: string;
  namaPerusahaan: string;
  materialYangDiSupply?: unknown;
  isActive: boolean;
  [key: string]: unknown;
}
