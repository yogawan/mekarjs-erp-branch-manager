// @/app/kelola-status-orderan-pembeli-material/page.tsx

import Sidebar from "@/components/organisms/Sidebar";
import OrderListClient from "./OrderListClient";

export default function KelolaStatusOrderanPembeliMaterialPage() {
  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Kelola Status Orderan
            </h1>
            <p className="text-text-secondary mt-1">
              Manajemen orderan pembeli material
            </p>
          </div>
        </div>

        {/* Order List with Filters and Pagination */}
        <OrderListClient />
      </main>
    </div>
  );
}
