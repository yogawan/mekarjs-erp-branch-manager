// @/app/catat-penjualan/page.tsx

import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Sidebar from "@/components/organisms/Sidebar";
import { getSales } from "@/lib/actions/sale";
import type { Sale } from "@/types/sale";
import SaleGridClient from "./SaleGridClient";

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
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">Total Penjualan</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    {totalSales}
                  </p>
                </div>
                <Image
                  src="/Total Catatan.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">
                    Total Nilai Penjualan
                  </p>
                  <p className="mt-1 text-2xl font-bold text-primary">
                    {formatCurrency(totalValue)}
                  </p>
                </div>
                <Image
                  src="/Pemasukan Penjualan.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">Total Produk</p>
                  <p className="mt-1 text-2xl font-bold text-primary">
                    {uniqueProducts}
                  </p>
                </div>
                <Image
                  src="/Total Material.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
            </div>

            {/* Sale Grid (Client Component for Search and Filter) */}
            <SaleGridClient initialSales={sales} />
          </>
        )}
      </main>
    </div>
  );
}
