// @/app/catat-penjualan/page.tsx

import {
  Calendar,
  DollarSign,
  Package,
  Plus,
  ShoppingBag,
  Tag,
  User,
} from "lucide-react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { getSales } from "@/lib/actions/sale";
import type { Sale } from "@/types/sale";

export default async function CatatPenjualanPage() {
  let sales: Sale[] = [];
  let errorMessage: string | null = null;

  try {
    const response = await getSales();
    sales = response.data;
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Gagal memuat data penjualan";
  }

  // Calculate stats
  const totalSales = sales.length;
  const totalValue = sales.reduce((sum, sale) => sum + sale.totalHarga, 0);
  const uniqueProducts = new Set(sales.map((s) => s.productId._id)).size;

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Catat Penjualan
            </h1>
            <p className="text-gray-600 mt-1">
              Manajemen data penjualan produk kepada pelanggan
            </p>
          </div>
          <Link
            href="/catat-penjualan/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
          >
            <Plus className="w-5 h-5" />
            Tambah Penjualan
          </Link>
        </div>

        {errorMessage ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">Gagal memuat penjualan</p>
            <p className="mt-2 text-sm text-red-700">{errorMessage}</p>
            <Link
              href="/catat-penjualan"
              className="mt-4 inline-flex items-center rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              Coba Lagi
            </Link>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
                <p className="text-text-secondary text-sm">Total Penjualan</p>
                <p className="text-2xl font-bold text-foreground">
                  {totalSales}
                </p>
              </div>
              <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
                <p className="text-text-secondary text-sm">
                  Total Nilai Penjualan
                </p>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(totalValue)}
                </p>
              </div>
              <div className="bg-card-bg p-5 rounded-3xl border border-card-border shadow-sm">
                <p className="text-text-secondary text-sm">Total Produk</p>
                <p className="text-2xl font-bold text-primary">
                  {uniqueProducts}
                </p>
              </div>
            </div>

            {/* Sales Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {sales.map((sale) => (
                <div
                  key={sale._id}
                  className="bg-card-bg border border-card-border rounded-4xl p-6 transition"
                >
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Package className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-foreground">
                          {sale.productId.nama}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-foreground rounded-full text-xs font-medium mt-1">
                          <Tag className="w-3 h-3" />
                          {sale.productId.kodeSku}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="bg-primary/5 p-3 rounded-2xl mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-text-secondary" />
                      <span className="text-sm font-medium text-foreground">
                        Pelanggan
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {sale.customerId.nama}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">
                      {sale.customerId.email}
                    </p>
                  </div>

                  {/* Sale Details */}
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-secondary">
                        Jumlah
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {sale.jumlah} unit
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-text-secondary">
                        Harga Satuan
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {formatCurrency(sale.hargaSatuan)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-card-border">
                      <span className="text-sm font-medium text-foreground flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        Total Harga
                      </span>
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(sale.totalHarga)}
                      </span>
                    </div>
                  </div>

                  {/* Date */}
                  <div className="flex items-center gap-2 text-xs text-text-muted mb-4">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(sale.createdAt)}</span>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-card-border flex gap-2">
                    <Link
                      href={`/catat-penjualan/${sale._id}/detail`}
                      className="flex-1 text-center px-4 py-2 bg-background text-foreground rounded-full hover:bg-primary/10 transition text-sm font-medium"
                    >
                      Detail
                    </Link>
                    <Link
                      href={`/catat-penjualan/${sale._id}/update`}
                      className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-yellow-600 transition text-sm font-medium"
                    >
                      Ubah
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {sales.length === 0 && (
              <div className="text-center py-12 bg-card-bg rounded-xl border border-card-border shadow-sm">
                <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  Belum ada penjualan
                </h3>
                <p className="text-gray-500 mb-6">
                  Tambahkan penjualan produk pertama Anda
                </p>
                <Link
                  href="/catat-penjualan/create"
                  className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-yellow-600 transition"
                >
                  <Plus className="w-5 h-5" />
                  Tambah Penjualan
                </Link>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
