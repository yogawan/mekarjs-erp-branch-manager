export interface Warehouse {
  _id: string;
  nama: string;
  kode: string;
  alamat: string;
  deskripsi: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface Product {
  _id: string;
  cabangId: string;
  nama: string;
  kodeSku: string;
  deskripsi: string;
  satuan: string;
  hargaJual: number;
  aktif: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface InventoryMovement {
  _id: string;
  produkId: Product;
  tipe: "MASUK" | "KELUAR" | "TRANSFER";
  jumlah: number;
  gudangId?: Warehouse;
  gudangAsalId?: Warehouse;
  gudangTujuanId?: Warehouse;
  catatan?: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface InventoryMovementMutationEntity {
  _id: string;
  produkId: string;
  tipe: "MASUK" | "KELUAR" | "TRANSFER";
  jumlah: number;
  gudangId?: string;
  gudangAsalId?: string;
  gudangTujuanId?: string;
  catatan?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryMovementResponse {
  success: boolean;
  data: InventoryMovement[];
}

export interface InventoryMovementDetailResponse {
  success: boolean;
  data: InventoryMovement;
}

export interface InventoryMovementMutationResponse {
  success: boolean;
  data: InventoryMovementMutationEntity;
}

export interface InventoryMovementUpdateResponse {
  success: boolean;
  data: InventoryMovementMutationEntity;
}

export interface InventoryMovementDeleteResponse {
  success: boolean;
  message: string;
}

export type InventoryMovementCreateInput =
  | {
      produkId: string;
      tipe: "MASUK" | "KELUAR";
      jumlah: number;
      gudangId: string;
      catatan?: string;
    }
  | {
      produkId: string;
      tipe: "TRANSFER";
      jumlah: number;
      gudangAsalId: string;
      gudangTujuanId: string;
      catatan?: string;
    };
