import { NextResponse } from "next/server";
import { getProducts } from "@/lib/actions/product";

export async function GET() {
    try {
        const data = await getProducts();
        return NextResponse.json(data);
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: error.message || "Failed to fetch products" },
            { status: 500 }
        );
    }
}
