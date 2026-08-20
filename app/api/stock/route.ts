import { NextResponse } from "next/server";
import { getStockCache, getStockBySku } from "@/lib/stock-cache";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const sku = searchParams.get("sku");

    const cache = await getStockCache();

    if (!sku) {
        return NextResponse.json({
            success: true,
            data: cache.stock,
            lastSuccessfulPoll: cache.lastSuccessfulPoll,
        });
    }

    const item = await getStockBySku(sku);

    if (!item) {
        return NextResponse.json(
            {
                success: false,
                message: `SKU ${sku} not found in stock cache`,
            },
            { status: 404 }
        );
    }

    return NextResponse.json({
        success: true,
        data: {
            ...item,
            available: item.quantity > 0,
        },
        lastSuccessfulPoll: cache.lastSuccessfulPoll,
    });
}