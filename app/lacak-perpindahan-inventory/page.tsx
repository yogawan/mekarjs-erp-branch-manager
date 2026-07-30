// @/app/lacak-perpindahan-inventory/page.tsx

import { Plus } from "lucide-react";
import Link from "next/link";
import Sidebar from "@/components/organisms/Sidebar";
import { getInventoryMovements } from "@/lib/actions/inventoryMovement";
import MovementListClient from "./MovementListClient";

export default async function LacakPerpindahanInventoryPage() {
  let movements: import("@/types/inventoryMovement").InventoryMovement[] = [];
  let loadError: string | null = null;

  try {
    const response = await getInventoryMovements();
    movements = response.data;
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : "Gagal memuat perpindahan inventory";
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Lacak Perpindahan Inventory
            </h1>
            <p className="text-text-secondary mt-1">
              Monitor perpindahan barang antar gudang
            </p>
          </div>
          <Link
            href="/lacak-perpindahan-inventory/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
          >
            <Plus className="w-5 h-5" />
            Catat Perpindahan Barang
          </Link>
        </div>

        <MovementListClient
          initialMovements={movements}
          loadError={loadError}
        />
      </main>
    </div>
  );
}
