"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  FinanceAnalyticsGroupBy,
  FinanceAnalyticsResponse,
  FinanceAnalyticsTimeframe,
  FinanceCashflowResponse,
  FinanceExpensesResponse,
  FinanceIncomeResponse,
  FinanceOverviewResponse,
  FinancePaymentsResponse,
  FinanceType,
} from "@/types/finance";
import { getAuthToken } from "./auth";

const BASE_URL = `${API_BASE_URL}/api/branch-manager/finance`;
const ANALYTICS_URL = `${BASE_URL}/analytics`;

type FinanceErrorBody = {
  message?: string;
};

/**
 * Helper error parser for finance operations
 */
function mapFinanceErrorMessage(
  status: number,
  body?: FinanceErrorBody,
): string {
  if (status === 400)
    return (
      body?.message ||
      "Query parameter tidak valid (type harus: overview, income, expenses, cashflow, atau payments)"
    );
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 405) return "Method tidak diizinkan";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  return body?.message || "Terjadi kesalahan yang tidak diketahui";
}

async function safeJsonParse(response: Response) {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

/**
 * Generic function to fetch finance data based on requested type
 * and optional date range (startDate, endDate).
 *
 * @param type The type of finance data to fetch (overview | cashflow | payments | income | expenses)
 * @param startDate Optional ISO date string (e.g. 2026-04-01)
 * @param endDate Optional ISO date string (e.g. 2026-04-30)
 */
export async function getFinanceData<T>(
  type: FinanceType,
  startDate?: string,
  endDate?: string,
): Promise<T> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const params = new URLSearchParams({ type });
  if (startDate) params.append("startDate", startDate);
  if (endDate) params.append("endDate", endDate);

  const response = await fetch(`${BASE_URL}?${params.toString()}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(mapFinanceErrorMessage(response.status, data));
  }

  return data as T;
}

export async function getFinanceOverview(
  startDate?: string,
  endDate?: string,
): Promise<FinanceOverviewResponse> {
  return getFinanceData<FinanceOverviewResponse>(
    "overview",
    startDate,
    endDate,
  );
}

export async function getFinanceCashflow(
  startDate?: string,
  endDate?: string,
): Promise<FinanceCashflowResponse> {
  return getFinanceData<FinanceCashflowResponse>(
    "cashflow",
    startDate,
    endDate,
  );
}

export async function getFinancePayments(
  startDate?: string,
  endDate?: string,
): Promise<FinancePaymentsResponse> {
  return getFinanceData<FinancePaymentsResponse>(
    "payments",
    startDate,
    endDate,
  );
}

export async function getFinanceIncome(
  startDate?: string,
  endDate?: string,
): Promise<FinanceIncomeResponse> {
  return getFinanceData<FinanceIncomeResponse>("income", startDate, endDate);
}

export async function getFinanceExpenses(
  startDate?: string,
  endDate?: string,
): Promise<FinanceExpensesResponse> {
  return getFinanceData<FinanceExpensesResponse>(
    "expenses",
    startDate,
    endDate,
  );
}

export async function getFinanceAnalytics(
  timeframe: FinanceAnalyticsTimeframe = "30d",
  groupBy: FinanceAnalyticsGroupBy = "month",
  timezone = "Asia/Jakarta",
): Promise<FinanceAnalyticsResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const params = new URLSearchParams({
    timeframe,
    groupBy,
    timezone,
  });

  const response = await fetch(`${ANALYTICS_URL}?${params.toString()}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(mapFinanceErrorMessage(response.status, data));
  }

  return data as FinanceAnalyticsResponse;
}
