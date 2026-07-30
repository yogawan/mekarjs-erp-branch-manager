import { HttpResponse, http } from "msw";

const BASE = "https://api.test.com";

export const mockProducts = [
  {
    _id: "prod1",
    nama: "Besi Hollow 4x4",
    kodeSku: "BH-001",
    deskripsi: "Besi hollow ukuran 4x4 cm",
    satuan: "batang",
    hargaJual: 150000,
    aktif: true,
    cabangId: { _id: "cbg1", namaCabang: "Cabang A", kodeCabang: "CBG-A" },
  },
  {
    _id: "prod2",
    nama: "Semen Tiga Roda",
    kodeSku: "SM-002",
    deskripsi: "Semen 50kg",
    satuan: "sak",
    hargaJual: 75000,
    aktif: true,
    cabangId: { _id: "cbg1", namaCabang: "Cabang A", kodeCabang: "CBG-A" },
  },
];

export const productHandlers = [
  http.get(`${BASE}/api/branch-manager/product`, ({ request }) => {
    const url = new URL(request.url);
    const cabangId = url.searchParams.get("cabangId");
    const products = cabangId
      ? mockProducts.filter((p) => p.cabangId._id === cabangId)
      : mockProducts;
    return HttpResponse.json({ success: true, data: products });
  }),

  http.get(`${BASE}/api/branch-manager/product/:id`, ({ params }) => {
    const product = mockProducts.find((p) => p._id === params.id);
    if (!product) {
      return HttpResponse.json(
        { message: "Product tidak ditemukan" },
        { status: 404 },
      );
    }
    return HttpResponse.json({ success: true, data: product });
  }),

  http.post(`${BASE}/api/branch-manager/product`, async () => {
    return HttpResponse.json(
      { success: true, data: mockProducts[0] },
      { status: 201 },
    );
  }),

  http.put(`${BASE}/api/branch-manager/product/:id`, async () => {
    return HttpResponse.json({
      success: true,
      data: { ...mockProducts[0], nama: "Updated" },
    });
  }),

  http.delete(`${BASE}/api/branch-manager/product/:id`, () => {
    return HttpResponse.json({ success: true, message: "Product deleted" });
  }),
];
