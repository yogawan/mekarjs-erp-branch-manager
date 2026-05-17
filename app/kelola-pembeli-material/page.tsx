// @/app/kelola-pembeli-material/page.tsx

import { Mail, MapPin, Plus, Search, UserCircle, Users } from "lucide-react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { getCustomers } from "@/lib/actions/customer";
import type { Customer } from "@/types/customer";

interface PageProps {
  searchParams?: Promise<{
    isActive?: string;
    nama?: string;
  }>;
}

export default async function KelolaPembeliMaterialPage({
  searchParams,
}: PageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const selectedIsActive = resolvedSearchParams?.isActive ?? "";
  const customerNameFilter = resolvedSearchParams?.nama?.trim() ?? "";

  let customers: Customer[] = [];
  let errorMessage: string | null = null;

  const filters: {
    isActive?: boolean;
    nama?: string;
  } = {};

  if (selectedIsActive === "true") {
    filters.isActive = true;
  }

  if (selectedIsActive === "false") {
    filters.isActive = false;
  }

  if (customerNameFilter) {
    filters.nama = customerNameFilter;
  }

  try {
    const response = await getCustomers(filters);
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

        <form className="mb-6 rounded-3xl border border-card-border bg-card-bg p-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_220px_auto_auto] lg:items-end">
            <div>
              <label
                htmlFor="customer-name-filter"
                className="mb-2 block text-sm font-medium text-text-secondary"
              >
                Cari nama pembeli
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id="customer-name-filter"
                  name="nama"
                  type="search"
                  defaultValue={customerNameFilter}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-2xl border border-card-border bg-background py-3 pl-11 pr-4 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="customer-status-filter"
                className="mb-2 block text-sm font-medium text-text-secondary"
              >
                Status pembeli
              </label>
              <select
                id="customer-status-filter"
                name="isActive"
                defaultValue={selectedIsActive}
                className="w-full rounded-2xl border border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Semua status</option>
                <option value="true">Aktif</option>
                <option value="false">Nonaktif</option>
              </select>
            </div>

            <button
              type="submit"
              className="rounded-full bg-primary px-5 py-3 font-medium text-white transition hover:bg-yellow-600"
            >
              Terapkan Filter
            </button>

            <Link
              href="/kelola-pembeli-material"
              className="rounded-full border border-card-border px-5 py-3 text-center font-medium text-foreground transition hover:bg-background"
            >
              Reset
            </Link>
          </div>
        </form>

        {errorMessage ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">Gagal memuat data pembeli</p>
            <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
                <p className="text-text-secondary text-sm">Total Pembeli</p>
                <p className="text-2xl font-bold text-foreground">
                  {customers.length}
                </p>
              </div>
              <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
                <p className="text-text-secondary text-sm">Pembeli Aktif</p>
                <p className="text-2xl font-bold text-primary">
                  {customers.filter((customer) => customer.isActive).length}
                </p>
              </div>
              <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
                <p className="text-text-secondary text-sm">Pembeli Nonaktif</p>
                <p className="text-2xl font-bold text-text-secondary">
                  {customers.filter((customer) => !customer.isActive).length}
                </p>
              </div>
            </div>

            {/* Customers Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {customers.map((customer) => (
                <div
                  key={customer._id}
                  className="bg-card-bg border border-card-border rounded-4xl p-6 transition"
                >
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <UserCircle className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-foreground">
                          {customer.nama}
                        </h3>
                        <span
                          className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                            customer.isActive
                              ? "bg-primary/10 text-primary"
                              : "bg-primary/5 text-text-muted"
                          }`}
                        >
                          {customer.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                      <Mail className="w-4 h-4 shrink-0" />
                      <span className="truncate">{customer.email}</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm text-text-secondary">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{customer.alamat}</span>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="pt-4 border-t border-card-border">
                    <div className="text-xs text-text-muted">
                      <p>
                        Bergabung:{" "}
                        {new Date(customer.createdAt).toLocaleDateString(
                          "id-ID",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-4 border-t border-card-border flex gap-2">
                    <Link
                      href={`/kelola-pembeli-material/${customer._id}/detail`}
                      className="flex-1 text-center px-4 py-2 bg-background text-foreground rounded-full hover:bg-primary/10 transition text-sm font-medium"
                    >
                      Detail
                    </Link>
                    <Link
                      href={`/kelola-pembeli-material/${customer._id}/update`}
                      className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-yellow-600 transition text-sm font-medium"
                    >
                      Ubah Status Akun Pembeli
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {customers.length === 0 && (
              <div className="text-center py-12 bg-card-bg border border-card-border rounded-xl shadow-md">
                <Users className="w-16 h-16 text-text-muted mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Belum ada pembeli
                </h3>
                <p className="text-text-secondary mb-6">
                  {customerNameFilter || selectedIsActive
                    ? "Tidak ada pembeli yang cocok dengan filter saat ini."
                    : "Tambahkan pembeli material pertama Anda"}
                </p>
                <div className="flex items-center justify-center gap-3">
                  {(customerNameFilter || selectedIsActive) && (
                    <Link
                      href="/kelola-pembeli-material"
                      className="inline-flex items-center gap-2 border border-card-border px-6 py-3 rounded-lg text-foreground transition hover:bg-background"
                    >
                      Reset Filter
                    </Link>
                  )}
                  <Link
                    href="/kelola-pembeli-material/create"
                    className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-yellow-600 transition"
                  >
                    <Plus className="w-5 h-5" />
                    Tambah Pembeli
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
