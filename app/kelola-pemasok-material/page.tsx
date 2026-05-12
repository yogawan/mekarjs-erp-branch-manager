// @/app/kelola-pemasok-material/page.tsx

import { Building2, Mail, MapPin, Package, Phone, Plus } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getSuppliers } from "@/lib/actions/supplier";

export default async function KelolaPemasokMaterialPage() {
  let suppliers: import("@/types/supplier").Supplier[] = [];

  try {
    const response = await getSuppliers();
    suppliers = response.data;
  } catch (_error) {
    redirect("/");
  }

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
            <p className="text-text-secondary mt-1">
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

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
            <p className="text-text-secondary text-sm">Total Pemasok</p>
            <p className="text-2xl font-bold text-foreground">
              {suppliers.length}
            </p>
          </div>
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
            <p className="text-text-secondary text-sm">Pemasok Aktif</p>
            <p className="text-2xl font-bold text-primary">
              {suppliers.filter((s) => s.isActive).length}
            </p>
          </div>
          <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
            <p className="text-text-secondary text-sm">Pemasok Nonaktif</p>
            <p className="text-2xl font-bold text-text-secondary">
              {suppliers.filter((s) => !s.isActive).length}
            </p>
          </div>
        </div>

        {/* Suppliers Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {suppliers.map((supplier) => (
            <div
              key={supplier._id}
              className="bg-card-bg border border-card-border rounded-4xl p-6 transition"
            >
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Building2 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-foreground">
                      {supplier.namaPerusahaan}
                    </h3>
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                        supplier.isActive
                          ? "bg-primary/10 text-primary"
                          : "bg-primary/5 text-text-muted"
                      }`}
                    >
                      {supplier.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <Mail className="w-4 h-4 shrink-0" />
                  <span className="truncate">{supplier.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{supplier.kontak}</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-text-secondary">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="line-clamp-2">
                    {supplier.alamatPerusahaan}
                  </span>
                </div>
              </div>

              {/* Materials */}
              <div className="pt-4 border-t border-card-border">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="w-4 h-4 text-text-secondary" />
                  <span className="text-sm font-medium text-foreground">
                    Material Supply:
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {supplier.materialYangDiSupply.map((material, idx) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: material strings don't have unique IDs
                      key={idx}
                      className="px-2 py-1 bg-primary/10 text-primary rounded text-xs"
                    >
                      {material}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-4 pt-4 border-t border-card-border flex gap-2">
                <Link
                  href={`/kelola-pemasok-material/${supplier._id}/detail`}
                  className="flex-1 text-center px-4 py-2 bg-background text-foreground rounded-full hover:bg-primary/10 transition text-sm font-medium"
                >
                  Detail
                </Link>
                <Link
                  href={`/kelola-pemasok-material/${supplier._id}/update`}
                  className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-yellow-600 transition text-sm font-medium"
                >
                  Ubah
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {suppliers.length === 0 && (
          <div className="text-center py-12 bg-card-bg border border-card-border rounded-xl shadow-md">
            <Building2 className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Belum ada pemasok
            </h3>
            <p className="text-text-secondary mb-6">
              Tambahkan pemasok material pertama Anda
            </p>
            <Link
              href="/kelola-pemasok-material/create"
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Pemasok
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
