"use client";

import {
  Building2,
  Filter,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Supplier } from "@/types/supplier";

interface SupplierGridClientProps {
  initialSuppliers: Supplier[];
}

export default function SupplierGridClient({
  initialSuppliers,
}: SupplierGridClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const filteredSuppliers = useMemo(() => {
    let result = [...initialSuppliers];

    // Filter by status
    if (statusFilter === "aktif") {
      result = result.filter((s) => s.isActive);
    } else if (statusFilter === "nonaktif") {
      result = result.filter((s) => !s.isActive);
    }

    // Filter by search
    if (searchQuery.trim() !== "") {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.namaPerusahaan.toLowerCase().includes(lowerQuery) ||
          (s.email ?? "").toLowerCase().includes(lowerQuery) ||
          (s.kontak ?? "").toLowerCase().includes(lowerQuery) ||
          (s.alamatPerusahaan ?? "").toLowerCase().includes(lowerQuery) ||
          s.materialYangDiSupply.some((m) =>
            m.toLowerCase().includes(lowerQuery),
          ),
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "name_asc":
          return a.namaPerusahaan.localeCompare(b.namaPerusahaan);
        case "name_desc":
          return b.namaPerusahaan.localeCompare(a.namaPerusahaan);
        case "most_materials":
          return b.materialYangDiSupply.length - a.materialYangDiSupply.length;
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

    return result;
  }, [initialSuppliers, searchQuery, statusFilter, sortBy]);

  return (
    <div>
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama perusahaan, email, kontak, atau material..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-background border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
          />
        </div>

        {/* Status Filter */}
        <div className="relative min-w-[170px]">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Building2 className="w-5 h-5 text-gray-400" />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full pl-12 pr-10 py-3 bg-background border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="all">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <title>Chevron down</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        {/* Sort */}
        <div className="relative min-w-[210px]">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Filter className="w-5 h-5 text-gray-400" />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full pl-12 pr-10 py-3 bg-background border border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="name_asc">Nama A–Z</option>
            <option value="name_desc">Nama Z–A</option>
            <option value="most_materials">Material Terbanyak</option>
          </select>
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <title>Chevron down</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <p className="text-sm text-text-secondary mb-4">
        Menampilkan {filteredSuppliers.length} data pemasok
      </p>

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredSuppliers.map((supplier) => (
          <div
            key={supplier._id}
            className="bg-background border border-card-border rounded-3xl p-6 transition hover:border-primary/50"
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
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {supplier.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-primary/5 p-3 rounded-2xl mb-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                <Mail className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {supplier.email || "Email belum tersedia"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                <Phone className="w-4 h-4 shrink-0" />
                <span>{supplier.kontak || "Kontak belum tersedia"}</span>
              </div>
              <div className="flex items-start gap-2 text-sm text-text-secondary">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="line-clamp-2">
                  {supplier.alamatPerusahaan || "Alamat belum tersedia"}
                </span>
              </div>
            </div>

            {/* Materials */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-4 h-4 text-text-secondary" />
                <span className="text-sm font-medium text-foreground">
                  Material Supply:
                </span>
              </div>
              {supplier.materialYangDiSupply.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {supplier.materialYangDiSupply.map((material, idx) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: material strings don't have unique IDs
                      key={idx}
                      className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium"
                    >
                      {material}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-text-muted">
                  Material supply belum dicantumkan.
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-card-border flex gap-2">
              <Link
                href={`/kelola-pemasok-material/${supplier._id}/detail`}
                className="flex-1 text-center px-4 py-2 bg-background text-foreground border border-card-border rounded-full hover:bg-primary/5 transition text-sm font-medium"
              >
                Detail
              </Link>
              <Link
                href={`/kelola-pemasok-material/${supplier._id}/update`}
                className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-primary/75 transition text-sm font-medium"
              >
                Ubah
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredSuppliers.length === 0 && (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border mt-6">
          <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {initialSuppliers.length === 0
              ? "Belum ada pemasok"
              : "Data tidak ditemukan"}
          </h3>
          <p className="text-text-secondary mb-6">
            {initialSuppliers.length === 0
              ? "Tambahkan pemasok material pertama Anda"
              : "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"}
          </p>
          {initialSuppliers.length === 0 && (
            <Link
              href="/kelola-pemasok-material/create"
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Pemasok
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
