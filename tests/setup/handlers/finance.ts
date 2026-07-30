import { HttpResponse, http } from "msw";

const BASE = "https://api.test.com";

export const financeHandlers = [
  http.get(`${BASE}/api/branch-manager/finance`, ({ request }) => {
    const url = new URL(request.url);
    const type = url.searchParams.get("type");

    switch (type) {
      case "overview":
        return HttpResponse.json({
          totalPendapatan: 50000000,
          totalPengeluaran: 20000000,
          labaBersih: 30000000,
          totalPenjualan: 150,
          totalPembelian: 80,
        });
      case "income":
        return HttpResponse.json({
          data: [
            { _id: "inc1", jumlah: 10000000, deskripsi: "Penjualan material" },
          ],
        });
      case "expenses":
        return HttpResponse.json({
          data: [{ _id: "exp1", jumlah: 5000000, deskripsi: "Pembelian stok" }],
        });
      case "cashflow":
        return HttpResponse.json({
          data: [{ bulan: "Jan", masuk: 50000000, keluar: 20000000 }],
        });
      case "payments":
        return HttpResponse.json({
          data: [{ _id: "pay1", status: "lunas", jumlah: 10000000 }],
        });
      default:
        return HttpResponse.json(
          { message: "Type tidak valid" },
          { status: 400 },
        );
    }
  }),
];
