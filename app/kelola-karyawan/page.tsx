// @/app/kelola-karyawan/page.tsx

import { ClipboardList, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import EmployeeBranchFilter from "@/app/kelola-karyawan/EmployeeBranchFilter";
import EmployeeGridClient from "@/app/kelola-karyawan/EmployeeGridClient";
import Sidebar from "@/components/organisms/Sidebar";
import { getEmployees } from "@/lib/actions/employee";
import { formatCurrency } from "@/lib/utils/format";
import type { Employee } from "@/types/employee";

interface PageProps {
  searchParams?: Promise<{
    cabangId?: string;
  }>;
}

export default async function KelolaKaryawanPage({ searchParams }: PageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const selectedBranchId = resolvedSearchParams?.cabangId ?? "";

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
  const createHref = selectedBranchId
    ? `/kelola-karyawan/create?cabangId=${encodeURIComponent(selectedBranchId)}`
    : "/kelola-karyawan/create";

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
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Kelola Karyawan
            </h1>
            <p className="text-gray-600 mt-1">
              Manajemen data karyawan perusahaan
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={createHref}
              className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-white transition hover:bg-yellow-600"
            >
              <Plus className="h-5 w-5" />
              Tambah Karyawan
            </Link>
            <Link
              href="/kelola-karyawan/presensi"
              className="flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
            >
              <ClipboardList className="w-5 h-5" />
              Absen Karyawan
            </Link>
          </div>
        </div>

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
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">Total Karyawan</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    {totalEmployees}
                  </p>
                </div>
                <Image
                  src="/Total Karyawan.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">Karyawan Aktif</p>
                  <p className="mt-1 text-2xl font-bold text-green-600">
                    {activeEmployees}
                  </p>
                </div>
                <Image
                  src="/Karyawan Aktif.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">
                    Karyawan Nonaktif
                  </p>
                  <p className="mt-1 text-2xl font-bold text-red-600">
                    {inactiveEmployees}
                  </p>
                </div>
                <Image
                  src="/Karyawan Nonaktif.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">
                    Total Gaji Aktif
                  </p>
                  <p className="mt-1 text-2xl font-bold text-blue-600">
                    {formatCurrency(totalSalary)}
                  </p>
                </div>
                <Image
                  src="/Total Pengeluaran.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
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
