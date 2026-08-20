import { promises as fs } from "fs";
import path from "path";

export type StockItem = {
    sku: string;
    product_name: string;
    quantity: number;
};

type StockCache = {
    stock: StockItem[];
    lastSuccessfulPoll: string | null;
};

const cacheFilePath = path.join(process.cwd(), "data", "stock-cache.json");

async function readCache(): Promise<StockCache> {
    const file = await fs.readFile(cacheFilePath, "utf-8");
    return JSON.parse(file);
}

export async function updateStockCache(stock: StockItem[]) {
    const cache: StockCache = {
        stock,
        lastSuccessfulPoll: new Date().toISOString(),
    };

    await fs.writeFile(
        cacheFilePath,
        JSON.stringify(cache, null, 2),
        "utf-8"
    );
}

export async function getStockCache() {
    return readCache();
}

export async function getStockBySku(sku: string) {
    const cache = await readCache();

    return cache.stock.find((item) => item.sku === sku);
}