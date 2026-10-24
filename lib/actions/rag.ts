"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  RagBranchParams,
  RagBranchRecord,
  RagCommonParams,
  RagEmployeeParams,
  RagEmployeeRecord,
  RagEntity,
  RagErrorBody,
  RagInventoryParams,
  RagInventoryRecord,
  RagProductParams,
  RagProductRecord,
  RagResponse,
  RagSalesParams,
  RagSalesRecord,
  RagSummaryResponse,
  RagSupplierParams,
  RagSupplierRecord,
  RagTransactionParams,
  RagTransactionRecord,
} from "@/types/rag";
import { getAuthToken } from "./auth";

export class RagActionError extends Error {
  status: number;
  entity: RagEntity;

  constructor(status: number, entity: RagEntity, message: string) {
    super(message);
    this.name = "RagActionError";
    this.status = status;
    this.entity = entity;
  }
}

function mapRagErrorMessage(
  status: number,
  entity: RagEntity,
  errorBody?: RagErrorBody,
): string {
  if (status === 400) {
    return errorBody?.message || "Parameter filter tidak valid";
  }
  if (status === 401) {
    return "Session Anda telah berakhir, silakan login kembali";
  }
  if (status === 403) {
    return errorBody?.message || "Akses ditolak";
  }
  if (status === 405) {
    return "Method tidak diizinkan";
  }
  if (status >= 500) {
    return (
      errorBody?.error ||
      errorBody?.message ||
      "Kesalahan server, coba lagi nanti"
    );
  }

  return errorBody?.message || `Gagal mengambil data ${entity}`;
}

async function safeJsonParse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

function appendCommonRagParams(
  urlParams: URLSearchParams,
  params: RagCommonParams,
) {
  if (params.search) urlParams.append("search", params.search);
  if (params.page !== undefined)
    urlParams.append("page", params.page.toString());
  if (params.limit !== undefined)
    urlParams.append("limit", params.limit.toString());
  if (params.sort) urlParams.append("sort", params.sort);
}

