export interface OrderCustomer {
  _id: string;
  nama: string;
  email: string;
  alamat?: string;
}

export interface OrderProduct {
  _id: string;
  nama: string;
  kodeSku: string;
  satuan: string;
  hargaJual: number;
  deskripsi?: string;
}

export interface Order {
  _id: string;
  orderId: string;
  customerId: OrderCustomer;
  productId: OrderProduct;
  quantity: number;
  grossAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  paymentUrl?: string;
  paymentType?: string;
  transactionId?: string;
  transactionStatus?: string;
  transactionTime?: string;
  settlementTime?: string;
}

export interface OrdersResponse {
  success: boolean;
  data: Order[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface OrderDetailResponse {
  success: boolean;
  data: Order;
}

export interface OrderFilters {
  orderStatus?:
    | "diproses"
    | "sedang_loading"
    | "dalam_perjalanan"
    | "tiba_di_tujuan"
    | "sedang_dibongkar"
    | "selesai";
  paymentStatus?:
    | "pending"
    | "settlement"
    | "cancel"
    | "deny"
    | "expire"
    | "failure";
  customerId?: string;
  page?: number;
  limit?: number;
}
