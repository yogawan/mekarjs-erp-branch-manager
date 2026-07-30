import { HttpResponse, http } from "msw";

const BASE = "https://api.test.com";

const mockSales = [
  {
    _id: "sale1",
    totalHarga: 750000,
    customerId: { _id: "cust1", nama: "Budi" },
    productId: { _id: "prod1", nama: "Besi Hollow" },
    jumlah: 5,
    createdAt: "2024-01-15T00:00:00.000Z",
  },
];

export const saleHandlers = [
  http.get(`${BASE}/api/branch-manager/sale`, () => {
    return HttpResponse.json({ success: true, data: mockSales });
  }),

  http.get(`${BASE}/api/branch-manager/sale/:id`, ({ params }) => {
    const sale = mockSales.find((s) => s._id === params.id);
    if (!sale) {
      return HttpResponse.json(
        { message: "Sale tidak ditemukan" },
        { status: 404 },
      );
    }
    return HttpResponse.json(sale);
  }),

  http.post(`${BASE}/api/branch-manager/sale`, async () => {
    return HttpResponse.json(
      { _id: "sale2", totalHarga: 150000 },
      { status: 201 },
    );
  }),

  http.delete(`${BASE}/api/branch-manager/sale/:id`, () => {
    return HttpResponse.json({ success: true, message: "Deleted" });
  }),
];
