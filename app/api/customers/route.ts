import { NextResponse } from "next/server";
import { getCustomers } from "@/lib/actions/customer";

export async function GET() {
  try {
    const data = await getCustomers();
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch customers";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
