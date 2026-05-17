// @/app/kelola-material/[id]/detail/page.tsx
"use client";
import { Icon } from "@iconify/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle,
  DollarSign,
  FileText,
  Info,
  Package,
  Ruler,
  Tag,
  Trash2,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { deleteProduct, getProductById } from "@/lib/actions/product";
import type { Product } from "@/types/product";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function DetailKelolaMaterialPage({ params }: PageProps) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { id } = await params;
        const response = await getProductById(id);
        setProduct(response.data);
      } catch (error) {
        setPageError(
          error instanceof Error
            ? error.message
            : "Gagal memuat detail material",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [params]);

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleDelete = async () => {
    if (!product) return;

    try {
      setDeleting(true);
      setDeleteError(null);
      await deleteProduct(product._id);
      router.push("/kelola-material");
    } catch (error: unknown) {
      setDeleteError(
        error instanceof Error ? error.message : "Gagal menghapus produk",
      );
      setDeleting(false);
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

  if (pageError || !product) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <Link
            href="/kelola-material"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Material</span>
          </Link>
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">
              Gagal memuat detail material
            </p>
            <p className="mt-1 text-sm text-red-700">
              {pageError || "Data material tidak tersedia."}
            </p>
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
        <div className="mb-6">
          <Link
            href="/kelola-material"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Material</span>
          </Link>
          <h1 className="text-3xl font-bold text-foreground">
            Detail Material
          </h1>
          <p className="text-text-secondary mt-1">
            Informasi lengkap material stone crusher
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Product Info Card */}
            <div className="bg-background rounded-3xl p-6 border border-card-border">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Informasi Material
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-text-secondary">Nama Material</p>
                  <p className="text-lg font-semibold text-foreground mt-1">
                    {product.nama}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-text-secondary">Kode SKU</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Tag className="w-4 h-4 text-text-muted" />
                      <p className="text-sm font-medium text-foreground">
                        {product.kodeSku}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary">Satuan</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Ruler className="w-4 h-4 text-text-muted" />
                      <p className="text-sm font-medium text-foreground">
                        {product.satuan}
                      </p>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Deskripsi</p>
                  <div className="flex items-start gap-2 mt-1">
                    <FileText className="w-4 h-4 text-text-muted mt-0.5" />
                    <p className="text-sm text-foreground">
                      {product.deskripsi}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Status</p>
                  <div className="mt-1">
                    {product.aktif ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary/5 text-text-muted rounded-full text-sm font-medium">
                        <XCircle className="w-3.5 h-3.5" />
                        Tidak Aktif
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Branch Info Card */}
            <div className="bg-background rounded-3xl p-6 border border-card-border">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">
                  Informasi Cabang
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-text-secondary">Nama Cabang</p>
                  <p className="text-base font-medium text-foreground mt-1">
                    {product.cabangId.namaCabang}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Kode Cabang</p>
                  <p className="text-sm text-foreground mt-1">
                    {product.cabangId.kodeCabang}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Alamat</p>
                  <p className="text-sm text-foreground mt-1">
                    {product.cabangId.alamat}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            {/* Price Card */}
            <div className="bg-gradient-to-br from-primary to-yellow-600 rounded-3xl p-6 text-white">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5" />
                <h2 className="text-lg font-semibold">Harga Jual</h2>
              </div>
              <p className="text-3xl font-bold">
                {formatCurrency(product.hargaJual)}
              </p>
              <p className="text-yellow-100 text-sm mt-1">
                per {product.satuan}
              </p>
            </div>

            {/* Timeline Card */}
            <div className="bg-background rounded-3xl p-6 border border-card-border">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Timeline
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-wide">
                    Dibuat
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {formatDate(product.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase tracking-wide">
                    Terakhir Diperbarui
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {formatDate(product.updatedAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
                <div className="flex items-start gap-3">
                  <div className="rounded-2xl bg-amber-100 p-2">
                    <Info className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      Material tidak dapat diperbarui
                    </p>
                    <p className="mt-1 text-sm text-amber-800">
                      API saat ini hanya mendukung lihat detail, tambah material
                      baru, dan hapus material yang ada.
                    </p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="w-full px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition font-medium flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Hapus Material
              </button>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background border border-card-border rounded-3xl w-full max-w-md p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-red-100 rounded-full">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-foreground">
                  Konfirmasi Hapus
                </h2>
              </div>
              <p className="text-text-secondary mb-6">
                Apakah Anda yakin ingin menghapus material{" "}
                <span className="font-semibold">{product?.nama}</span>? Tindakan
                ini tidak dapat dibatalkan.
              </p>
              {deleteError && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-red-900">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <p className="text-sm text-red-700">{deleteError}</p>
                </div>
              )}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeleteError(null);
                  }}
                  className="flex-1 px-4 py-3 border-1 border-card-border text-foreground rounded-full hover:bg-primary/5 transition font-medium"
                  disabled={deleting}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Menghapus...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      Hapus
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
