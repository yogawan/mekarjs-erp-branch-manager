// @/app/kelola-status-orderan-pembeli-material/page.tsx

import { Clock } from "lucide-react";
import Image from "next/image";
import Sidebar from "@/components/organisms/Sidebar";
import { getOrders } from "@/lib/actions/order";
import OrderListClient from "./OrderListClient";

export default async function KelolaStatusOrderanPembeliMaterialPage() {
  let totalOrders = 0;
  let selesaiCount = 0;

  try {
    const [totalResponse, selesaiResponse] = await Promise.all([
      getOrders({ limit: 1 }),
      getOrders({ orderStatus: "selesai", limit: 1 }),
    ]);
    totalOrders = totalResponse.pagination.total;
    selesaiCount = selesaiResponse.pagination.total;
  } catch {
    // Stats are best-effort; the table below has its own error handling.
  }

  const dalamProsesCount = Math.max(totalOrders - selesaiCount, 0);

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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
            <div>
              <p className="text-text-secondary text-sm">Total Orderan</p>
              <p className="mt-1 text-2xl font-bold text-foreground">
                {totalOrders}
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
              <p className="text-text-secondary text-sm">Selesai</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {selesaiCount}
              </p>
            </div>
            <Image
              src="/Settled Order Income.png"
              alt=""
              width={64}
              height={64}
              className="h-16 w-16 object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
            <div>
              <p className="text-text-secondary text-sm">Dalam Proses</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {dalamProsesCount}
              </p>
            </div>
            <div className="rounded-2xl p-3 bg-amber-100 text-amber-700">
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Order List with Filters and Pagination */}
        <OrderListClient />
      </main>
    </div>
  );
}
