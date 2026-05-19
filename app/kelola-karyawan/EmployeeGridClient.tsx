"use client";

import {
  Building2,
  Calendar,
  DollarSign,
  Filter,
  Mail,
  MapPin,
  Phone,
  Search,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { Employee } from "@/types/employee";

interface EmployeeGridClientProps {
  initialEmployees: Employee[];
  selectedBranchId: string;
}

export default function EmployeeGridClient({
  initialEmployees,
  selectedBranchId,
}: EmployeeGridClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const getStatusBadge = (status: string) =>
    status === "aktif"
      ? "bg-green-100 text-green-800"
      : "bg-red-100 text-red-800";

  const filteredEmployees = useMemo(() => {
    let result = [...initialEmployees];

    // Filter by status
    if (statusFilter !== "all") {
      result = result.filter((e) => e.status === statusFilter);
    }

    // Filter by search
    if (searchQuery.trim() !== "") {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.nama.toLowerCase().includes(lowerQuery) ||
          e.email.toLowerCase().includes(lowerQuery) ||
          e.telepon.toLowerCase().includes(lowerQuery) ||
          e.cabangId.namaCabang.toLowerCase().includes(lowerQuery),
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "highest_salary":
          return b.gaji - a.gaji;
        case "lowest_salary":
          return a.gaji - b.gaji;
        case "name_asc":
          return a.nama.localeCompare(b.nama);
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

    return result;
  }, [initialEmployees, searchQuery, statusFilter, sortBy]);

  return (
    <div>
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama, email, telepon, atau cabang..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
          />
        </div>

        {/* Status Filter */}
        <div className="relative min-w-[170px]">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Users className="w-5 h-5 text-gray-400" />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full pl-12 pr-10 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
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
        <div className="relative min-w-[200px]">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Filter className="w-5 h-5 text-gray-400" />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full pl-12 pr-10 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="name_asc">Nama A–Z</option>
            <option value="highest_salary">Gaji Tertinggi</option>
            <option value="lowest_salary">Gaji Terendah</option>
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
        Menampilkan {filteredEmployees.length} data karyawan
      </p>

      {/* Employees Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredEmployees.map((employee) => (
          <div
            key={employee._id}
            className="bg-background border border-card-border rounded-3xl p-6 transition hover:border-primary/50"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">
                    {employee.nama}
                  </h3>
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${getStatusBadge(employee.status)}`}
                  >
                    {employee.status.charAt(0).toUpperCase() +
                      employee.status.slice(1)}
                  </span>
                </div>
              </div>
            </div>

            {/* Branch Info */}
            <div className="bg-primary/5 p-3 rounded-2xl mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 text-text-secondary" />
                <span className="text-sm font-medium text-foreground">
                  Cabang
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">
                {employee.cabangId.namaCabang}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                {employee.cabangId.kodeCabang}
              </p>
            </div>

            {/* Contact Info */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-text-secondary shrink-0" />
                <span className="text-sm text-text-secondary truncate">
                  {employee.email}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-text-secondary shrink-0" />
                <span className="text-sm text-text-secondary">
                  {employee.telepon}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-text-secondary mt-0.5 shrink-0" />
                <span className="text-sm text-text-secondary line-clamp-2">
                  {employee.alamat}
                </span>
              </div>
            </div>

            {/* Salary & Join Date */}
            <div className="space-y-3 mb-4 pt-3 border-t border-card-border">
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  Gaji
                </span>
                <span className="text-base font-bold text-primary">
                  {formatCurrency(employee.gaji)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Tanggal Masuk
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {formatDate(employee.tanggalMasuk)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-card-border flex gap-2">
              <Link
                href={`/kelola-karyawan/${employee._id}/detail`}
                className="flex-1 text-center px-4 py-2 bg-background text-foreground border-1 border-card-border rounded-full hover:bg-primary/5 transition text-sm font-medium"
              >
                Detail
              </Link>
              <Link
                href={`/kelola-karyawan/${employee._id}/update`}
                className="flex-1 text-center px-4 py-2 bg-primary text-white rounded-full hover:bg-yellow-600 transition text-sm font-medium"
              >
                Ubah
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredEmployees.length === 0 && (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border mt-6">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {initialEmployees.length === 0
              ? selectedBranchId
                ? "Tidak ada karyawan untuk cabang ini"
                : "Belum ada karyawan"
              : "Data tidak ditemukan"}
          </h3>
          <p className="text-text-secondary mb-6">
            {initialEmployees.length === 0
              ? selectedBranchId
                ? "Pilih cabang lain atau hapus filter untuk melihat data karyawan lain."
                : "Data karyawan akan muncul di sini ketika tersedia dari API."
              : "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"}
          </p>
          {initialEmployees.length === 0 && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {selectedBranchId && (
                <Link
                  href="/kelola-karyawan"
                  className="inline-flex items-center justify-center rounded-full border-1 border-card-border px-6 py-3 text-foreground transition hover:bg-primary/5"
                >
                  Tampilkan Semua Cabang
                </Link>
              )}
              <Link
                href={
                  selectedBranchId
                    ? `/kelola-karyawan/create?cabangId=${selectedBranchId}`
                    : "/kelola-karyawan/create"
                }
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-white transition hover:bg-yellow-600"
              >
                Tambah Karyawan
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
