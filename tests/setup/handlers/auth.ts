import { HttpResponse, http } from "msw";

const BASE = "https://api.test.com";

export const authHandlers = [
  http.post(`${BASE}/api/branch-manager/account/login`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };

    if (!body.email || !body.password) {
      return HttpResponse.json(
        { message: "Email dan password harus diisi" },
        { status: 400 },
      );
    }

    if (body.password === "wrong") {
      return HttpResponse.json(
        { message: "Invalid credentials" },
        { status: 400 },
      );
    }

    return HttpResponse.json({
      token: "mock-jwt-token",
      branchManager: {
        _id: "1",
        nama: "Manager",
        email: body.email,
        isActive: true,
      },
    });
  }),
];
