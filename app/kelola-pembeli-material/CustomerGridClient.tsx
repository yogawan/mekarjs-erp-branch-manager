"use client";

import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  Search,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Customer } from "@/types/customer";

const ITEMS_PER_PAGE = 10;

interface CustomerGridClientProps {
  initialCustomers: Customer[];
}

export default function CustomerGridClient({
  initialCustomers,
}: CustomerGridClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState(""); // "", "true", "false"
  const [sortBy, setSortBy] = useState("newest"); // newest, oldest
  const [currentPage, setCurrentPage] = useState(1);

  const filteredCustomers = useMemo(() => {
    let result = [...initialCustomers];

    // Filter by search
    if (searchQuery.trim() !== "") {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (customer) =>
          customer.nama.toLowerCase().includes(lowerQuery) ||
          customer.email.toLowerCase().includes(lowerQuery),
      );
    }

    // Filter by status
    if (filterStatus === "true") {
      result = result.filter((customer) => customer.isActive === true);
    } else if (filterStatus === "false") {
      result = result.filter((customer) => customer.isActive === false);
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });

    return result;
  }, [initialCustomers, searchQuery, filterStatus, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE),
  );
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );
  const startIndex =
    filteredCustomers.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredCustomers.length,
  );

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div>
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama atau email pembeli..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-12 pr-4 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
          />
        </div>

        {/* Filter Status */}
        <div className="relative min-w-[180px]">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Filter className="w-5 h-5 text-gray-400" />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-12 pr-10 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="">Semua status</option>
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </select>
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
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
        <div className="relative min-w-[180px]">
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-4 pr-10 py-3 bg-background border-1 border-card-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none transition text-foreground"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
          </select>
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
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
        Menampilkan {filteredCustomers.length} data pembeli
      </p>

      {/* Customers Table */}
      {filteredCustomers.length > 0 && (
        <>
          <div className="overflow-hidden rounded-3xl border border-card-border bg-background">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-card-border">
                <thead className="bg-background">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Pembeli
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Email
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Alamat
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Bergabung
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {paginatedCustomers.map((customer) => (
                    <tr
                      key={customer._id}
                      className="transition hover:bg-primary/5"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-foreground">
                          {customer.nama}
                        </p>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${
                            customer.isActive
                              ? "bg-primary/10 text-primary"
                              : "bg-primary/5 text-text-muted"
                          }`}
                        >
                          {customer.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-foreground">
                        {customer.email}
                      </td>
                      <td className="max-w-[220px] px-5 py-4">
                        <p className="truncate text-sm text-text-secondary">
                          {customer.alamat}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-text-muted">
                        {formatDate(customer.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/kelola-pembeli-material/${customer._id}/detail`}
                            className="rounded-full border border-card-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-primary/5"
                          >
                            Detail
                          </Link>
                          <Link
                            href={`/kelola-pembeli-material/${customer._id}/update`}
                            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary/75"
                          >
                            Aktif/Nonaktif
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Controls */}
          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-3xl border border-card-border bg-background p-6 sm:flex-row">
            <div className="text-sm text-text-secondary">
              Menampilkan {startIndex} - {endIndex} dari{" "}
              {filteredCustomers.length} data
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
                className="rounded-full border border-card-border p-2 text-foreground transition hover:bg-card-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="hidden gap-1 sm:flex">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      type="button"
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                        page === currentPage
                          ? "bg-primary text-black"
                          : "border border-card-border text-foreground hover:bg-card-bg"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                disabled={currentPage === totalPages}
                className="rounded-full border border-card-border p-2 text-foreground transition hover:bg-card-bg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Empty State */}
      {filteredCustomers.length === 0 && (
        <div className="text-center py-12 bg-background rounded-3xl border border-card-border">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {initialCustomers.length === 0
              ? "Belum ada pembeli"
              : "Data tidak ditemukan"}
          </h3>
          <p className="text-text-secondary mb-6">
            {initialCustomers.length === 0
              ? "Tambahkan pembeli material pertama Anda"
              : "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"}
          </p>
          <div className="flex items-center justify-center gap-3">
            {initialCustomers.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setFilterStatus("");
                  setSortBy("newest");
                  setCurrentPage(1);
                }}
                className="inline-flex items-center gap-2 border border-card-border px-6 py-3 rounded-xl text-foreground transition hover:bg-background"
              >
                Reset Filter
              </button>
            )}
            {initialCustomers.length === 0 && (
              <Link
                href="/kelola-pembeli-material/create"
                className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl hover:bg-yellow-600 transition"
              >
                <Plus className="w-5 h-5" />
                Tambah Pembeli
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
