import { NextResponse } from "next/server";
import { getProducts } from "@/lib/actions/product";

export async function GET() {
  try {
    const data = await getProducts();
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch products";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
