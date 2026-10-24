// @/app/kelola-pembeli-material/page.tsx

import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Sidebar from "@/components/organisms/Sidebar";
import { getCustomers } from "@/lib/actions/customer";
import type { Customer } from "@/types/customer";
import CustomerGridClient from "./CustomerGridClient";

export default async function KelolaPembeliMaterialPage() {
  let customers: Customer[] = [];
  let errorMessage: string | null = null;

  try {
    const response = await getCustomers({});
    customers = response.data;
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Gagal memuat data pembeli. Silakan coba lagi.";
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Kelola Pembeli Material
            </h1>
            <p className="text-text-secondary mt-1">
              Manajemen data pelanggan dan pembeli material
            </p>
          </div>
          <Link
            href="/kelola-pembeli-material/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
          >
            <Plus className="w-5 h-5" />
            Tambah Pembeli
          </Link>
        </div>

        {errorMessage ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">Gagal memuat data pembeli</p>
            <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="flex items-center justify-between gap-3 bg-background border border-card-border p-5 rounded-3xl">
                <div>
                  <p className="text-text-secondary text-sm">Total Pembeli</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    {customers.length}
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
              <div className="flex items-center justify-between gap-3 bg-background border border-card-border p-5 rounded-3xl">
                <div>
                  <p className="text-text-secondary text-sm">Pembeli Aktif</p>
                  <p className="mt-1 text-2xl font-bold text-primary">
                    {customers.filter((customer) => customer.isActive).length}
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
              <div className="flex items-center justify-between gap-3 bg-background border border-card-border p-5 rounded-3xl">
                <div>
                  <p className="text-text-secondary text-sm">
                    Pembeli Nonaktif
                  </p>
                  <p className="mt-1 text-2xl font-bold text-text-secondary">
                    {customers.filter((customer) => !customer.isActive).length}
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

            {/* Customers Grid (Client Component for Search and Filter) */}
            <CustomerGridClient initialCustomers={customers} />
          </>
        )}
      </main>
    </div>
  );
}
