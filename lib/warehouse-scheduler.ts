import { pollWarehouse } from "./warehouse-poller";

const POLL_INTERVAL_MS = 5 * 60 * 1000;

let schedulerStarted = false;

export function startWarehouseScheduler() {
    if (schedulerStarted) {
        return;
    }

    schedulerStarted = true;

    console.log("[Warehouse Scheduler] Starting 5-minute polling");

    // Poll immediately when the scheduler starts.
    pollWarehouse();

    // Continue polling every 5 minutes.
    setInterval(() => {
        pollWarehouse();
    }, POLL_INTERVAL_MS);
}