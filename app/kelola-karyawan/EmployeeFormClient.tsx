"use client";

import { Icon } from "@iconify/react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle,
  DollarSign,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import {
  createEmployee,
  getEmployeeById,
  getEmployees,
  updateEmployee,
} from "@/lib/actions/employee";
import { getProfile } from "@/lib/actions/profile";
import type {
  Employee,
  EmployeeBranch,
  EmployeeMutationInput,
  EmployeeStatus,
} from "@/types/employee";
import type { BranchManagerProfile } from "@/types/profile";

type EmployeeFormMode = "create" | "update";

interface EmployeeFormClientProps {
  mode: EmployeeFormMode;
  employeeId?: string;
  preferredBranchId?: string;
}

interface EmployeeFormState {
  cabangId: string;
  nama: string;
  email: string;
  telepon: string;
  alamat: string;
  gaji: number;
  tanggalMasuk: string;
  status: EmployeeStatus;
}

const defaultFormState: EmployeeFormState = {
  cabangId: "",
  nama: "",
  email: "",
  telepon: "",
  alamat: "",
  gaji: 0,
  tanggalMasuk: "",
  status: "aktif",
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function toDateInputValue(dateValue?: string) {
  if (!dateValue) {
    return "";
  }

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toISOString().split("T")[0] || "";
}

function toApiDateValue(dateValue: string) {
  return new Date(`${dateValue}T00:00:00.000Z`).toISOString();
}

function buildBranchOptions(
  employees: Employee[],
  profileBranch?: BranchManagerProfile["cabangId"],
  currentEmployee?: Employee,
) {
  const branchMap = new Map<string, EmployeeBranch>();

  if (profileBranch) {
    branchMap.set(profileBranch._id, {
      _id: profileBranch._id,
      namaCabang: profileBranch.namaCabang,
      kodeCabang: profileBranch.kodeCabang,
      alamat: profileBranch.alamat,
    });
  }

  for (const employee of employees) {
    branchMap.set(employee.cabangId._id, employee.cabangId);
  }

  if (currentEmployee) {
    branchMap.set(currentEmployee.cabangId._id, currentEmployee.cabangId);
  }

  return Array.from(branchMap.values()).sort((a, b) =>
    a.namaCabang.localeCompare(b.namaCabang),
  );
}

async function loadBranchOptions(currentEmployee?: Employee) {
  const [profileResult, employeesResult] = await Promise.allSettled([
    getProfile(),
    getEmployees(),
  ]);

  const profileBranch =
    profileResult.status === "fulfilled"
      ? profileResult.value.branchManager.cabangId
      : undefined;
  const employeeList =
    employeesResult.status === "fulfilled" ? employeesResult.value.data : [];

  const branches = buildBranchOptions(
    employeeList,
    profileBranch,
    currentEmployee,
  );

  if (branches.length > 0) {
    return branches;
  }

  if (profileResult.status === "rejected") {
    throw profileResult.reason;
  }

  if (employeesResult.status === "rejected") {
    throw employeesResult.reason;
  }

  throw new Error("Data cabang tidak tersedia untuk form karyawan");
}

function toEmployeePayload(formData: EmployeeFormState): EmployeeMutationInput {
  return {
    cabangId: formData.cabangId,
    nama: formData.nama,
    email: formData.email,
    telepon: formData.telepon,
    alamat: formData.alamat,
    gaji: formData.gaji,
    tanggalMasuk: toApiDateValue(formData.tanggalMasuk),
    status: formData.status,
  };
}

export default function EmployeeFormClient({
  mode,
  employeeId,
  preferredBranchId,
}: EmployeeFormClientProps) {
  const router = useRouter();
  const isCreateMode = mode === "create";
  const [branches, setBranches] = useState<EmployeeBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<EmployeeFormState>(defaultFormState);

  useEffect(() => {
    const fetchInitialData = async () => {
      if (!isCreateMode && !employeeId) {
        setError("ID karyawan tidak valid");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        if (isCreateMode) {
          const branchOptions = await loadBranchOptions();
          const matchedPreferredBranch = preferredBranchId
            ? branchOptions.find((branch) => branch._id === preferredBranchId)
            : undefined;

          setBranches(branchOptions);
          setFormData((current) => ({
            ...current,
            cabangId:
              matchedPreferredBranch?._id ||
              branchOptions[0]?._id ||
              current.cabangId,
          }));
        } else {
          const employeeResponse = await getEmployeeById(employeeId as string);
          const currentEmployee = employeeResponse.data;
          const branchOptions = await loadBranchOptions(currentEmployee);

          setBranches(branchOptions);
          setFormData({
            cabangId: currentEmployee.cabangId._id,
            nama: currentEmployee.nama,
            email: currentEmployee.email,
            telepon: currentEmployee.telepon,
            alamat: currentEmployee.alamat,
            gaji: currentEmployee.gaji,
            tanggalMasuk: toDateInputValue(currentEmployee.tanggalMasuk),
            status: currentEmployee.status,
          });
        }
      } catch (fetchError) {
        setError(
          getErrorMessage(
            fetchError,
            isCreateMode
              ? "Gagal memuat form tambah karyawan"
              : "Gagal memuat form edit karyawan",
          ),
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [employeeId, isCreateMode, preferredBranchId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    if (
      !formData.cabangId ||
      !formData.nama.trim() ||
      !formData.email.trim() ||
      !formData.telepon.trim() ||
      !formData.alamat.trim() ||
      formData.gaji <= 0 ||
      !formData.tanggalMasuk ||
      !formData.status
    ) {
      setError("Semua field harus diisi dengan benar");
      return;
    }

    try {
      setSubmitting(true);

      const payload = toEmployeePayload(formData);

      if (isCreateMode) {
        await createEmployee(payload);
      } else {
        await updateEmployee(employeeId as string, payload);
      }

      setSuccess(true);

      setTimeout(() => {
        if (isCreateMode) {
          router.push("/kelola-karyawan");
        } else {
          router.push(`/kelola-karyawan/${employeeId}/detail`);
        }

        router.refresh();
      }, 1500);
    } catch (submitError) {
      setError(
        getErrorMessage(
          submitError,
          isCreateMode
            ? "Gagal membuat karyawan"
            : "Gagal memperbarui karyawan",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 flex min-h-screen items-center justify-center p-4 lg:p-8">
          <div className="text-center">
            <Icon
              icon="eos-icons:three-dots-loading"
              className="mx-auto mb-4 text-primary"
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
      <main className="flex-1 lg:ml-64 flex min-h-screen flex-col items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-3xl">
          <div className="mb-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="mb-4 flex items-center gap-2 text-text-secondary transition hover:text-foreground"
            >
              <ArrowLeft className="h-5 w-5" />
              Kembali
            </button>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-primary/10 p-3">
                <User className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  {isCreateMode ? "Tambah Karyawan Baru" : "Edit Karyawan"}
                </h1>
                <p className="mt-1 text-text-secondary">
                  {isCreateMode
                    ? "Buat data karyawan baru untuk cabang yang dikelola"
                    : "Perbarui data karyawan yang sudah terdaftar"}
                </p>
              </div>
            </div>
          </div>

          {success && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 shadow-sm">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <div>
                <p className="font-semibold text-green-900">
                  {isCreateMode
                    ? "Karyawan berhasil dibuat!"
                    : "Karyawan berhasil diperbarui!"}
                </p>
                <p className="text-sm text-green-700">
                  {isCreateMode
                    ? "Mengalihkan ke halaman daftar karyawan..."
                    : "Mengalihkan ke halaman detail karyawan..."}
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm">
              <AlertCircle className="h-6 w-6 text-red-600" />
              <div>
                <p className="font-semibold text-red-900">Terjadi kesalahan</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="space-y-6 rounded-3xl border border-card-border bg-background p-6 lg:p-8">
              <div>
                <label
                  htmlFor="employee-branch"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <Building2 className="h-4 w-4" />
                  Cabang
                </label>
                <select
                  id="employee-branch"
                  value={formData.cabangId}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      cabangId: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                  disabled={submitting || branches.length === 0}
                >
                  <option value="">Pilih Cabang</option>
                  {branches.map((branch) => (
                    <option key={branch._id} value={branch._id}>
                      {branch.namaCabang} ({branch.kodeCabang})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="employee-name"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <User className="h-4 w-4" />
                  Nama Lengkap
                </label>
                <input
                  id="employee-name"
                  type="text"
                  value={formData.nama}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      nama: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Contoh: Budi Santoso"
                  required
                  disabled={submitting}
                />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="employee-email"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <Mail className="h-4 w-4" />
                    Email
                  </label>
                  <input
                    id="employee-email"
                    type="email"
                    value={formData.email}
                    onChange={(event) =>
                      setFormData((current) => ({
                        ...current,
                        email: event.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="nama@perusahaan.com"
                    required
                    disabled={submitting}
                  />
                </div>

                <div>
                  <label
                    htmlFor="employee-phone"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <Phone className="h-4 w-4" />
                    Telepon
                  </label>
                  <input
                    id="employee-phone"
                    type="tel"
                    value={formData.telepon}
                    onChange={(event) =>
                      setFormData((current) => ({
                        ...current,
                        telepon: event.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Contoh: 081234567890"
                    required
                    disabled={submitting}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="employee-address"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <MapPin className="h-4 w-4" />
                  Alamat
                </label>
                <textarea
                  id="employee-address"
                  value={formData.alamat}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      alamat: event.target.value,
                    }))
                  }
                  className="w-full resize-none rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Contoh: Jl. Kebon Jeruk No. 10, Jakarta"
                  rows={3}
                  required
                  disabled={submitting}
                />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="employee-salary"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <DollarSign className="h-4 w-4" />
                    Gaji
                  </label>
                  <input
                    id="employee-salary"
                    type="number"
                    value={formData.gaji || ""}
                    onChange={(event) =>
                      setFormData((current) => ({
                        ...current,
                        gaji: Number(event.target.value),
                      }))
                    }
                    className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Masukkan gaji karyawan"
                    min="1"
                    required
                    disabled={submitting}
                  />
                </div>

                <div>
                  <label
                    htmlFor="employee-join-date"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <Calendar className="h-4 w-4" />
                    Tanggal Masuk
                  </label>
                  <input
                    id="employee-join-date"
                    type="date"
                    value={formData.tanggalMasuk}
                    onChange={(event) =>
                      setFormData((current) => ({
                        ...current,
                        tanggalMasuk: event.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                    disabled={submitting}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="employee-status"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <CheckCircle className="h-4 w-4" />
                  Status
                </label>
                <select
                  id="employee-status"
                  value={formData.status}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      status: event.target.value as EmployeeStatus,
                    }))
                  }
                  className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                  disabled={submitting}
                >
                  <option value="aktif">Aktif</option>
                  <option value="nonaktif">Nonaktif</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 rounded-full border-1 border-card-border px-6 py-3 font-medium text-foreground transition hover:bg-primary/5"
                  disabled={submitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-white transition hover:bg-yellow-600 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={
                    submitting ||
                    !formData.cabangId ||
                    !formData.nama.trim() ||
                    !formData.email.trim() ||
                    !formData.telepon.trim() ||
                    !formData.alamat.trim() ||
                    formData.gaji <= 0 ||
                    !formData.tanggalMasuk
                  }
                >
                  {submitting ? (
                    <>
                      <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-white"></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="h-5 w-5" />
                      {isCreateMode ? "Buat Karyawan" : "Simpan Perubahan"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
