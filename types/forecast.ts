import type { Product } from "./product";
import type { Warehouse } from "./warehouse";

export interface InventoryForecastPayload {
  produkId: string;
  gudangId: string;
  stokSaatIni: number;
  permintaanDiprediksi: number;
  tanggalPrediksi?: string;
  periode?: string;
}

export interface InventoryForecastMutationData {
  _id: string;
  produkId: string;
  gudangId: string;
  stokSaatIni: number;
  permintaanDiprediksi: number;
  tanggalPrediksi: string;
  periode: string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryForecast {
  _id: string;
  produkId: Product | null;
  gudangId: Warehouse | null;
  stokSaatIni: number;
  permintaanDiprediksi: number;
  tanggalPrediksi: string;
  periode: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface InventoryForecastsResponse {
  success: boolean;
  data: InventoryForecast[];
}

export interface InventoryForecastDetailResponse {
  success: boolean;
  data: InventoryForecast;
}

export interface InventoryForecastCreateResponse {
  success: boolean;
  data: InventoryForecastMutationData;
}

export interface InventoryForecastUpdateResponse {
  success: boolean;
  data: InventoryForecastMutationData;
}

export interface InventoryForecastDeleteResponse {
  success: boolean;
  message: string;
}
