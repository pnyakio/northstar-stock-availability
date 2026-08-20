import { NextResponse } from "next/server";
import { pollWarehouse } from "@/lib/warehouse-poller";

export async function GET() {
    const stock = await pollWarehouse();

    if (!stock) {
        return NextResponse.json(
            {
                success: false,
                message: "Warehouse poll failed",
            },
            { status: 502 }
        );
    }

    return NextResponse.json({
        success: true,
        message: "Warehouse polled successfully",
        productsUpdated: stock.length,
    });
}