async function fetchRagEntity<T>(
  entity: RagEntity,
  urlParams: URLSearchParams,
): Promise<T> {
  const token = await getAuthToken();

  if (!token) {
    throw new RagActionError(
      401,
      entity,
      "Session Anda telah berakhir, silakan login kembali",
    );
  }

  const queryString = urlParams.toString();

  const response = await fetch(
    `${API_BASE_URL}/api/rag/${entity}${queryString ? `?${queryString}` : ""}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    const errorBody =
      typeof responseData === "object" && responseData !== null
        ? (responseData as RagErrorBody)
        : undefined;

    throw new RagActionError(
      response.status,
      entity,
      mapRagErrorMessage(response.status, entity, errorBody),
    );
  }

  return responseData as T;
}

/**
 * Mengambil data cabang dalam format RAG (context Markdown + raw data), ter-scope
 * otomatis ke cabang milik branch-manager yang login.
 */
export async function getBranchRagContext(
  params: RagBranchParams = {},
): Promise<RagResponse<RagBranchRecord>> {
  const urlParams = new URLSearchParams();
  appendCommonRagParams(urlParams, params);
  if (params.isActive !== undefined)
    urlParams.append("isActive", String(params.isActive));

  return fetchRagEntity("branch", urlParams);
}

/**
 * Mengambil data karyawan dalam format RAG, ter-scope otomatis ke cabang
 * milik branch-manager yang login.
 */
export async function getEmployeeRagContext(
  params: RagEmployeeParams = {},
): Promise<RagResponse<RagEmployeeRecord>> {
  const urlParams = new URLSearchParams();
  appendCommonRagParams(urlParams, params);
  if (params.status) urlParams.append("status", params.status);
  if (params.cabangId) urlParams.append("cabangId", params.cabangId);
  if (params.gajiMin !== undefined)
    urlParams.append("gajiMin", params.gajiMin.toString());
  if (params.gajiMax !== undefined)
    urlParams.append("gajiMax", params.gajiMax.toString());
  if (params.tanggalMasuk)
    urlParams.append("tanggalMasuk", params.tanggalMasuk);

  return fetchRagEntity("employee", urlParams);
}

/**
 * Mengambil data produk dalam format RAG, ter-scope otomatis ke cabang
 * milik branch-manager yang login.
 */
export async function getProductRagContext(
  params: RagProductParams = {},
): Promise<RagResponse<RagProductRecord>> {
  const urlParams = new URLSearchParams();
  appendCommonRagParams(urlParams, params);
  if (params.aktif !== undefined)
    urlParams.append("aktif", String(params.aktif));
  if (params.cabangId) urlParams.append("cabangId", params.cabangId);
  if (params.hargaMin !== undefined)
    urlParams.append("hargaMin", params.hargaMin.toString());
  if (params.hargaMax !== undefined)
    urlParams.append("hargaMax", params.hargaMax.toString());

  return fetchRagEntity("product", urlParams);
}

/**
 * Mengambil data inventory dalam format RAG, ter-scope otomatis via produk
 * milik cabang branch-manager yang login.
 */
export async function getInventoryRagContext(
  params: RagInventoryParams = {},
): Promise<RagResponse<RagInventoryRecord>> {
  const urlParams = new URLSearchParams();
  appendCommonRagParams(urlParams, params);
  if (params.stokRendah !== undefined)
    urlParams.append("stokRendah", String(params.stokRendah));
  if (params.gudangId) urlParams.append("gudangId", params.gudangId);

  return fetchRagEntity("inventory", urlParams);
}

/**
 * Mengambil data penjualan dalam format RAG, ter-scope otomatis via produk
 * milik cabang branch-manager yang login.
 */
export async function getSalesRagContext(
  params: RagSalesParams = {},
): Promise<RagResponse<RagSalesRecord>> {
  const urlParams = new URLSearchParams();
  appendCommonRagParams(urlParams, params);
  if (params.tanggalMulai)
    urlParams.append("tanggalMulai", params.tanggalMulai);
  if (params.tanggalAkhir)
    urlParams.append("tanggalAkhir", params.tanggalAkhir);

  return fetchRagEntity("sales", urlParams);
}

/**
 * Mengambil data transaksi dalam format RAG, ter-scope otomatis via produk
 * milik cabang branch-manager yang login.
 */
export async function getTransactionRagContext(
  params: RagTransactionParams = {},
): Promise<RagResponse<RagTransactionRecord>> {
  const urlParams = new URLSearchParams();
  appendCommonRagParams(urlParams, params);
  if (params.paymentStatus)
    urlParams.append("paymentStatus", params.paymentStatus);
  if (params.orderStatus) urlParams.append("orderStatus", params.orderStatus);
  if (params.tanggalMulai)
    urlParams.append("tanggalMulai", params.tanggalMulai);
  if (params.tanggalAkhir)
    urlParams.append("tanggalAkhir", params.tanggalAkhir);

  return fetchRagEntity("transaction", urlParams);
}

/**
 * Mengambil data supplier dalam format RAG. Entity ini tidak di-scope per
 * cabang (data global).
 */
export async function getSupplierRagContext(
  params: RagSupplierParams = {},
): Promise<RagResponse<RagSupplierRecord>> {
  const urlParams = new URLSearchParams();
  appendCommonRagParams(urlParams, params);
  if (params.isActive !== undefined)
    urlParams.append("isActive", String(params.isActive));

  return fetchRagEntity("supplier", urlParams);
}

/**
 * Mengambil ringkasan seluruh entity ERP dalam satu panggilan. Endpoint ini
 * tidak mendukung filter maupun pagination apa pun.
 */
export async function getSummaryRagContext(): Promise<RagSummaryResponse> {
  return fetchRagEntity("summary", new URLSearchParams());
}
