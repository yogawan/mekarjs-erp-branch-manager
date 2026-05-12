// @/app/kelola-status-orderan-pembeli-material/page.tsx

import { Package, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getOrders } from "@/lib/actions/order";
import { formatCurrency, formatDate } from "@/lib/utils/format";

export default async function KelolaStatusOrderanPembeliMaterialPage() {
  let orders: import("@/types/order").Order[] = [];
  let pagination:
    | { total: number; page: number; limit: number; totalPages: number }
    | undefined;

  try {
    const response = await getOrders();
    orders = response.data;
    pagination = response.pagination;
  } catch (_error) {
    redirect("/");
  }

  // Calculate stats
  const totalOrders = pagination.total;
  const pendingPayment = orders.filter(
    (o) => o.paymentStatus === "pending",
  ).length;
  const settledPayment = orders.filter(
    (o) => o.paymentStatus === "settlement",
  ).length;
  const totalRevenue = orders
    .filter((o) => o.paymentStatus === "settlement")
    .reduce((sum, o) => sum + o.grossAmount, 0);

  // Payment status badge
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

  // Order status badge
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

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Kelola Status Orderan
            </h1>
            <p className="text-text-secondary mt-1">
              Manajemen orderan pembeli material
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
            <p className="text-text-secondary text-sm">Total Orderan</p>
            <p className="text-2xl font-bold text-foreground">{totalOrders}</p>
          </div>
          <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
            <p className="text-text-secondary text-sm">Pending Payment</p>
            <p className="text-2xl font-bold text-primary">{pendingPayment}</p>
          </div>
          <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
            <p className="text-text-secondary text-sm">Paid</p>
            <p className="text-2xl font-bold text-primary">{settledPayment}</p>
          </div>
          <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
            <p className="text-text-secondary text-sm">Total Revenue</p>
            <p className="text-2xl font-bold text-primary">
              {formatCurrency(totalRevenue)}
            </p>
          </div>
        </div>

        {/* Orders Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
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
                  Ubah Status Pengiriman
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {orders.length === 0 && (
          <div className="text-center py-12 bg-card-bg rounded-xl shadow-sm border border-card-border">
            <ShoppingCart className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Belum ada orderan
            </h3>
            <p className="text-text-secondary mb-6">
              Orderan pelanggan akan muncul di sini
            </p>
          </div>
        )}

        {/* Pagination Info */}
        {pagination.totalPages > 1 && (
          <div className="mt-6 text-center text-sm text-text-secondary">
            Halaman {pagination.page} dari {pagination.totalPages} • Total{" "}
            {pagination.total} orderan
          </div>
        )}
      </main>
    </div>
  );
}
