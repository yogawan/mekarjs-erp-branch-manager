// @/app/kelola-warehouse/page.tsx

import { Plus } from "lucide-react";
import Link from "next/link";
import Sidebar from "@/components/organisms/Sidebar";
import { getWarehouses } from "@/lib/actions/warehouse";
import WarehouseListClient from "./WarehouseListClient";

export default async function KelolaWarehousePage() {
  let warehouses: import("@/types/warehouse").Warehouse[] = [];
  let loadError: string | null = null;

  try {
    const response = await getWarehouses();
    warehouses = response.data;
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Gagal memuat data warehouse";
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Kelola Warehouse
            </h1>
            <p className="text-text-secondary mt-1">
              Manajemen data gudang penyimpanan
            </p>
          </div>
          <Link
            href="/kelola-warehouse/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
          >
            <Plus className="w-5 h-5" />
            Tambah Warehouse
          </Link>
        </div>

        <WarehouseListClient
          initialWarehouses={warehouses}
          loadError={loadError}
        />
      </main>
    </div>
  );
}
