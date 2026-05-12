// @/app/profil-kepala-cabang/page.tsx

import {
  Building2,
  Calendar,
  CheckCircle,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  User,
  XCircle,
} from "lucide-react";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import Sidebar from "@/components/Sidebar";
import { getProfile } from "@/lib/actions/profile";
import { formatDate } from "@/lib/utils/format";

export default async function ProfilKepalaCabangPage() {
  let profile: import("@/types/profile").BranchManagerProfile | undefined;

  try {
    const response = await getProfile();
    profile = response.branchManager;
  } catch (_error) {
    redirect("/");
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
          <div className="bg-card-bg rounded-4xl p-6 border border-card-border shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-primary/10 rounded-xl">
                <User className="w-6 h-6 text-primary" />
              </div>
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
          <div className="bg-card-bg rounded-4xl p-6 border border-card-border shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-primary/10 rounded-xl">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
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
