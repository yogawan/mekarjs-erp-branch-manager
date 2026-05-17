// @/app/kelola-karyawan/page.tsx

import { ClipboardList, DollarSign, Info, Users } from "lucide-react";
import Link from "next/link";
import EmployeeBranchFilter from "@/app/kelola-karyawan/EmployeeBranchFilter";
import EmployeeGridClient from "@/app/kelola-karyawan/EmployeeGridClient";
import Sidebar from "@/components/Sidebar";
import { getEmployees } from "@/lib/actions/employee";
import { formatCurrency } from "@/lib/utils/format";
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
  const branches = Array.from(branchMap.values()).sort((a, b) =>
    a.namaCabang.localeCompare(b.namaCabang),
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
            <p className="text-gray-600 mt-1">
              Manajemen data karyawan perusahaan
            </p>
          </div>
          <Link
            href="/kelola-karyawan/presensi"
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 transition"
          >
            <ClipboardList className="w-5 h-5" />
            Absen Karyawan
          </Link>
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
              <div className="bg-background p-5 rounded-3xl border border-card-border">
                <div className="flex items-center gap-2 mb-1">
                  <Users className="w-4 h-4 text-text-secondary" />
                  <p className="text-text-secondary text-sm">Total Karyawan</p>
                </div>
                <p className="text-2xl font-bold text-foreground">
                  {totalEmployees}
                </p>
              </div>
              <div className="bg-background p-5 rounded-3xl border border-card-border">
                <p className="text-text-secondary text-sm">Karyawan Aktif</p>
                <p className="text-2xl font-bold text-green-600">
                  {activeEmployees}
                </p>
              </div>
              <div className="bg-background p-5 rounded-3xl border border-card-border">
                <p className="text-text-secondary text-sm">Karyawan Nonaktif</p>
                <p className="text-2xl font-bold text-red-600">
                  {inactiveEmployees}
                </p>
              </div>
              <div className="bg-background p-5 rounded-3xl border border-card-border">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="w-4 h-4 text-text-secondary" />
                  <p className="text-text-secondary text-sm">
                    Total Gaji Aktif
                  </p>
                </div>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(totalSalary)}
                </p>
              </div>
            </div>

            {/* Employee Grid (Client Component for Search and Filter) */}
            <EmployeeGridClient
              initialEmployees={employees}
              selectedBranchId={selectedBranchId}
            />
          </>
        )}
      </main>
    </div>
  );
}
