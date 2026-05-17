import { Building2, DollarSign, Package, Tag } from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils/format";
import type { Product } from "@/types/product";

interface ProductListProps {
  products: Product[];
}

export default function ProductList({ products }: ProductListProps) {
  return (
    <>
      {/* Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {products.map((product) => (
          <div
            key={product._id}
            className="bg-background border border-card-border rounded-3xl p-6 transition hover:border-primary/50"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Package className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">
                    {product.nama}
                  </h3>
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                      product.aktif
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {product.aktif ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
              </div>
            </div>

            {/* SKU */}
            <div className="flex items-center gap-2 mb-4">
              <Tag className="w-4 h-4 text-text-secondary" />
              <span className="text-sm font-medium text-foreground">
                SKU: {product.kodeSku}
              </span>
            </div>

            {/* Branch Info */}
            <div className="bg-primary/5 p-3 rounded-2xl mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 text-text-secondary" />
                <span className="text-sm font-medium text-foreground">
                  Cabang
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">
                {product.cabangId.namaCabang}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                {product.cabangId.kodeCabang}
              </p>
            </div>

            {/* Description */}
            <div className="mb-4">
              <p className="text-sm text-text-secondary line-clamp-2">
                {product.deskripsi}
              </p>
            </div>

            {/* Price & Unit */}
            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">Satuan</span>
                <span className="text-sm font-semibold text-foreground">
                  {product.satuan}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-card-border">
                <span className="text-sm font-medium text-foreground flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  Harga Jual
                </span>
                <span className="text-lg font-bold text-primary">
                  {formatCurrency(product.hargaJual)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-card-border flex gap-2">
              <Link
                href={`/kelola-material/${product._id}/detail`}
                className="flex-1 text-center px-4 py-2 bg-background border border-card-border text-foreground rounded-full hover:bg-primary/5 transition text-sm font-medium"
              >
                Detail
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State for Filtered Results */}
      {products.length === 0 && (
        <div className="text-center py-12 bg-background border border-card-border rounded-3xl">
          <Package className="w-16 h-16 text-text-muted mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            Tidak ada produk
          </h3>
          <p className="text-text-secondary mb-6">
            Belum ada produk yang tersedia
          </p>
        </div>
      )}
    </>
  );
}
