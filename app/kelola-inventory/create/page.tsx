// @/app/kelola-inventory/create/page.tsx
"use client";

import { Icon } from "@iconify/react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  Hash,
  Package,
  TrendingDown,
  Warehouse,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import { createInventory, getInventories } from "@/lib/actions/inventory";
import { getProducts } from "@/lib/actions/product";
import { getWarehouses } from "@/lib/actions/warehouse";
import type { Inventory } from "@/types/inventory";
import type { Product } from "@/types/product";
import type { Warehouse as WarehouseData } from "@/types/warehouse";

const CreateKelolaInventoryPage = () => {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseData[]>([]);
  const [inventories, setInventories] = useState<Inventory[]>([]);

  const [formData, setFormData] = useState({
    produkId: "",
    gudangId: "",
    jumlah: 0,
    stokMinimum: 0,
  });

  const updateFormData = (updates: Partial<typeof formData>) => {
    setFormData((currentValue) => ({
      ...currentValue,
      ...updates,
    }));
    setError(null);
    setSuccess(false);
  };

  const selectedProduct = products.find(
    (product) => product._id === formData.produkId,
  );
  const selectedWarehouse = warehouses.find(
    (warehouse) => warehouse._id === formData.gudangId,
  );
  const existingCombination = inventories.find(
    (inventory) =>
      inventory.produkId._id === formData.produkId &&
      inventory.gudangId._id === formData.gudangId,
  );
  const occupiedWarehousesForProduct = formData.produkId
    ? inventories
        .filter((inventory) => inventory.produkId._id === formData.produkId)
        .map(
          (inventory) =>
            `${inventory.gudangId.nama} (${inventory.gudangId.kode})`,
        )
    : [];

  // Fetch products and warehouses
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsRes, warehousesRes, inventoriesRes] = await Promise.all([
          getProducts(),
          getWarehouses(),
          getInventories(),
        ]);
        setProducts(productsRes.data);
        setWarehouses(warehousesRes.data);
        setInventories(inventoriesRes.data);
      } catch (err) {
        setError(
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
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validation
    if (
      !formData.produkId ||
      !formData.gudangId ||
      formData.jumlah <= 0 ||
      formData.stokMinimum <= 0
    ) {
      setError("Semua field harus diisi dengan benar");
      return;
    }

    if (existingCombination) {
      setError(
        "Kombinasi produk dan gudang sudah ada, silakan pilih yang lain",
      );
      return;
    }

    try {
      setSubmitting(true);
      await createInventory({
        produkId: formData.produkId,
        gudangId: formData.gudangId,
        jumlah: formData.jumlah,
        stokMinimum: formData.stokMinimum,
      });

      setSuccess(true);

      // Redirect after 1.5 seconds
      setTimeout(() => {
        router.push("/kelola-inventory");
      }, 1500);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal membuat inventory";
      setError(message);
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
                <Package className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Tambah Inventory Baru
                </h1>
                <p className="text-text-secondary mt-1">
                  Buat inventory baru untuk produk di gudang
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
                  Inventory berhasil dibuat!
                </p>
                <p className="text-sm text-green-700">
                  Mengalihkan ke halaman daftar inventory...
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
                  Pastikan kombinasi produk dan gudang unik
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  Setiap produk hanya boleh punya satu inventory per gudang.
                  Pilih kombinasi yang belum dipakai sebelum menyimpan data.
                </p>
              </div>

              {/* Product Selection */}
              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <Package className="w-4 h-4" />
                  Produk
                </p>
                <select
                  value={formData.produkId}
                  onChange={(e) => updateFormData({ produkId: e.target.value })}
                  className="w-full px-4 py-3 bg-background border-1 border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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
                {occupiedWarehousesForProduct.length > 0 && (
                  <p className="mt-2 text-xs text-text-muted">
                    Produk ini sudah terdaftar di gudang:{" "}
                    {occupiedWarehousesForProduct.join(", ")}.
                  </p>
                )}
              </div>

              {/* Warehouse Selection */}
              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <Warehouse className="w-4 h-4" />
                  Gudang
                </p>
                <select
                  value={formData.gudangId}
                  onChange={(e) => updateFormData({ gudangId: e.target.value })}
                  className="w-full px-4 py-3 bg-background border-1 border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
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
                {selectedProduct &&
                  selectedWarehouse &&
                  existingCombination && (
                    <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                      <p className="text-sm font-medium text-amber-900">
                        Kombinasi sudah digunakan
                      </p>
                      <p className="mt-1 text-sm text-amber-800">
                        {selectedProduct.nama} di {selectedWarehouse.nama} sudah
                        terdaftar sebagai inventory. Pilih produk atau gudang
                        lain.
                      </p>
                    </div>
                  )}
                {selectedProduct &&
                  selectedWarehouse &&
                  !existingCombination && (
                    <p className="mt-2 text-xs text-green-700">
                      Kombinasi produk dan gudang ini masih tersedia.
                    </p>
                  )}
              </div>

              {/* Jumlah */}
              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <Hash className="w-4 h-4" />
                  Jumlah Stok
                </p>
                <input
                  type="number"
                  value={formData.jumlah || ""}
                  onChange={(e) =>
                    updateFormData({ jumlah: Number(e.target.value) })
                  }
                  className="w-full px-4 py-3 bg-background border-1 border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Masukkan jumlah stok"
                  min="1"
                  required
                  disabled={submitting}
                />
              </div>

              {/* Stok Minimum */}
              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-text-secondary mb-2">
                  <TrendingDown className="w-4 h-4" />
                  Stok Minimum
                </p>
                <input
                  type="number"
                  value={formData.stokMinimum || ""}
                  onChange={(e) =>
                    updateFormData({ stokMinimum: Number(e.target.value) })
                  }
                  className="w-full px-4 py-3 bg-background border-1 border-card-border text-foreground rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                  placeholder="Masukkan stok minimum"
                  min="1"
                  required
                  disabled={submitting}
                />
                <p className="text-xs text-text-muted mt-1">
                  Sistem akan memberikan peringatan jika stok mencapai batas
                  minimum
                </p>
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
                  disabled={
                    submitting ||
                    !formData.produkId ||
                    !formData.gudangId ||
                    Boolean(existingCombination) ||
                    formData.jumlah <= 0 ||
                    formData.stokMinimum <= 0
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
                      Buat Inventory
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

export default CreateKelolaInventoryPage;
