import { NextResponse } from "next/server";
import { getSuppliers } from "@/lib/actions/supplier";

export async function GET() {
    try {
        const data = await getSuppliers();
        return NextResponse.json(data);
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: error.message || "Failed to fetch suppliers" },
            { status: 500 }
        );
    }
}
