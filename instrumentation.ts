export async function register() {
    if (process.env.NEXT_RUNTIME === "nodejs") {
        const { startWarehouseScheduler } = await import(
            "./lib/warehouse-scheduler"
        );

        startWarehouseScheduler();
    }
}