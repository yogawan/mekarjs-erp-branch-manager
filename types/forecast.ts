import type { Warehouse } from "./warehouse";
import type { Product } from "./product";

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
