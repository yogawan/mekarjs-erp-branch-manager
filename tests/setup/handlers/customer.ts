import { HttpResponse, http } from "msw";

const BASE = "https://api.test.com";

const mockCustomers = [
  {
    _id: "cust1",
    nama: "Budi Santoso",
    email: "budi@test.com",
    alamat: "Jl. Merdeka 1",
    isActive: true,
  },
  {
    _id: "cust2",
    nama: "Ani Wijaya",
    email: "ani@test.com",
    alamat: "Jl. Sudirman 2",
    isActive: false,
  },
];

export const customerHandlers = [
  http.get(`${BASE}/api/branch-manager/customers`, ({ request }) => {
    const url = new URL(request.url);
    const isActive = url.searchParams.get("isActive");
    const nama = url.searchParams.get("nama");

    let filtered = mockCustomers;
    if (isActive !== null) {
      filtered = filtered.filter((c) => c.isActive === (isActive === "true"));
    }
    if (nama) {
      filtered = filtered.filter((c) =>
        c.nama.toLowerCase().includes(nama.toLowerCase()),
      );
    }

    return HttpResponse.json({ success: true, data: filtered });
  }),

  http.get(`${BASE}/api/branch-manager/customers/:id`, ({ params }) => {
    const customer = mockCustomers.find((c) => c._id === params.id);
    if (!customer) {
      return HttpResponse.json(
        { message: "Customer tidak ditemukan" },
        { status: 404 },
      );
    }
    return HttpResponse.json(customer);
  }),

  http.post(
    `${BASE}/api/branch-manager/customers/account/create-account`,
    async () => {
      return HttpResponse.json(
        { _id: "cust3", nama: "New Customer" },
        { status: 201 },
      );
    },
  ),
];
