// @/app/catat-pembelian/page.tsx
import { Plus } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getPurchases } from "@/lib/actions/purchase";
import type { Purchase } from "@/types/purchase";
import PurchaseGridClient from "./PurchaseGridClient";

export default async function CatatPembelianPage() {
  let purchases: Purchase[] = [];

  try {
    const response = await getPurchases();
    purchases = response.data;
  } catch (_error) {
    redirect("/");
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

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-background p-5 rounded-3xl border border-card-border">
            <p className="text-text-secondary text-sm">Total Pembelian</p>
            <p className="text-2xl font-bold text-foreground">
              {totalPurchases}
            </p>
          </div>
          <div className="bg-background p-5 rounded-3xl border border-card-border">
            <p className="text-text-secondary text-sm">Total Nilai Pembelian</p>
            <p className="text-2xl font-bold text-primary">
              {formatCurrency(totalValue)}
            </p>
          </div>
          <div className="bg-background p-5 rounded-3xl border border-card-border">
            <p className="text-text-secondary text-sm">Total Material</p>
            <p className="text-2xl font-bold text-primary">{uniqueMaterials}</p>
          </div>
        </div>

        {/* Purchase Grid (Client Component for Search and Filter) */}
        <PurchaseGridClient initialPurchases={purchases} />
      </main>
    </div>
  );
}
