"use client";

import { Icon } from "@iconify/react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  FileText,
  MapPin,
  Tag,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import { getWarehouseById, updateWarehouse } from "@/lib/actions/warehouse";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function UpdateKelolaWarehousePage({ params }: PageProps) {
  const router = useRouter();
  const [warehouseId, setWarehouseId] = useState("");
  const [pageReady, setPageReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    nama: "",
    kode: "",
    alamat: "",
    deskripsi: "",
  });

  useEffect(() => {
    const fetchWarehouse = async () => {
      try {
        const { id } = await params;
        setWarehouseId(id);
        const response = await getWarehouseById(id);
        setFormData({
          nama: response.data.nama,
          kode: response.data.kode,
          alamat: response.data.alamat ?? "",
          deskripsi: response.data.deskripsi ?? "",
        });
        setPageReady(true);
      } catch (fetchError) {
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Gagal memuat data warehouse",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWarehouse();
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (
      !formData.nama.trim() ||
      !formData.kode.trim() ||
      !formData.alamat.trim() ||
      !formData.deskripsi.trim()
    ) {
      setError("Semua field harus diisi dengan benar");
      return;
    }

    try {
      setSubmitting(true);
      await updateWarehouse(warehouseId, {
        nama: formData.nama.trim(),
        kode: formData.kode.trim(),
        alamat: formData.alamat.trim(),
        deskripsi: formData.deskripsi.trim(),
      });

      setSuccess(true);

      setTimeout(() => {
        router.push(`/kelola-warehouse/${warehouseId}/detail`);
        router.refresh();
      }, 1500);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Gagal memperbarui warehouse",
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

  if (!pageReady) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <Link
            href="/kelola-warehouse"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Warehouse</span>
          </Link>
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">Gagal memuat warehouse</p>
            <p className="mt-1 text-sm text-red-700">
              {error || "Data warehouse tidak tersedia."}
            </p>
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
                <Warehouse className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Edit Warehouse
                </h1>
                <p className="text-text-secondary mt-1">
                  Perbarui data warehouse cabang
                </p>
              </div>
            </div>
          </div>

          {success && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-semibold text-green-900">
                  Warehouse berhasil diperbarui!
                </p>
                <p className="text-sm text-green-700">
                  Mengalihkan ke halaman detail warehouse...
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
                  htmlFor="warehouse-name"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <Warehouse className="w-4 h-4" />
                  Nama Warehouse
                </label>
                <input
                  id="warehouse-name"
                  type="text"
                  value={formData.nama}
                  onChange={(e) =>
                    setFormData({ ...formData, nama: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
                  placeholder="Contoh: Gudang 1"
                  required
                  disabled={submitting}
                />
              </div>

              <div>
                <label
                  htmlFor="warehouse-code"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <Tag className="w-4 h-4" />
                  Kode Warehouse
                </label>
                <input
                  id="warehouse-code"
                  type="text"
                  value={formData.kode}
                  onChange={(e) =>
                    setFormData({ ...formData, kode: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-foreground"
                  placeholder="Contoh: GD001"
                  required
                  disabled={submitting}
                />
              </div>

              <div>
                <label
                  htmlFor="warehouse-address"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <MapPin className="w-4 h-4" />
                  Alamat
                </label>
                <textarea
                  id="warehouse-address"
                  value={formData.alamat}
                  onChange={(e) =>
                    setFormData({ ...formData, alamat: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition resize-none text-foreground"
                  placeholder="Contoh: Jl. Raya Wonosari KM 7"
                  rows={3}
                  required
                  disabled={submitting}
                />
              </div>

              <div>
                <label
                  htmlFor="warehouse-description"
                  className="flex items-center gap-2 text-sm font-medium text-foreground mb-2"
                >
                  <FileText className="w-4 h-4" />
                  Deskripsi
                </label>
                <textarea
                  id="warehouse-description"
                  value={formData.deskripsi}
                  onChange={(e) =>
                    setFormData({ ...formData, deskripsi: e.target.value })
                  }
                  className="w-full px-4 py-3 border-1 border-card-border bg-background rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition resize-none text-foreground"
                  placeholder="Contoh: Gudang pusat untuk bahan jadi"
                  rows={3}
                  required
                  disabled={submitting}
                />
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
                    !formData.nama.trim() ||
                    !formData.kode.trim() ||
                    !formData.alamat.trim() ||
                    !formData.deskripsi.trim()
                  }
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Warehouse className="w-5 h-5" />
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
