"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  FileText,
  Hash,
  Package,
  Warehouse,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import {
  getInventoryMovementById,
  updateInventoryMovement,
} from "@/lib/actions/inventoryMovement";
import { getProducts } from "@/lib/actions/product";
import { getWarehouses } from "@/lib/actions/warehouse";
import type {
  Warehouse as IMWarehouse,
  InventoryMovementCreateInput,
} from "@/types/inventoryMovement";
import type { Product as IMProduct } from "@/types/product";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function UpdatePerpindahanInventoryPage({ params }: PageProps) {
  const router = useRouter();
  const [movementId, setMovementId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);

  const [products, setProducts] = useState<IMProduct[]>([]);
  const [warehouses, setWarehouses] = useState<IMWarehouse[]>([]);

  const [formData, setFormData] = useState({
    produkId: "",
    tipe: "",
    jumlah: 0,
    gudangId: "",
    gudangAsalId: "",
    gudangTujuanId: "",
    catatan: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { id } = await params;
        setMovementId(id);

        const [movementRes, productsRes, warehousesRes] = await Promise.all([
          getInventoryMovementById(id),
          getProducts(),
          getWarehouses(),
        ]);

        const movement = movementRes.data;

        setProducts(productsRes.data);
        setWarehouses(warehousesRes.data);
        setFormData({
          produkId: movement.produkId._id,
          tipe: movement.tipe,
          jumlah: movement.jumlah,
          gudangId: movement.gudangId?._id || "",
          gudangAsalId: movement.gudangAsalId?._id || "",
          gudangTujuanId: movement.gudangTujuanId?._id || "",
          catatan: movement.catatan || "",
        });
        setReady(true);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Gagal memuat data perpindahan inventory",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!formData.produkId || !formData.tipe || formData.jumlah <= 0) {
      setError("Produk, tipe, dan jumlah harus diisi dengan benar");
      return;
    }

    if (formData.tipe === "TRANSFER") {
      if (!formData.gudangAsalId || !formData.gudangTujuanId) {
        setError("Gudang asal dan tujuan harus diisi untuk tipe TRANSFER");
        return;
      }
      if (formData.gudangAsalId === formData.gudangTujuanId) {
        setError("Gudang asal dan tujuan tidak boleh sama");
        return;
      }
    } else if (!formData.gudangId) {
      setError("Gudang harus diisi untuk tipe MASUK/KELUAR");
      return;
    }

    try {
      setSubmitting(true);

      let submitData: InventoryMovementCreateInput;

      if (formData.tipe === "TRANSFER") {
        submitData = {
          produkId: formData.produkId,
          tipe: "TRANSFER",
          jumlah: formData.jumlah,
          gudangAsalId: formData.gudangAsalId,
          gudangTujuanId: formData.gudangTujuanId,
          catatan: formData.catatan || undefined,
        };
      } else {
        submitData = {
          produkId: formData.produkId,
          tipe: formData.tipe as "MASUK" | "KELUAR",
          jumlah: formData.jumlah,
          gudangId: formData.gudangId,
          catatan: formData.catatan || undefined,
        };
      }

      await updateInventoryMovement(movementId, submitData);
      setSuccess(true);

      setTimeout(() => {
        router.push(`/lacak-perpindahan-inventory/${movementId}/detail`);
        router.refresh();
      }, 1500);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui perpindahan inventory",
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
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-primary"></div>
            <p className="mt-4 text-text-secondary">Memuat data...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <button
            type="button"
            onClick={() => router.back()}
            className="mb-4 flex items-center gap-2 text-text-secondary transition hover:text-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
            Kembali
          </button>
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">
              Gagal memuat data perpindahan inventory
            </p>
            <p className="mt-1 text-sm text-red-700">
              {error || "Data perpindahan inventory tidak tersedia."}
            </p>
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
              <div className="rounded-2xl bg-primary/20 p-3">
                <ArrowRight className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Edit Perpindahan Barang
                </h1>
                <p className="mt-1 text-text-secondary">
                  Perbarui data perpindahan inventory antar gudang
                </p>
              </div>
            </div>
          </div>

          {success && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-primary bg-primary/20 p-4 shadow-sm">
              <CheckCircle className="h-6 w-6 text-primary" />
              <div>
                <p className="font-semibold text-foreground">
                  Perpindahan berhasil diperbarui!
                </p>
                <p className="text-sm text-text-secondary">
                  Mengalihkan ke halaman detail perpindahan...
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
                  htmlFor="movement-product"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <Package className="h-4 w-4 text-primary" />
                  Produk
                </label>
                <select
                  id="movement-product"
                  value={formData.produkId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      produkId: e.target.value,
                    })
                  }
                  className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                  disabled={submitting}
                >
                  <option value="">Pilih Produk</option>
                  {products.map((product) => (
                    <option key={product._id} value={product._id}>
                      {product.nama} ({product.kodeSku})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="movement-type"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <ArrowRight className="h-4 w-4 text-primary" />
                  Tipe Perpindahan
                </label>
                <select
                  id="movement-type"
                  value={formData.tipe}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      tipe: e.target.value,
                      gudangId: "",
                      gudangAsalId: "",
                      gudangTujuanId: "",
                    })
                  }
                  className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                  disabled={submitting}
                >
                  <option value="">Pilih Tipe</option>
                  <option value="MASUK">Masuk</option>
                  <option value="KELUAR">Keluar</option>
                  <option value="TRANSFER">Transfer</option>
                </select>
                <p className="mt-1 text-xs text-text-muted">
                  {formData.tipe === "MASUK" && "Barang masuk ke gudang"}
                  {formData.tipe === "KELUAR" && "Barang keluar dari gudang"}
                  {formData.tipe === "TRANSFER" &&
                    "Perpindahan barang antar gudang"}
                </p>
              </div>

              {formData.tipe && formData.tipe !== "TRANSFER" && (
                <div>
                  <label
                    htmlFor="movement-warehouse"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <Warehouse className="h-4 w-4 text-primary" />
                    Gudang
                  </label>
                  <select
                    id="movement-warehouse"
                    value={formData.gudangId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        gudangId: e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                    disabled={submitting}
                  >
                    <option value="">Pilih Gudang</option>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse._id} value={warehouse._id}>
                        {warehouse.nama} ({warehouse.kode})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formData.tipe === "TRANSFER" && (
                <>
                  <div>
                    <label
                      htmlFor="movement-source-warehouse"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                    >
                      <Warehouse className="h-4 w-4 text-primary" />
                      Gudang Asal
                    </label>
                    <select
                      id="movement-source-warehouse"
                      value={formData.gudangAsalId}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          gudangAsalId: e.target.value,
                        })
                      }
                      className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                      disabled={submitting}
                    >
                      <option value="">Pilih Gudang Asal</option>
                      {warehouses.map((warehouse) => (
                        <option key={warehouse._id} value={warehouse._id}>
                          {warehouse.nama} ({warehouse.kode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="movement-destination-warehouse"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                    >
                      <Warehouse className="h-4 w-4 text-primary" />
                      Gudang Tujuan
                    </label>
                    <select
                      id="movement-destination-warehouse"
                      value={formData.gudangTujuanId}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          gudangTujuanId: e.target.value,
                        })
                      }
                      className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                      disabled={submitting}
                    >
                      <option value="">Pilih Gudang Tujuan</option>
                      {warehouses.map((warehouse) => (
                        <option key={warehouse._id} value={warehouse._id}>
                          {warehouse.nama} ({warehouse.kode})
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="movement-quantity"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <Hash className="h-4 w-4 text-primary" />
                  Jumlah
                </label>
                <input
                  id="movement-quantity"
                  type="number"
                  value={formData.jumlah || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      jumlah: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Masukkan jumlah"
                  min="1"
                  required
                  disabled={submitting}
                />
              </div>

              <div>
                <label
                  htmlFor="movement-note"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <FileText className="h-4 w-4 text-primary" />
                  Catatan (Opsional)
                </label>
                <textarea
                  id="movement-note"
                  value={formData.catatan}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      catatan: e.target.value,
                    })
                  }
                  className="w-full resize-none rounded-2xl border-1 border-card-border bg-background px-4 py-3 text-foreground transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={3}
                  placeholder="Tambahkan catatan jika diperlukan"
                  disabled={submitting}
                />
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
                    !formData.produkId ||
                    !formData.tipe ||
                    formData.jumlah <= 0
                  }
                >
                  {submitting ? (
                    <>
                      <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-white"></div>
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <ArrowRight className="h-5 w-5" />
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
