"use client";

import { Icon } from "@iconify/react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle,
  ChevronDown,
  ClipboardList,
  FileDown,
  Loader2,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import { getEmployees } from "@/lib/actions/employee";
import {
  createEmployeeAttendance,
  deleteEmployeeAttendance,
  getEmployeeAttendances,
} from "@/lib/actions/employeeAttendance";
import { formatDate } from "@/lib/utils/format";
import type {
  EmployeeAttendanceCreateStatus,
  EmployeeAttendanceStatus,
} from "@/types/employeeAttendance";

type AttendanceDraftStatus = EmployeeAttendanceCreateStatus | "";

type AttendanceFilterStatus =
  | EmployeeAttendanceStatus
  | "BELUM_ABSEN"
  | "SEMUA";

interface AttendanceEmployeeCard {
  _id: string;
  nama: string;
  cabangId: {
    _id: string;
    namaCabang: string;
    kodeCabang: string;
  };
  status: string;
  attendanceRecordId?: string;
  savedAttendance?: EmployeeAttendanceStatus;
  draftAttendance: AttendanceDraftStatus;
}

const ATTENDANCE_OPTIONS: Array<{
  value: EmployeeAttendanceCreateStatus;
  label: string;
}> = [
  { value: "HADIR", label: "Hadir" },
  { value: "TELAT", label: "Telat" },
  { value: "IZIN", label: "Izin" },
  { value: "SAKIT", label: "Sakit" },
  { value: "ALPHA", label: "Alpha" },
];

const FILTER_OPTIONS: Array<{
  value: AttendanceFilterStatus;
  label: string;
}> = [
  { value: "SEMUA", label: "Semua Status" },
  { value: "BELUM_ABSEN", label: "Belum Absen" },
  { value: "HADIR", label: "Hadir" },
  { value: "TELAT", label: "Telat" },
  { value: "IZIN", label: "Izin" },
  { value: "SAKIT", label: "Sakit" },
  { value: "ALPHA", label: "Alpha" },
  { value: "LIBUR", label: "Libur" },
];

function toIsoStartOfDay(dateValue: string): string {
  return new Date(`${dateValue}T00:00:00.000Z`).toISOString();
}

function toIsoEndOfDay(dateValue: string): string {
  return new Date(`${dateValue}T23:59:59.999Z`).toISOString();
}

function getDisplayAttendanceStatus(
  status: EmployeeAttendanceStatus | AttendanceDraftStatus,
): string {
  switch (status) {
    case "HADIR":
      return "Hadir";
    case "TELAT":
      return "Telat";
    case "IZIN":
      return "Izin";
    case "SAKIT":
      return "Sakit";
    case "ALPHA":
      return "Alpha";
    case "LIBUR":
      return "Libur";
    default:
      return "Belum Absen";
  }
}

function getEffectiveAttendanceStatus(
  employee: AttendanceEmployeeCard,
): EmployeeAttendanceStatus | AttendanceDraftStatus {
  return employee.savedAttendance || employee.draftAttendance;
}

