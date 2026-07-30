// @/kelola-pemasok-material/[id]/update/page.tsx
"use client";

import { Icon } from "@iconify/react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle,
  Mail,
  MapPin,
  Package,
  Phone,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import { getSupplierById, updateSupplier } from "@/lib/actions/supplier";
import { MATERIAL_SUPPLY_OPTIONS } from "../../materialSupplyOptions";

interface PageProps {
  params: Promise<{ id: string }>;
}

const UpdateKelolaPemasokMaterialPage = ({ params }: PageProps) => {
  const router = useRouter();
  const [supplierId, setSupplierId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [initialLoadError, setInitialLoadError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    namaPerusahaan: "",
    email: "",
    kontak: "",
    alamatPerusahaan: "",
    materialYangDiSupply: [] as string[],
    isActive: true,
  });

  const [selectedMaterial, setSelectedMaterial] = useState("");

  const normalizedCompanyName = formData.namaPerusahaan.trim();
  const availableMaterialOptions = MATERIAL_SUPPLY_OPTIONS.filter(
    (material) => !formData.materialYangDiSupply.includes(material),
  );

  const getUpdatePayload = () => ({
    namaPerusahaan: normalizedCompanyName,
    email: formData.email.trim(),
    kontak: formData.kontak.trim(),
    alamatPerusahaan: formData.alamatPerusahaan.trim(),
    materialYangDiSupply: formData.materialYangDiSupply,
    isActive: formData.isActive,
  });

  // Fetch supplier data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const resolvedParams = await params;
        setSupplierId(resolvedParams.id);

        const supplierRes = await getSupplierById(resolvedParams.id);

        // Pre-fill form with existing supplier data
        setFormData({
          namaPerusahaan: supplierRes.data.namaPerusahaan,
          email: supplierRes.data.email || "",
          kontak: supplierRes.data.kontak || "",
          alamatPerusahaan: supplierRes.data.alamatPerusahaan || "",
          materialYangDiSupply: supplierRes.data.materialYangDiSupply,
          isActive: supplierRes.data.isActive,
        });
      } catch (err) {
        setInitialLoadError(
          err instanceof Error
            ? err.message
            : "Gagal memuat data. Silakan refresh halaman.",
        );
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params]);

  const handleAddMaterial = () => {
    if (
      selectedMaterial &&
      !formData.materialYangDiSupply.includes(selectedMaterial)
    ) {
      setFormData({
        ...formData,
        materialYangDiSupply: [
          ...formData.materialYangDiSupply,
          selectedMaterial,
        ],
      });
      setSelectedMaterial("");
    }
  };

  const handleRemoveMaterial = (material: string) => {
    setFormData({
      ...formData,
      materialYangDiSupply: formData.materialYangDiSupply.filter(
        (m) => m !== material,
      ),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validation
    if (!normalizedCompanyName) {
      setError("Nama perusahaan wajib diisi");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email.trim() && !emailRegex.test(formData.email.trim())) {
      setError("Format email tidak valid");
      return;
    }

    try {
      setSubmitting(true);
      await updateSupplier(supplierId, getUpdatePayload());

      setSuccess(true);

      // Redirect after 1.5 seconds
      setTimeout(() => {
        router.push("/kelola-pemasok-material");
      }, 1500);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengupdate pemasok material",
      );
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Icon
              icon="eos-icons:three-dots-loading"
              className="text-primary mx-auto mb-4"
              width={200}
              height={200}
            />
          </div>
        </main>
      </div>
    );
  }

  if (initialLoadError) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <button
            type="button"
            onClick={() => router.push("/kelola-pemasok-material")}
            className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali
          </button>
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">Gagal memuat data pemasok</p>
            <p className="mt-1 text-sm text-red-700">{initialLoadError}</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
        <div className="w-full max-w-3xl">
          {/* Header */}
          <div className="mb-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-5 h-5" />
              Kembali
            </button>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-2xl">
                <Building2 className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Edit Pemasok Material
                </h1>
                <p className="text-text-secondary mt-1">
                  Perbarui data pemasok material
                </p>
              </div>
            </div>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-semibold text-green-900">
                  Pemasok berhasil diperbarui!
                </p>
                <p className="text-sm text-green-700">
                  Mengalihkan ke halaman daftar pemasok...
                </p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <div>
                <p className="font-semibold text-red-900">Terjadi kesalahan</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="bg-background rounded-3xl p-6 lg:p-8 space-y-6 border border-card-border">
              <div className="rounded-2xl border border-card-border bg-background p-4">
                <p className="text-sm font-medium text-foreground">
                  Nama perusahaan tetap menjadi field utama
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  Email, kontak, alamat, dan material supply dapat dikosongkan
                  jika memang belum tersedia atau perlu dihapus.
                </p>
              </div>

              {/* Company Name */}
              <div>
                <label
                  htmlFor="field-228"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <Building2 className="w-4 h-4" />
                  Nama Perusahaan
                </label>
                <input
                  id="field-228"
                  type="text"
                  value={formData.namaPerusahaan}
                  onChange={(e) =>
                    setFormData({ ...formData, namaPerusahaan: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Contoh: PT. Pasir Merapi Nusantara"
                  required
                  disabled={submitting}
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="field-247"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <Mail className="w-4 h-4" />
                  Email
                </label>
                <input
                  id="field-247"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Contoh: support@pasirmerapinusantara.com"
                  disabled={submitting}
                />
              </div>

              {/* Contact */}
              <div>
                <label
                  htmlFor="field-266"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <Phone className="w-4 h-4" />
                  Kontak
                </label>
                <input
                  id="field-266"
                  type="text"
                  value={formData.kontak}
                  onChange={(e) =>
                    setFormData({ ...formData, kontak: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Contoh: +62-813-7766-4002"
                  disabled={submitting}
                />
              </div>

              {/* Address */}
              <div>
                <label
                  htmlFor="field-285"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <MapPin className="w-4 h-4" />
                  Alamat Perusahaan
                </label>
                <textarea
                  id="field-285"
                  value={formData.alamatPerusahaan}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      alamatPerusahaan: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition resize-none"
                  placeholder="Contoh: Jl. Magelang – Yogyakarta KM 17, Sleman"
                  rows={3}
                  disabled={submitting}
                />
              </div>

              {/* Materials */}
              <div>
                <label
                  htmlFor="field-307"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <Package className="w-4 h-4" />
                  Material yang Di-Supply
                </label>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <select
                      id="field-307"
                      value={selectedMaterial}
                      onChange={(e) => setSelectedMaterial(e.target.value)}
                      className="flex-1 px-4 py-3 border-1 border-card-border bg-background rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                      disabled={
                        submitting || availableMaterialOptions.length === 0
                      }
                    >
                      <option value="">Pilih material dari daftar</option>
                      {availableMaterialOptions.map((material) => (
                        <option key={material} value={material}>
                          {material}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddMaterial}
                      className="px-6 py-3 bg-primary text-white rounded-2xl hover:bg-yellow-600 transition font-medium disabled:opacity-50"
                      disabled={submitting || !selectedMaterial}
                    >
                      Tambah
                    </button>
                  </div>
                  <p className="text-xs text-text-muted">
                    Pilih material dari dropdown untuk menambahkannya ke daftar
                    supply pemasok.
                  </p>
                  {availableMaterialOptions.length === 0 && (
                    <p className="text-xs text-green-700">
                      Semua opsi material sudah ditambahkan.
                    </p>
                  )}
                  {formData.materialYangDiSupply.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.materialYangDiSupply.map((material, index) => (
                        <div
                          // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                          key={index}
                          className="flex items-center gap-2 px-3 py-2 bg-primary/10 text-primary rounded-full"
                        >
                          <span className="text-sm font-medium">
                            {material}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveMaterial(material)}
                            className="hover:bg-primary/20 rounded-full p-0.5 transition"
                            disabled={submitting}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Active Status */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="w-5 h-5 text-primary border-card-border rounded focus:ring-2 focus:ring-primary"
                  disabled={submitting}
                />
                <label
                  htmlFor="isActive"
                  className="text-sm font-medium text-foreground"
                >
                  Status Aktif
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 px-6 py-3 border-1 border-card-border text-foreground rounded-full hover:bg-primary/5 transition font-medium"
                  disabled={submitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-primary text-white rounded-full hover:bg-yellow-600 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  disabled={submitting || !normalizedCompanyName}
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Simpan Perubahan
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
};

export default UpdateKelolaPemasokMaterialPage;
