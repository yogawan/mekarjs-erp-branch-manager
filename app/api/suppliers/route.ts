import { NextResponse } from "next/server";
import { getSuppliers } from "@/lib/actions/supplier";

export async function GET() {
  try {
    const data = await getSuppliers();
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch suppliers";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
