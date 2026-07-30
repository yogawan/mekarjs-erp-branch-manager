"use client";

import { Icon } from "@iconify/react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  DollarSign,
  FileText,
  Package,
  Ruler,
  Tag,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import { getProductById, updateProduct } from "@/lib/actions/product";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function UpdateKelolaMaterialPage({ params }: PageProps) {
  const router = useRouter();
  const [productId, setProductId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    cabangId: "",
    nama: "",
    kodeSku: "",
    deskripsi: "",
    satuan: "",
    hargaJual: 0,
    aktif: true,
  });

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { id } = await params;
        setProductId(id);
        const response = await getProductById(id);
        setFormData({
          cabangId: response.data.cabangId._id,
          nama: response.data.nama,
          kodeSku: response.data.kodeSku,
          deskripsi: response.data.deskripsi,
          satuan: response.data.satuan,
          hargaJual: response.data.hargaJual,
          aktif: response.data.aktif,
        });
      } catch (fetchError) {
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Gagal memuat data material",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (
      !formData.nama ||
      !formData.kodeSku ||
      !formData.deskripsi ||
      !formData.satuan ||
      formData.hargaJual <= 0 ||
      !formData.cabangId
    ) {
      setError("Semua field harus diisi dengan benar");
      return;
    }

    try {
      setSubmitting(true);
      await updateProduct(productId, {
        cabangId: formData.cabangId,
        nama: formData.nama,
        kodeSku: formData.kodeSku,
        deskripsi: formData.deskripsi,
        satuan: formData.satuan,
        hargaJual: formData.hargaJual,
        aktif: formData.aktif,
      });

      setSuccess(true);

      setTimeout(() => {
        router.push(`/kelola-material/${productId}/detail`);
        router.refresh();
      }, 1500);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Gagal memperbarui material",
      );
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

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
        <div className="w-full max-w-3xl">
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
                <Package className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Edit Material
                </h1>
                <p className="text-text-secondary mt-1">
                  Perbarui data material stone crusher
                </p>
              </div>
            </div>
          </div>

          {success && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-semibold text-green-900">
                  Material berhasil diperbarui!
                </p>
                <p className="text-sm text-green-700">
                  Mengalihkan ke halaman detail material...
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <div>
                <p className="font-semibold text-red-900">Terjadi kesalahan</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="bg-background rounded-3xl p-6 lg:p-8 space-y-6 border border-card-border">
              <div>
                <label
                  htmlFor="field-160"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <Package className="w-4 h-4" />
                  Nama Material
                </label>
                <input
                  id="field-160"
                  type="text"
                  value={formData.nama}
                  onChange={(e) =>
                    setFormData({ ...formData, nama: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Contoh: Batu Split 1/2"
                  required
                  disabled={submitting}
                />
              </div>

              <div>
                <label
                  htmlFor="field-179"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <Tag className="w-4 h-4" />
                  Kode SKU
                </label>
                <input
                  id="field-179"
                  type="text"
                  value={formData.kodeSku}
                  onChange={(e) =>
                    setFormData({ ...formData, kodeSku: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Contoh: PSH01"
                  required
                  disabled={submitting}
                />
              </div>

              <div>
                <label
                  htmlFor="field-198"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <FileText className="w-4 h-4" />
                  Deskripsi
                </label>
                <textarea
                  id="field-198"
                  value={formData.deskripsi}
                  onChange={(e) =>
                    setFormData({ ...formData, deskripsi: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition resize-none"
                  placeholder="Contoh: Pasir halus untuk plesteran dan pasangan bata"
                  rows={3}
                  required
                  disabled={submitting}
                />
              </div>

              <div>
                <label
                  htmlFor="field-217"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <Ruler className="w-4 h-4" />
                  Satuan
                </label>
                <input
                  id="field-217"
                  type="text"
                  value={formData.satuan}
                  onChange={(e) =>
                    setFormData({ ...formData, satuan: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Contoh: M³, Kg, Ton"
                  required
                  disabled={submitting}
                />
              </div>

              <div>
                <label
                  htmlFor="field-236"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <DollarSign className="w-4 h-4" />
                  Harga Jual
                </label>
                <input
                  id="field-236"
                  type="number"
                  value={formData.hargaJual || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hargaJual: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Masukkan harga jual"
                  min="1"
                  required
                  disabled={submitting}
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="aktif"
                  checked={formData.aktif}
                  onChange={(e) =>
                    setFormData({ ...formData, aktif: e.target.checked })
                  }
                  className="w-5 h-5 text-primary border-card-border rounded focus:ring-2 focus:ring-primary"
                  disabled={submitting}
                />
                <label
                  htmlFor="aktif"
                  className="text-sm font-medium text-foreground"
                >
                  Material Aktif
                </label>
              </div>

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
                  disabled={
                    submitting ||
                    !formData.nama ||
                    !formData.kodeSku ||
                    !formData.deskripsi ||
                    !formData.satuan ||
                    formData.hargaJual <= 0 ||
                    !formData.cabangId
                  }
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Package className="w-5 h-5" />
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
}
