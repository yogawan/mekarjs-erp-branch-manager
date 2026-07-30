import { HttpResponse, http } from "msw";

const BASE = "https://api.test.com";

const mockPurchases = [
  {
    _id: "pur1",
    namaMaterial: "Kayu Jati",
    supplierId: { _id: "sup1", namaPerusahaan: "PT Kayu Jaya" },
    hargaPerUnit: 50000,
    jumlah: 20,
    totalHarga: 1000000,
    createdAt: "2024-01-15T00:00:00.000Z",
  },
];

export const purchaseHandlers = [
  http.get(`${BASE}/api/branch-manager/purchase`, () => {
    return HttpResponse.json({ success: true, data: mockPurchases });
  }),

  http.get(`${BASE}/api/branch-manager/purchase/:id`, ({ params }) => {
    const purchase = mockPurchases.find((p) => p._id === params.id);
    if (!purchase) {
      return HttpResponse.json(
        { message: "Purchase tidak ditemukan" },
        { status: 404 },
      );
    }
    return HttpResponse.json(purchase);
  }),

  http.post(`${BASE}/api/branch-manager/purchase`, async () => {
    return HttpResponse.json(
      { _id: "pur2", totalHarga: 500000 },
      { status: 201 },
    );
  }),
];
