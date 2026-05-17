"use client";

import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Package,
  Search,
  ShoppingCart,
  User,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getOrders } from "@/lib/actions/order";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { Order, OrderFilters } from "@/types/order";

const ORDER_STATUSES = [
  { value: "diproses", label: "Diproses" },
  { value: "sedang_loading", label: "Sedang Loading" },
  { value: "dalam_perjalanan", label: "Dalam Perjalanan" },
  { value: "tiba_di_tujuan", label: "Tiba di Tujuan" },
  { value: "sedang_dibongkar", label: "Sedang Dibongkar" },
  { value: "selesai", label: "Selesai" },
];

const PAYMENT_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "settlement", label: "Settlement" },
  { value: "cancel", label: "Cancel" },
  { value: "deny", label: "Deny" },
  { value: "expire", label: "Expire" },
  { value: "failure", label: "Failure" },
];

const LIMIT_OPTIONS = [10, 20, 50];

const DEFAULT_FILTERS: OrderFilters = {
  page: 1,
  limit: 10,
};

export default function OrderListClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [filters, setFilters] = useState<OrderFilters>(DEFAULT_FILTERS);
  const [searchQuery, setSearchQuery] = useState("");

  const loadOrders = useCallback(async (filtersToUse: OrderFilters) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getOrders(filtersToUse);
      setOrders(response.data);
      setPagination(response.pagination);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Gagal memuat orderan";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    void loadOrders(DEFAULT_FILTERS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadOrders]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => {
        // Only trigger load if value actually changed
        if (prev.customerId === (searchQuery || undefined)) return prev;
        const newFilters = {
          ...prev,
          customerId: searchQuery || undefined,
          page: 1,
        };
        void loadOrders(newFilters);
        return newFilters;
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, loadOrders]);

  const handleFilterChange = async (
    key: keyof OrderFilters,
    value: string | number | undefined,
  ) => {
    const normalizedValue = value === "" ? undefined : value;
    const newFilters = { ...filters, [key]: normalizedValue, page: 1 };
    setFilters(newFilters);
    await loadOrders(newFilters);
  };

  const handlePageChange = async (newPage: number) => {
    const newFilters = { ...filters, page: newPage };
    setFilters(newFilters);
    await loadOrders(newFilters);
  };

  const handleLimitChange = async (newLimit: number) => {
    const newFilters = { ...filters, limit: newLimit, page: 1 };
    setFilters(newFilters);
    await loadOrders(newFilters);
  };

  const handleResetFilters = async () => {
    setSearchQuery("");
    setFilters(DEFAULT_FILTERS);
    await loadOrders(DEFAULT_FILTERS);
  };

  const getPaymentStatusBadge = (status: string) => {
    const badges = {
      pending: "bg-primary/20 text-foreground border border-primary/30",
      settlement: "bg-primary/30 text-foreground border border-primary/40",
      expire: "bg-red-100 text-red-800 border border-red-200",
      cancel: "bg-background text-text-secondary border border-card-border",
    };
    return (
      badges[status as keyof typeof badges] ||
      "bg-background text-text-secondary border border-card-border"
    );
  };

  const getOrderStatusBadge = (status: string) => {
    const badges = {
      diproses: "bg-primary/20 text-foreground border border-primary/30",
      selesai: "bg-primary/30 text-foreground border border-primary/40",
      dibatalkan: "bg-red-100 text-red-800 border border-red-200",
    };
    return (
      badges[status as keyof typeof badges] ||
      "bg-background text-text-secondary border border-card-border"
    );
  };

  const isFiltersActive =
    filters.orderStatus || filters.paymentStatus || searchQuery;

  return (
    <>
      {/* Search and Filter Controls */}
      <div className="flex flex-col xl:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari ID Pelanggan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          {/* Order Status Filter */}
          <div className="relative min-w-[200px]">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Filter className="w-5 h-5 text-gray-400" />
            </div>
            <select
              value={filters.orderStatus || ""}
              onChange={(e) =>
                handleFilterChange("orderStatus", e.target.value)
              }
              className="w-full pl-12 pr-10 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
            >
              <option value="">Semua Status Order</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <title>Chevron down</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>

          {/* Payment Status Filter */}
          <div className="relative min-w-[220px]">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Filter className="w-5 h-5 text-gray-400" />
            </div>
            <select
              value={filters.paymentStatus || ""}
              onChange={(e) =>
                handleFilterChange("paymentStatus", e.target.value)
              }
              className="w-full pl-12 pr-10 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
            >
              <option value="">Semua Status Pembayaran</option>
              {PAYMENT_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <title>Chevron down</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-4 text-sm text-text-secondary">
        <p>Total {pagination.total} orderan ditemukan</p>
        <div className="flex items-center gap-2">
          <span>Items per page:</span>
          <select
            value={filters.limit}
            onChange={(e) =>
              handleLimitChange(Number.parseInt(e.target.value, 10))
            }
            className="px-3 py-1.5 rounded-xl bg-background border border-card-border text-foreground hover:bg-card-bg transition"
          >
            {LIMIT_OPTIONS.map((limit) => (
              <option key={limit} value={limit}>
                {limit}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-100 border border-red-300 rounded-2xl p-4 text-red-800">
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border border-card-border border-t-primary"></div>
        </div>
      )}

      {/* Orders Grid */}
      {!loading &&
        (orders.length > 0 ? (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-6">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-background border border-card-border rounded-4xl p-6 transition shadow-sm hover:shadow-md hover:border-primary/50"
                >
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <ShoppingCart className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm text-foreground">
                          {order.orderId}
                        </h3>
                        <p className="text-xs text-text-muted mt-1">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Status Badges */}
                  <div className="flex gap-2 mb-4">
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusBadge(order.paymentStatus)}`}
                    >
                      {order.paymentStatus}
                    </span>
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getOrderStatusBadge(order.orderStatus)}`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>

                  {/* Customer Info */}
                  <div className="bg-primary/5 p-3 rounded-2xl mb-4 border border-card-border">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-foreground">
                        Pelanggan
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {order.customerId.nama}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">
                      {order.customerId.email}
                    </p>
                  </div>

                  {/* Product Info */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Package className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-foreground">
                        Produk
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {order.productId.nama}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {order.productId.kodeSku} • {order.quantity}{" "}
                      {order.productId.satuan}
                    </p>
                  </div>

                  {/* Price Details */}
                  <div className="space-y-2 mb-4 pt-3 border-t border-card-border">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-secondary">
                        Harga Satuan
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {formatCurrency(order.productId.hargaJual)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-foreground">
                        Total
                      </span>
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(order.grossAmount)}
                      </span>
                    </div>
                  </div>

                  {/* Payment URL */}
                  {order.paymentUrl && order.paymentStatus === "pending" && (
                    <div className="mb-4">
                      <a
                        href={order.paymentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:text-primary/80 underline font-medium"
                      >
                        Link Pembayaran →
                      </a>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="pt-4 border-t border-card-border flex gap-2">
                    <Link
                      href={`/kelola-status-orderan-pembeli-material/${order._id}/detail`}
                      className="flex-1 text-center px-4 py-2 bg-background text-foreground border border-card-border rounded-full hover:bg-primary/5 transition text-sm font-medium"
                    >
                      Detail
                    </Link>
                    <Link
                      href={`/kelola-status-orderan-pembeli-material/${order._id}/update`}
                      className="flex-[1.5] text-center px-4 py-2 bg-primary text-black rounded-full hover:bg-primary/90 transition text-sm font-medium shadow-sm"
                    >
                      Ubah Status
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between gap-4 bg-background border border-card-border rounded-3xl p-6">
              <div className="text-sm text-text-secondary">
                Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
                of {pagination.total} orders
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="p-2 rounded-full border border-card-border hover:bg-card-bg disabled:opacity-50 disabled:cursor-not-allowed transition text-foreground"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex gap-1 hidden sm:flex">
                  {Array.from(
                    { length: pagination.totalPages },
                    (_, i) => i + 1,
                  ).map((page) => (
                    <button
                      type="button"
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                        page === pagination.page
                          ? "bg-primary text-black"
                          : "border border-card-border hover:bg-card-bg text-foreground"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="p-2 rounded-full border border-card-border hover:bg-card-bg disabled:opacity-50 disabled:cursor-not-allowed transition text-foreground"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 bg-background border border-card-border rounded-3xl mt-6">
            <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              {isFiltersActive ? "Data tidak ditemukan" : "Belum ada orderan"}
            </h3>
            <p className="text-text-secondary mb-6">
              {isFiltersActive
                ? "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"
                : "Orderan pelanggan akan muncul di sini"}
            </p>
            {isFiltersActive && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 border border-card-border px-6 py-3 rounded-xl text-foreground transition hover:bg-card-bg"
              >
                Reset Filter
              </button>
            )}
          </div>
        ))}
    </>
  );
}
