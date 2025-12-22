import { NextResponse } from "next/server";
import { getCustomers } from "@/lib/actions/customer";

export async function GET() {
    try {
        const data = await getCustomers();
        return NextResponse.json(data);
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: error.message || "Failed to fetch customers" },
            { status: 500 }
        );
    }
}
