// @/app/kelola-material/page.tsx

import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import MaterialGridClient from "@/app/kelola-material/MaterialGridClient";
import Sidebar from "@/components/organisms/Sidebar";
import { getProducts } from "@/lib/actions/product";
import type { Product } from "@/types/product";

interface PageProps {
  searchParams?: Promise<{
    cabangId?: string;
  }>;
}

export default async function KelolaMaterialPage({ searchParams }: PageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const selectedBranchId = resolvedSearchParams?.cabangId ?? "";

  let allProducts: Product[] = [];
  let products: Product[] = [];
  let errorMessage: string | null = null;

  try {
    if (selectedBranchId) {
      const [allProductsResponse, productsResponse] = await Promise.all([
        getProducts(),
        getProducts({ cabangId: selectedBranchId }),
      ]);
      allProducts = allProductsResponse.data;
      products = productsResponse.data;
    } else {
      const response = await getProducts();
      allProducts = response.data;
      products = response.data;
    }
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Gagal memuat data material. Silakan coba lagi.";
  }

  const branchMap = new Map(
    allProducts.map((product) => [
      product.cabangId._id,
      {
        _id: product.cabangId._id,
        namaCabang: product.cabangId.namaCabang,
        kodeCabang: product.cabangId.kodeCabang,
      },
    ]),
  );
  const branches = Array.from(branchMap.values()).sort((a, b) =>
    a.namaCabang.localeCompare(b.namaCabang),
  );
  const shouldShowBranchFilter = branches.length > 1;

  // Calculate stats
  const activeCount = products.filter((p) => p.aktif).length;
  const inactiveCount = products.filter((p) => !p.aktif).length;

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Kelola Material
            </h1>
            <p className="text-gray-600 mt-1">
              Manajemen data material stone crusher
            </p>
          </div>
          <Link
            href="/kelola-material/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
          >
            <Plus className="w-5 h-5" />
            Tambah Material
          </Link>
        </div>

        {errorMessage ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <p className="text-sm font-semibold">Gagal memuat data material</p>
            <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">Total Material</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">
                    {products.length}
                  </p>
                </div>
                <Image
                  src="/Total Material.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">Material Aktif</p>
                  <p className="mt-1 text-2xl font-bold text-primary">
                    {activeCount}
                  </p>
                </div>
                <Image
                  src="/Pemasok Aktif.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-3 bg-background p-5 rounded-3xl border border-card-border">
                <div>
                  <p className="text-text-secondary text-sm">
                    Material Nonaktif
                  </p>
                  <p className="mt-1 text-2xl font-bold text-text-secondary">
                    {inactiveCount}
                  </p>
                </div>
                <Image
                  src="/Pemasok Nonaktif.png"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
              </div>
            </div>

            {/* Material Grid (Client Component for Search and Filter) */}
            <MaterialGridClient
              initialProducts={products}
              branches={branches}
              selectedBranchId={selectedBranchId}
              shouldShowBranchFilter={shouldShowBranchFilter}
            />
          </>
        )}
      </main>
    </div>
  );
}
