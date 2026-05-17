"use client";

import {
  ChevronLeft,
  ChevronRight,
  Package,
  ShoppingCart,
  User,
  X,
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

  const [showFilters, setShowFilters] = useState(false);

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

  // Load orders effect
  useEffect(() => {
    void loadOrders(DEFAULT_FILTERS);
  }, [loadOrders]);

  const handleFilterChange = (
    key: keyof OrderFilters,
    value: string | number | undefined,
  ) => {
    const normalizedValue = value === "" ? undefined : value;

    setFilters((prev) => ({
      ...prev,
      [key]: normalizedValue,
      page: 1, // Reset to first page when filter changes
    }));
  };

  const handleApplyFilters = async () => {
    await loadOrders(filters);
    setShowFilters(false);
  };

  const handleClearFilters = async () => {
    const clearedFilters: OrderFilters = { ...DEFAULT_FILTERS };
    await loadOrders(clearedFilters);
    setFilters(clearedFilters);
    setShowFilters(false);
  };

  const handlePageChange = async (newPage: number) => {
    const newFilters = { ...filters, page: newPage };
    await loadOrders(newFilters);
    setFilters(newFilters);
  };

  const handleLimitChange = async (newLimit: number) => {
    const newFilters = { ...filters, limit: newLimit, page: 1 };
    await loadOrders(newFilters);
    setFilters(newFilters);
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
    filters.orderStatus || filters.paymentStatus || filters.customerId;

  return (
    <>
      {/* Filter Bar */}
      <div className="mb-6 flex gap-2 items-center flex-wrap">
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition ${
            showFilters
              ? "bg-primary text-black"
              : "bg-background border border-card-border text-foreground hover:bg-card-bg"
          }`}
        >
          Filter{" "}
          {isFiltersActive &&
            `(${[filters.orderStatus, filters.paymentStatus, filters.customerId].filter(Boolean).length})`}
        </button>

        {isFiltersActive && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="px-3 py-2 rounded-full text-sm font-medium bg-background border border-card-border text-foreground hover:bg-card-bg transition flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            Clear
          </button>
        )}

        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-text-secondary">Items per page:</span>
          <select
            value={filters.limit}
            onChange={(e) =>
              handleLimitChange(Number.parseInt(e.target.value, 10))
            }
            className="px-3 py-2 rounded-full text-sm font-medium bg-background border border-card-border text-foreground hover:bg-card-bg transition"
          >
            {LIMIT_OPTIONS.map((limit) => (
              <option key={limit} value={limit}>
                {limit}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="mb-6 bg-card-bg border border-card-border rounded-3xl p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Order Status Filter */}
            <div>
              <label
                htmlFor="order-status-filter"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Order Status
              </label>
              <select
                id="order-status-filter"
                value={filters.orderStatus || ""}
                onChange={(e) =>
                  handleFilterChange("orderStatus", e.target.value)
                }
                className="w-full px-3 py-2 rounded-2xl text-sm bg-background border border-card-border text-foreground"
              >
                <option value="">All Status</option>
                {ORDER_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Status Filter */}
            <div>
              <label
                htmlFor="payment-status-filter"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Payment Status
              </label>
              <select
                id="payment-status-filter"
                value={filters.paymentStatus || ""}
                onChange={(e) =>
                  handleFilterChange("paymentStatus", e.target.value)
                }
                className="w-full px-3 py-2 rounded-2xl text-sm bg-background border border-card-border text-foreground"
              >
                <option value="">All Status</option>
                {PAYMENT_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Customer ID Filter */}
            <div>
              <label
                htmlFor="customer-id-filter"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Customer ID
              </label>
              <input
                id="customer-id-filter"
                type="text"
                value={filters.customerId || ""}
                onChange={(e) =>
                  handleFilterChange("customerId", e.target.value)
                }
                placeholder="Search by customer ID..."
                className="w-full px-3 py-2 rounded-2xl text-sm bg-background border border-card-border text-foreground placeholder:text-text-muted"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowFilters(false)}
              className="px-4 py-2 rounded-full text-sm font-medium bg-background border border-card-border text-foreground hover:bg-card-bg transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyFilters}
              className="px-4 py-2 rounded-full text-sm font-medium bg-primary text-black hover:bg-primary/90 transition shadow-sm"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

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
                  className="bg-card-bg border border-card-border rounded-4xl p-6 transition shadow-sm hover:shadow-md"
                >
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/20 rounded-lg">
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
                  <div className="bg-primary/10 p-3 rounded-2xl mb-4 border border-primary/20">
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
                      className="flex-1 text-center px-4 py-2 bg-background text-foreground rounded-full hover:bg-background/80 transition text-sm font-medium border border-card-border"
                    >
                      Detail
                    </Link>
                    <Link
                      href={`/kelola-status-orderan-pembeli-material/${order._id}/update`}
                      className="flex-1 text-center px-4 py-2 bg-primary text-black rounded-full hover:bg-primary/90 transition text-sm font-medium shadow-sm"
                    >
                      Ubah Status
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between gap-4 bg-card-bg border border-card-border rounded-3xl p-6">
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
                  className="p-2 rounded-full border border-card-border hover:bg-background disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex gap-1">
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
                          : "border border-card-border hover:bg-background"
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
                  className="p-2 rounded-full border border-card-border hover:bg-background disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 bg-card-bg rounded-xl shadow-sm border border-card-border">
            <ShoppingCart className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Belum ada orderan
            </h3>
            <p className="text-text-secondary mb-6">
              Orderan pelanggan akan muncul di sini
            </p>
          </div>
        ))}
    </>
  );
}
