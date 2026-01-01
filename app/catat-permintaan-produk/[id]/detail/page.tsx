// @/app/catat-permintaan-produk/[id]/detail/page.tsx
"use client";

import Sidebar from "@/components/Sidebar";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DetailPermintaanPage() {
    const router = useRouter();

    return (
        <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-64 p-4 lg:p-8">
                <div className="mb-6">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Kembali
                    </button>
                    <h1 className="text-3xl font-bold text-foreground">
                        Detail Permintaan
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Halaman ini sedang dalam pengembangan
                    </p>
                </div>
            </main>
        </div>
    );
}