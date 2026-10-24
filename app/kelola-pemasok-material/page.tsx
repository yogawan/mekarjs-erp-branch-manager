// @/app/kelola-pemasok-material/page.tsx

import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import SupplierGridClient from "@/app/kelola-pemasok-material/SupplierGridClient";
import Sidebar from "@/components/organisms/Sidebar";
import { getSuppliers } from "@/lib/actions/supplier";
import type { Supplier } from "@/types/supplier";

export default async function KelolaPemasokMaterialPage() {
  let suppliers: Supplier[] = [];
  let errorMessage: string | null = null;

  try {
    const response = await getSuppliers();
    suppliers = response.data;
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Gagal memuat data pemasok. Silakan coba lagi.";
  }

  // Calculate stats
  const activeCount = suppliers.filter((s) => s.isActive).length;
  const inactiveCount = suppliers.filter((s) => !s.isActive).length;

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Kelola Pemasok Material
            </h1>
            <p className="text-gray-600 mt-1">
              Manajemen data pemasok dan supplier material
            </p>
          </div>
          <Link
            href="/kelola-pemasok-material/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
          >
            <Plus className="w-5 h-5" />
            Tambah Pemasok
          </Link>
        </div>

        {errorMessage ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">Gagal memuat data pemasok</p>
            <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">Total Pemasok</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    {suppliers.length}
                  </p>
                </div>
                <Image
                  src="/Total Pemasok.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">Pemasok Aktif</p>
                  <p className="mt-1 text-2xl font-bold text-primary">
                    {activeCount}
                  </p>
                </div>
                <Image
                  src="/Pemasok Aktif.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">
                    Pemasok Nonaktif
                  </p>
                  <p className="mt-1 text-2xl font-bold text-text-secondary">
                    {inactiveCount}
                  </p>
                </div>
                <Image
                  src="/Pemasok Nonaktif.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
            </div>

            {/* Supplier Grid (Client Component for Search and Filter) */}
            <SupplierGridClient initialSuppliers={suppliers} />
          </>
        )}
      </main>
    </div>
  );
}
