// @/app/kelola-karyawan/page.tsx

import {
  Building2,
  Calendar,
  ClipboardList,
  DollarSign,
  Info,
  Mail,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import Link from "next/link";
import EmployeeBranchFilter from "@/app/kelola-karyawan/EmployeeBranchFilter";
import Sidebar from "@/components/Sidebar";
import { getEmployees } from "@/lib/actions/employee";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { Employee } from "@/types/employee";

interface PageProps {
  searchParams?: Promise<{
    cabangId?: string;
    notice?: string;
  }>;
}

export default async function KelolaKaryawanPage({ searchParams }: PageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const selectedBranchId = resolvedSearchParams?.cabangId ?? "";
  const notice = resolvedSearchParams?.notice ?? "";

  let allEmployees: Employee[] = [];
  let employees: Employee[] = [];
  let errorMessage: string | null = null;

  try {
    if (selectedBranchId) {
      const [allEmployeesResponse, employeesResponse] = await Promise.all([
        getEmployees(),
        getEmployees(selectedBranchId),
      ]);

      allEmployees = allEmployeesResponse.data;
      employees = employeesResponse.data;
    } else {
      const response = await getEmployees();
      allEmployees = response.data;
      employees = response.data;
    }
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Gagal memuat data karyawan. Silakan coba lagi.";
  }

  const branchMap = new Map(
    allEmployees.map((employee) => [
      employee.cabangId._id,
      {
        _id: employee.cabangId._id,
        namaCabang: employee.cabangId.namaCabang,
        kodeCabang: employee.cabangId.kodeCabang,
      },
    ]),
  );
  const branches = Array.from(branchMap.values()).sort(
    (firstBranch, secondBranch) =>
      firstBranch.namaCabang.localeCompare(secondBranch.namaCabang),
  );
  const shouldShowBranchFilter = branches.length > 1;
  const readOnlyMessage =
    "Data karyawan saat ini hanya dapat dilihat dan dihapus. Pembuatan dan edit karyawan tidak didukung oleh API cabang manager.";

  // Calculate stats
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((e) => e.status === "aktif").length;
  const inactiveEmployees = employees.filter(
    (e) => e.status === "nonaktif",
  ).length;
  const totalSalary = employees
    .filter((e) => e.status === "aktif")
    .reduce((sum, e) => sum + e.gaji, 0);

  // Get status badge
  const getStatusBadge = (status: string) => {
    return status === "aktif"
      ? "bg-green-100 text-green-800"
      : "bg-red-100 text-red-800";
  };

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Kelola Karyawan
            </h1>
            <p className="text-text-secondary mt-1">
              Manajemen data karyawan perusahaan
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/kelola-karyawan/presensi"
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 transition"
            >
              <ClipboardList className="w-5 h-5" />
              Absen Karyawan
            </Link>
          </div>
        </div>

        <div className="mb-6 rounded-3xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
          <div className="flex items-start gap-3">
            <div className="rounded-2xl bg-amber-100 p-2">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">
                Mode baca untuk data karyawan
              </p>
              <p className="mt-1 text-sm text-amber-800">{readOnlyMessage}</p>
            </div>
          </div>
        </div>

        {notice === "unsupported-operation" && (
          <div className="mb-6 rounded-3xl border border-blue-200 bg-blue-50 p-4 text-blue-900">
            <p className="text-sm font-semibold">Operasi tidak tersedia</p>
            <p className="mt-1 text-sm text-blue-800">
              Route create dan edit dialihkan ke halaman ini karena API hanya
              mendukung lihat daftar, detail, dan hapus karyawan.
            </p>
          </div>
        )}

        {shouldShowBranchFilter && (
          <div className="mb-6">
            <EmployeeBranchFilter
              branches={branches}
              selectedBranchId={selectedBranchId}
            />
          </div>
        )}

        {errorMessage ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">Gagal memuat data karyawan</p>
            <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
                <p className="text-text-secondary text-sm">Total Karyawan</p>
                <p className="text-2xl font-bold text-foreground">
                  {totalEmployees}
                </p>
              </div>
              <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
                <p className="text-text-secondary text-sm">Karyawan Aktif</p>
                <p className="text-2xl font-bold text-green-600">
                  {activeEmployees}
                </p>
              </div>
              <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
                <p className="text-text-secondary text-sm">Karyawan Nonaktif</p>
                <p className="text-2xl font-bold text-red-600">
                  {inactiveEmployees}
                </p>
              </div>
              <div className="bg-card-bg border border-card-border p-5 rounded-3xl">
                <p className="text-text-secondary text-sm">Total Gaji Aktif</p>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(totalSalary)}
                </p>
              </div>
            </div>

            {/* Employees Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {employees.map((employee) => (
                <div
                  key={employee._id}
                  className="bg-card-bg border border-card-border rounded-4xl p-6 transition hover:shadow-lg"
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
                  <div className="bg-background p-3 rounded-2xl mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="w-4 h-4 text-text-secondary" />
                      <span className="text-sm font-medium text-text-secondary">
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
                      <Mail className="w-4 h-4 text-text-secondary" />
                      <span className="text-sm text-text-secondary truncate">
                        {employee.email}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-text-secondary" />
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
                      className="flex-1 text-center px-4 py-2 bg-background text-foreground rounded-full hover:opacity-80 transition text-sm font-medium"
                    >
                      Detail
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {employees.length === 0 && (
              <div className="text-center py-12 bg-card-bg border border-card-border rounded-xl">
                <Users className="w-16 h-16 text-text-muted mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {selectedBranchId
                    ? "Tidak ada karyawan untuk cabang ini"
                    : "Belum ada karyawan"}
                </h3>
                <p className="text-text-secondary mb-6">
                  {selectedBranchId
                    ? "Pilih cabang lain atau hapus filter untuk melihat data karyawan lain."
                    : "Data karyawan akan muncul di sini ketika tersedia dari API."}
                </p>
                {selectedBranchId && (
                  <Link
                    href="/kelola-karyawan"
                    className="inline-flex items-center justify-center rounded-full bg-background px-6 py-3 text-foreground transition hover:opacity-80"
                  >
                    Tampilkan Semua Cabang
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
