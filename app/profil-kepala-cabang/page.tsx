// @/app/profil-kepala-cabang/page.tsx

import {
  AlertTriangle,
  Calendar,
  CheckCircle,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/atoms/LogoutButton";
import Sidebar from "@/components/organisms/Sidebar";
import { getProfile, ProfileActionError } from "@/lib/actions/profile";
import { formatDate } from "@/lib/utils/format";

function getProfileErrorContent(error: unknown) {
  if (error instanceof ProfileActionError) {
    if (error.status === 403) {
      return {
        title: "Akses Ditolak",
        description:
          "Halaman ini khusus untuk kepala cabang. Silakan gunakan akun dengan role yang sesuai.",
      };
    }

    if (error.status === 404) {
      return {
        title: "Profil Tidak Ditemukan",
        description:
          "Data profil Anda tidak ditemukan. Silakan logout dan login kembali atau hubungi administrator.",
      };
    }

    if (error.status === 405) {
      return {
        title: "Permintaan Tidak Didukung",
        description: error.message,
      };
    }

    if (error.status >= 500) {
      return {
        title: "Server Sedang Bermasalah",
        description: error.message,
      };
    }

    return {
      title: "Gagal Memuat Profil",
      description: error.message,
    };
  }

  return {
    title: "Terjadi Kesalahan",
    description:
      error instanceof Error
        ? error.message
        : "Gagal memuat profil kepala cabang",
  };
}

export default async function ProfilKepalaCabangPage() {
  let profile: import("@/types/profile").BranchManagerProfile | undefined;
  let errorState:
    | {
        title: string;
        description: string;
      }
    | undefined;

  try {
    const response = await getProfile();
    profile = response.branchManager;
  } catch (error) {
    if (error instanceof ProfileActionError && error.status === 401) {
      redirect("/");
    }

    errorState = getProfileErrorContent(error);
  }

  if (!profile) {
    const resolvedErrorState = errorState || {
      title: "Profil Tidak Tersedia",
      description: "Data profil kepala cabang belum tersedia saat ini.",
    };

    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground">
              Profil Kepala Cabang
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi akun dan cabang yang Anda kelola
            </p>
          </div>

          <div className="max-w-2xl bg-background rounded-4xl p-6 border border-card-border">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-50 rounded-2xl border border-red-200">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-foreground">
                  {resolvedErrorState.title}
                </h2>
                <p className="text-text-secondary mt-2">
                  {resolvedErrorState.description}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/profil-kepala-cabang"
                    className="inline-flex items-center justify-center px-5 py-3 rounded-full bg-primary text-black hover:bg-primary/90 transition font-medium"
                  >
                    Coba Lagi
                  </Link>
                  <LogoutButton />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Profil Kepala Cabang
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi akun dan cabang yang Anda kelola
            </p>
          </div>
          <LogoutButton />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal Information Card */}
          <div className="bg-background rounded-4xl p-6 border border-card-border">
            <div className="flex items-center gap-3 mb-6">
              <Image
                src="/Karyawan Aktif.png"
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 object-contain"
              />
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Informasi Pribadi
                </h2>
                <p className="text-sm text-text-secondary">
                  Data kepala cabang
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label
                  htmlFor="field-66"
                  className="text-sm font-medium text-text-secondary block mb-1"
                >
                  Nama Lengkap
                </label>
                <p className="text-base font-semibold text-foreground">
                  {profile.nama}
                </p>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="field-76"
                  className="text-sm font-medium text-text-secondary block mb-1"
                >
                  Email
                </label>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-text-muted" />
                  <p className="text-base text-foreground">{profile.email}</p>
                </div>
              </div>

              {/* Status */}
              <div>
                <label
                  htmlFor="field-87"
                  className="text-sm font-medium text-text-secondary block mb-1"
                >
                  Status Akun
                </label>
                <div className="flex items-center gap-2">
                  {profile.isActive ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-base font-semibold text-green-600">
                        Aktif
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-red-600" />
                      <span className="text-base font-semibold text-red-600">
                        Nonaktif
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Created Date */}
              <div>
                <label
                  htmlFor="field-111"
                  className="text-sm font-medium text-text-secondary block mb-1"
                >
                  Tanggal Bergabung
                </label>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-text-muted" />
                  <p className="text-base text-foreground">
                    {formatDate(profile.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Branch Information Card */}
          <div className="bg-background rounded-4xl p-6 border border-card-border">
            <div className="flex items-center gap-3 mb-6">
              <Image
                src="/Lokasi Berbeda.png"
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 object-contain"
              />
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Informasi Cabang
                </h2>
                <p className="text-sm text-text-secondary">
                  Cabang yang Anda kelola
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Branch Name */}
              <div>
                <label
                  htmlFor="field-143"
                  className="text-sm font-medium text-text-secondary block mb-1"
                >
                  Nama Cabang
                </label>
                <p className="text-base font-semibold text-foreground">
                  {profile.cabangId.namaCabang}
                </p>
              </div>

              {/* Branch Code */}
              <div>
                <label
                  htmlFor="field-153"
                  className="text-sm font-medium text-text-secondary block mb-1"
                >
                  Kode Cabang
                </label>
                <span className="inline-block px-3 py-1 bg-primary/20 text-foreground rounded-full text-sm font-medium">
                  {profile.cabangId.kodeCabang}
                </span>
              </div>

              {/* Address */}
              <div>
                <label
                  htmlFor="field-163"
                  className="text-sm font-medium text-text-secondary block mb-1"
                >
                  Alamat
                </label>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-text-muted mt-0.5 shrink-0" />
                  <p className="text-base text-foreground">
                    {profile.cabangId.alamat}
                  </p>
                </div>
              </div>

              {/* Contact */}
              <div>
                <label
                  htmlFor="field-176"
                  className="text-sm font-medium text-text-secondary block mb-1"
                >
                  Kontak
                </label>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-text-muted" />
                  <p className="text-base text-foreground">
                    {profile.cabangId.kontak}
                  </p>
                </div>
              </div>

              {/* Google Maps Link */}
              <div>
                <label
                  htmlFor="field-189"
                  className="text-sm font-medium text-text-secondary block mb-1"
                >
                  Lokasi Maps
                </label>
                <a
                  href={profile.cabangId.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-medium transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Buka di Google Maps
                </a>
              </div>

              {/* Branch Status */}
              <div>
                <label
                  htmlFor="field-205"
                  className="text-sm font-medium text-text-secondary block mb-1"
                >
                  Status Cabang
                </label>
                <div className="flex items-center gap-2">
                  {profile.cabangId.isActive ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-base font-semibold text-green-600">
                        Aktif
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-red-600" />
                      <span className="text-base font-semibold text-red-600">
                        Nonaktif
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-6 bg-primary/10 border border-primary/30 rounded-3xl p-4">
          <p className="text-sm text-foreground">
            <strong>Catatan:</strong> Jika ada perubahan data yang diperlukan,
            silakan hubungi administrator sistem.
          </p>
        </div>
      </main>
    </div>
  );
}
