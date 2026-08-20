import { updateStockCache } from "./stock-cache";

const WAREHOUSE_URL = "http://localhost:3000/api/warehouse/stock";

export async function pollWarehouse() {
    try {
        console.log("[Warehouse Poller] Poll started");

        const response = await fetch(WAREHOUSE_URL);

        if (!response.ok) {
            throw new Error(`Warehouse request failed: ${response.status}`);
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.data)) {
            throw new Error("Invalid warehouse response");
        }

        await updateStockCache(result.data);

        console.log(
            `[Warehouse Poller] Stock cache updated with ${result.data.length} products`
        );

        return result.data;
    } catch (error) {
        console.error("[Warehouse Poller] Poll failed:", error);
        return null;
    }
}