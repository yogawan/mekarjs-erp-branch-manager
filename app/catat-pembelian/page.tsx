// @/app/catat-pembelian/page.tsx
import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Sidebar from "@/components/organisms/Sidebar";
import { getPurchases } from "@/lib/actions/purchase";
import type { Purchase } from "@/types/purchase";
import PurchaseGridClient from "./PurchaseGridClient";

export default async function CatatPembelianPage() {
  let purchases: Purchase[] = [];
  let errorMessage: string | null = null;

  try {
    const response = await getPurchases();
    purchases = response.data;
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Gagal memuat data pembelian";
  }

  // Calculate stats
  const totalPurchases = purchases.length;
  const totalValue = purchases.reduce(
    (sum, purchase) => sum + purchase.totalHarga,
    0,
  );
  const uniqueMaterials = new Set(purchases.map((p) => p.namaMaterial)).size;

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
              Catat Pembelian
            </h1>
            <p className="text-gray-600 mt-1">
              Manajemen data pembelian material dari supplier
            </p>
          </div>
          <Link
            href="/catat-pembelian/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
          >
            <Plus className="w-5 h-5" />
            Tambah Pembelian
          </Link>
        </div>

        {errorMessage ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">Gagal memuat pembelian</p>
            <p className="mt-2 text-sm text-red-700">{errorMessage}</p>
            <Link
              href="/catat-pembelian"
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
                  <p className="text-text-secondary text-sm">Total Pembelian</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    {totalPurchases}
                  </p>
                </div>
                <Image
                  src="/Total Pembelian.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">
                    Total Nilai Pembelian
                  </p>
                  <p className="mt-1 text-2xl font-bold text-primary">
                    {formatCurrency(totalValue)}
                  </p>
                </div>
                <Image
                  src="/Total Nilai Pembelian.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">Total Material</p>
                  <p className="mt-1 text-2xl font-bold text-primary">
                    {uniqueMaterials}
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

            {/* Purchase Grid (Client Component for Search and Filter) */}
            <PurchaseGridClient initialPurchases={purchases} />
          </>
        )}
      </main>
    </div>
  );
}
