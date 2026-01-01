import type { Warehouse } from "./warehouse";
import type { Product } from "./product";

export interface Inventory {
    _id: string;
    produkId: Product;
    gudangId: Warehouse;
    jumlah: number;
    stokMinimum: number;
    createdAt: string;
    updatedAt: string;
    __v: number;
}

export interface InventoriesResponse {
    success: boolean;
    data: Inventory[];
}

export interface InventoryCreateResponse {
    success: boolean;
    data: Inventory;
}

export interface InventoryDetailResponse {
    success: boolean;
    data: Inventory;
}