function getAttendanceBadge(
  status: EmployeeAttendanceStatus | AttendanceDraftStatus,
) {
  switch (status) {
    case "HADIR":
      return "bg-green-100 text-green-800 border-green-200";
    case "TELAT":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "IZIN":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "SAKIT":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "ALPHA":
      return "bg-red-100 text-red-800 border-red-200";
    case "LIBUR":
      return "bg-slate-100 text-slate-700 border-slate-200";
    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
}

function getAttendanceIcon(
  status: EmployeeAttendanceStatus | AttendanceDraftStatus,
) {
  switch (status) {
    case "HADIR":
      return <CheckCircle className="w-4 h-4" />;
    case "TELAT":
      return <AlertCircle className="w-4 h-4" />;
    case "IZIN":
      return <ClipboardList className="w-4 h-4" />;
    case "SAKIT":
      return <AlertCircle className="w-4 h-4" />;
    case "ALPHA":
      return <XCircle className="w-4 h-4" />;
    case "LIBUR":
      return <Calendar className="w-4 h-4" />;
    default:
      return <ClipboardList className="w-4 h-4" />;
  }
}

function getErrorMessage(error: unknown, fallbackMessage: string): string {
  if (typeof error === "object" && error !== null) {
    const errorDetails = error as { message?: string };

    if (typeof errorDetails.message === "string") {
      return errorDetails.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallbackMessage;
}

function isUnauthorizedError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const errorDetails = error as { status?: number; message?: string };

  return (
    errorDetails.status === 401 ||
    errorDetails.message ===
      "Session Anda telah berakhir, silakan login kembali"
  );
}

function matchesFilter(
  employee: AttendanceEmployeeCard,
  statusFilter: AttendanceFilterStatus,
): boolean {
  const effectiveStatus = getEffectiveAttendanceStatus(employee);

  if (statusFilter === "SEMUA") {
    return true;
  }

  if (statusFilter === "BELUM_ABSEN") {
    return !effectiveStatus;
  }

  return effectiveStatus === statusFilter;
}

function getPageNumbers(currentPage: number, totalPages: number): number[] {
  const startPage = Math.max(1, currentPage - 1);
  const endPage = Math.min(totalPages, currentPage + 1);

  return Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index,
  );
}

function buildAttendanceSummary(activeEmployees: AttendanceEmployeeCard[]) {
  return activeEmployees.reduce(
    (summary, employee) => {
      const effectiveStatus = getEffectiveAttendanceStatus(employee);

      if (!effectiveStatus) {
        summary.belumAbsen += 1;
        return summary;
      }

      summary[effectiveStatus] += 1;

      return summary;
    },
    {
      HADIR: 0,
      TELAT: 0,
      IZIN: 0,
      SAKIT: 0,
      ALPHA: 0,
      LIBUR: 0,
      belumAbsen: 0,
    },
  );
}

export default function PresensiClient() {
  const router = useRouter();
  const [employees, setEmployees] = useState<AttendanceEmployeeCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [statusFilter, setStatusFilter] =
    useState<AttendanceFilterStatus>("SEMUA");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingEmployeeId, setDeletingEmployeeId] = useState<string | null>(
    null,
  );
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  useEffect(() => {
    let isCancelled = false;
    const currentReloadToken = reloadToken;

    async function fetchPresensiData() {
      setLoading(true);
      setError(null);

      try {
        const tanggalMulai = toIsoStartOfDay(selectedDate);
        const tanggalSelesai = toIsoEndOfDay(selectedDate);

        const [employeesResponse, firstAttendancePage] = await Promise.all([
          getEmployees(),
          getEmployeeAttendances({
            tanggalMulai,
            tanggalSelesai,
            page: 1,
            limit: 100,
          }),
        ]);

        const additionalAttendancePages =
          firstAttendancePage.pagination.totalPages > 1
            ? await Promise.all(
                Array.from(
                  { length: firstAttendancePage.pagination.totalPages - 1 },
                  (_, index) =>
                    getEmployeeAttendances({
                      tanggalMulai,
                      tanggalSelesai,
                      page: index + 2,
                      limit: 100,
                    }),
                ),
              )
            : [];

        const attendanceRecords = [
          ...firstAttendancePage.data,
          ...additionalAttendancePages.flatMap((pageData) => pageData.data),
        ];

        const attendanceByEmployeeId = new Map(
          attendanceRecords.map((attendanceRecord) => [
            attendanceRecord.employeeId._id,
            attendanceRecord,
          ]),
        );

        const nextEmployees = employeesResponse.data.map((employee) => {
          const attendanceRecord = attendanceByEmployeeId.get(employee._id);

          return {
            _id: employee._id,
            nama: employee.nama,
            cabangId: employee.cabangId,
            status: employee.status,
            attendanceRecordId: attendanceRecord?._id,
            savedAttendance: attendanceRecord?.status,
            draftAttendance: "" as AttendanceDraftStatus,
          };
        });

        if (!isCancelled && currentReloadToken >= 0) {
          setEmployees(nextEmployees);
        }
      } catch (fetchError) {
        if (isCancelled) {
          return;
        }

        if (isUnauthorizedError(fetchError)) {
          router.push("/");
          return;
        }

        setError(getErrorMessage(fetchError, "Gagal memuat data presensi"));
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    void fetchPresensiData();

    return () => {
      isCancelled = true;
    };
  }, [reloadToken, router, selectedDate]);

  const activeEmployees = employees.filter(
    (employee) => employee.status === "aktif",
  );
  const filteredEmployees = activeEmployees.filter((employee) =>
    matchesFilter(employee, statusFilter),
  );
  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / pageSize),
  );
  const currentPage = Math.min(page, totalPages);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const pendingEmployees = activeEmployees.filter(
    (employee) => !employee.attendanceRecordId && employee.draftAttendance,
  );
  const attendanceSummary = buildAttendanceSummary(activeEmployees);

  const handleAttendanceChange = (
    employeeId: string,
    status: AttendanceDraftStatus,
  ) => {
    setError(null);
    setSuccess(null);
    setEmployees((currentEmployees) =>
      currentEmployees.map((employee) =>
        employee._id === employeeId
          ? { ...employee, draftAttendance: status }
          : employee,
      ),
    );
  };

  const handleDeleteAttendance = async (
    employeeId: string,
    attendanceRecordId: string,
  ) => {
    const employee = employees.find(
      (currentEmployee) => currentEmployee._id === employeeId,
    );

    if (!employee) {
      return;
    }

    const confirmed = confirm(
      `Hapus absensi ${employee.nama} pada ${formatDate(selectedDate)}?`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingEmployeeId(employeeId);
    setError(null);
    setSuccess(null);

    try {
      const response = await deleteEmployeeAttendance(attendanceRecordId);
      setSuccess(response.message);
      setReloadToken((currentValue) => currentValue + 1);
    } catch (deleteError) {
      if (isUnauthorizedError(deleteError)) {
        router.push("/");
        return;
      }

      setError(getErrorMessage(deleteError, "Gagal menghapus absensi"));
    } finally {
      setDeletingEmployeeId(null);
    }
  };

  const handleSaveAttendance = async () => {
    if (pendingEmployees.length === 0) {
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    const tanggal = toIsoStartOfDay(selectedDate);
    const saveResults = await Promise.allSettled(
      pendingEmployees.map((employee) =>
        createEmployeeAttendance({
          cabangId: employee.cabangId._id,
          employeeId: employee._id,
          tanggal,
          status: employee.draftAttendance as EmployeeAttendanceCreateStatus,
        }),
      ),
    );

    const failedResults = saveResults.filter(
      (result): result is PromiseRejectedResult => result.status === "rejected",
    );
    const successCount = saveResults.length - failedResults.length;

    if (successCount > 0) {
      setSuccess(
        successCount === pendingEmployees.length
          ? `Berhasil menyimpan ${successCount} absensi`
          : `Berhasil menyimpan ${successCount} absensi. Sebagian data gagal diproses.`,
      );
      setReloadToken((currentValue) => currentValue + 1);
    }

    if (failedResults.length > 0) {
      const firstError = failedResults[0].reason;

      if (isUnauthorizedError(firstError)) {
        router.push("/");
        return;
      }

      setError(getErrorMessage(firstError, "Sebagian absensi gagal disimpan"));
    }

    setIsSubmitting(false);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();

    const activeEmployeeRows = activeEmployees.map((employee, index) => {
      const effectiveStatus = getEffectiveAttendanceStatus(employee);

      return [
        index + 1,
        employee.nama,
        employee.cabangId.namaCabang,
        getDisplayAttendanceStatus(effectiveStatus),
      ];
    });

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("Laporan Presensi Karyawan", 14, 20);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Tanggal: ${formatDate(selectedDate)}`, 14, 30);

    doc.setFontSize(10);
    doc.text(`Total Karyawan Aktif: ${activeEmployees.length}`, 14, 40);
    doc.text(`Hadir: ${attendanceSummary.HADIR}`, 14, 46);
    doc.text(`Telat: ${attendanceSummary.TELAT}`, 14, 52);
    doc.text(`Izin: ${attendanceSummary.IZIN}`, 14, 58);
    doc.text(`Sakit: ${attendanceSummary.SAKIT}`, 14, 64);
    doc.text(`Alpha: ${attendanceSummary.ALPHA}`, 14, 70);
    doc.text(`Belum Absen: ${attendanceSummary.belumAbsen}`, 14, 76);

    autoTable(doc, {
      startY: 86,
      head: [["No", "Nama Karyawan", "Cabang", "Status Kehadiran"]],
      body: activeEmployeeRows,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [59, 130, 246], fontStyle: "bold" },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      margin: { top: 86 },
    });

    const pageCount = (
      doc as unknown as {
        internal: { getNumberOfPages: () => number };
      }
    ).internal.getNumberOfPages();

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      doc.setPage(pageNumber);
      doc.setFontSize(8);
      doc.text(
        `Halaman ${pageNumber} dari ${pageCount}`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: "center" },
      );
    }

    doc.save(`Presensi_${selectedDate}.pdf`);
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <div className="flex items-center justify-center h-96">
            <Icon
              icon="eos-icons:three-dots-loading"
              className="text-primary"
              width={200}
              height={200}
            />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        <div className="mb-4">
          <button
            type="button"
            onClick={() => router.push("/kelola-karyawan")}
            className="flex items-center gap-2 text-text-secondary hover:text-foreground transition"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali ke Kelola Karyawan
          </button>
        </div>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Presensi Karyawan
            </h1>
            <p className="text-text-secondary mt-1">
              Kelola kehadiran karyawan harian
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-background border border-card-border px-4 py-2 rounded-2xl">
              <Calendar className="w-5 h-5 text-primary" />
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => {
                  setSelectedDate(event.target.value);
                  setPage(1);
                }}
                className="outline-none text-sm font-medium bg-transparent"
              />
            </div>
            <div className="flex items-center gap-2 bg-background border border-card-border px-4 py-2 rounded-2xl">
              <ClipboardList className="w-5 h-5 text-primary" />
              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as AttendanceFilterStatus);
                  setPage(1);
                }}
                className="outline-none text-sm font-medium bg-transparent"
              >
                {FILTER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 bg-background border border-card-border px-4 py-2 rounded-2xl">
              <Users className="w-5 h-5 text-primary" />
              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
                className="outline-none text-sm font-medium bg-transparent"
              >
                <option value={6}>6 / halaman</option>
                <option value={9}>9 / halaman</option>
                <option value={12}>12 / halaman</option>
              </select>
            </div>
            <button
              type="button"
              onClick={exportToPDF}
              className="flex items-center gap-2 bg-primary hover:bg-yellow-600 text-white px-4 py-2 rounded-2xl font-medium text-sm transition-all duration-200"
            >
              <FileDown className="w-5 h-5" />
              Export PDF
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            {success}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-4 mb-6">
          <div className="bg-background border border-card-border p-5 rounded-3xl">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5 text-text-secondary" />
              <p className="text-text-secondary text-sm">Total Karyawan</p>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {activeEmployees.length}
            </p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-5 rounded-3xl border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-700" />
              <p className="text-green-700 text-sm font-medium">Hadir</p>
            </div>
            <p className="text-2xl font-bold text-green-800">
              {attendanceSummary.HADIR}
            </p>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-5 rounded-3xl border border-amber-200">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-amber-700" />
              <p className="text-amber-700 text-sm font-medium">Telat</p>
            </div>
            <p className="text-2xl font-bold text-amber-800">
              {attendanceSummary.TELAT}
            </p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-3xl border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-blue-700" />
              <p className="text-blue-700 text-sm font-medium">Izin</p>
            </div>
            <p className="text-2xl font-bold text-blue-800">
              {attendanceSummary.IZIN}
            </p>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-5 rounded-3xl border border-orange-200">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-orange-700" />
              <p className="text-orange-700 text-sm font-medium">Sakit</p>
            </div>
            <p className="text-2xl font-bold text-orange-800">
              {attendanceSummary.SAKIT}
            </p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 p-5 rounded-3xl border border-red-200">
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-5 h-5 text-red-700" />
              <p className="text-red-700 text-sm font-medium">Alpha</p>
            </div>
            <p className="text-2xl font-bold text-red-800">
              {attendanceSummary.ALPHA}
            </p>
          </div>
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-5 rounded-3xl border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <ClipboardList className="w-5 h-5 text-gray-700" />
              <p className="text-gray-700 text-sm font-medium">Belum Absen</p>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {attendanceSummary.belumAbsen}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {paginatedEmployees.map((employee) => {
            const effectiveStatus = getEffectiveAttendanceStatus(employee);
            const isSavedAttendance = Boolean(employee.attendanceRecordId);
            const fieldId = `attendance-${employee._id}`;

            return (
              <div
                key={employee._id}
                className="bg-background border border-card-border rounded-3xl p-6 hover:border-primary/50 transition-all duration-300"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-3 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-foreground mb-1">
                      {employee.nama}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-text-secondary">
                      <Building2 className="w-3 h-3" />
                      <span>{employee.cabangId.namaCabang}</span>
                    </div>
                  </div>
                </div>

                {!isSavedAttendance && (
                  <div className="mb-4">
                    <label
                      htmlFor={fieldId}
                      className="block text-sm font-medium text-text-secondary mb-2"
                    >
                      Status Kehadiran
                    </label>
                    <div className="relative">
                      <select
                        id={fieldId}
                        value={employee.draftAttendance}
                        onChange={(event) =>
                          handleAttendanceChange(
                            employee._id,
                            event.target.value as AttendanceDraftStatus,
                          )
                        }
                        disabled={isSubmitting}
                        className={`w-full px-4 py-3 rounded-2xl border-2 appearance-none cursor-pointer font-medium text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-60 ${
                          employee.draftAttendance
                            ? getAttendanceBadge(employee.draftAttendance)
                            : "border-card-border bg-background text-text-muted"
                        }`}
                      >
                        <option value="">Pilih Status</option>
                        {ATTENDANCE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted pointer-events-none" />
                    </div>
                    <p className="mt-2 text-xs text-text-secondary">
                      Pilih status lalu simpan untuk membuat absensi harian.
                    </p>
                  </div>
                )}

                {effectiveStatus && (
                  <div
                    className={`flex items-center gap-2 px-4 py-3 rounded-2xl border-2 ${getAttendanceBadge(
                      effectiveStatus,
                    )}`}
                  >
                    {getAttendanceIcon(effectiveStatus)}
                    <span className="font-semibold text-sm">
                      {getDisplayAttendanceStatus(effectiveStatus)}
                    </span>
                    <span className="ml-auto text-xs opacity-75">
                      {formatDate(selectedDate)}
                    </span>
                  </div>
                )}

                {isSavedAttendance ? (
                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteAttendance(
                        employee._id,
                        employee.attendanceRecordId as string,
                      )
                    }
                    disabled={deletingEmployeeId === employee._id}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deletingEmployeeId === employee._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                    Hapus Absensi
                  </button>
                ) : employee.draftAttendance ? (
                  <p className="mt-4 text-xs text-green-700">
                    Status siap disimpan ke API.
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>

        {activeEmployees.length === 0 && (
          <div className="text-center py-12 bg-background border border-card-border rounded-3xl">
            <Users className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Belum ada karyawan aktif
            </h3>
            <p className="text-text-secondary">
              Tidak ada karyawan yang perlu diabsen
            </p>
          </div>
        )}

        {activeEmployees.length > 0 && filteredEmployees.length === 0 && (
          <div className="mt-6 text-center py-12 bg-background border border-card-border rounded-3xl">
            <ClipboardList className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Tidak ada data untuk filter ini
            </h3>
            <p className="text-text-secondary">
              Coba ubah filter status atau pilih tanggal lain.
            </p>
          </div>
        )}

        {filteredEmployees.length > 0 && (
          <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-card-border bg-background p-5 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-text-secondary">
              Menampilkan {(currentPage - 1) * pageSize + 1}-
              {Math.min(currentPage * pageSize, filteredEmployees.length)} dari{" "}
              {filteredEmployees.length} karyawan
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setPage((currentValue) => Math.max(1, currentValue - 1))
                }
                disabled={currentPage === 1}
                className="rounded-full border border-card-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
              >
                Sebelumnya
              </button>
              {getPageNumbers(currentPage, totalPages).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setPage(pageNumber)}
                  className={`h-10 w-10 rounded-full text-sm font-medium transition ${
                    pageNumber === currentPage
                      ? "bg-primary text-white"
                      : "border border-card-border text-foreground hover:bg-background"
                  }`}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  setPage((currentValue) =>
                    Math.min(totalPages, currentValue + 1),
                  )
                }
                disabled={currentPage === totalPages}
                className="rounded-full border border-card-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}

        {pendingEmployees.length > 0 && (
          <div className="fixed bottom-8 right-8 lg:right-16">
            <button
              type="button"
              onClick={handleSaveAttendance}
              disabled={isSubmitting}
              className="bg-primary hover:bg-yellow-600 text-white px-8 py-4 rounded-full shadow-2xl transition-all duration-300 font-semibold flex items-center gap-2 group disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <CheckCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
              )}
              {isSubmitting
                ? "Menyimpan..."
                : `Simpan ${pendingEmployees.length} Presensi`}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
