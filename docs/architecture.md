# Northstar Stock Availability — Architecture

## 1. Overview

Northstar Stock Availability is a stock availability service built from the original Northstar specification:

> Poll a warehouse API every 5 minutes, cache stock, and expose a query endpoint.

The system retrieves inventory data from a mock warehouse API, stores the latest successful warehouse response in a local cache, and exposes the cached stock through an API that supports SKU-specific queries.

The system is designed as a small prototype that demonstrates the complete warehouse-to-query data flow.

---

## 2. High-Level Architecture

```text
                         ┌─────────────────────────┐
                         │     Mock Warehouse      │
                         │  /api/warehouse/stock   │
                         └────────────┬────────────┘
                                      │
                                      │ HTTP request
                                      ▼
                         ┌─────────────────────────┐
                         │   Warehouse Poller      │
                         │ warehouse-poller.ts     │
                         └────────────┬────────────┘
                                      │
                                      │ update
                                      ▼
                         ┌─────────────────────────┐
                         │      Stock Cache        │
                         │  data/stock-cache.json  │
                         └────────────┬────────────┘
                                      │
                                      │ read
                                      ▼
                         ┌─────────────────────────┐
                         │    Stock Query API      │
                         │       /api/stock        │
                         └────────────┬────────────┘
                                      │
                                      │ JSON response
                                      ▼
                         ┌─────────────────────────┐
                         │       Frontend          │
                         │   Stock Availability    │
                         │       Dashboard         │
                         └─────────────────────────┘
## 3. Main Components

The system consists of the following components:

1. Mock Warehouse API
2. Warehouse Poller
3. Warehouse Scheduler
4. Stock Cache
5. Stock Query API
6. Frontend

---

## 4. Mock Warehouse API

### Location

```text
app/api/warehouse/stock/route.ts   
Responsibility

The mock warehouse API acts as the external warehouse inventory service.

It provides sample stock data that represents the type of information a real warehouse API could return.

The endpoint is:

GET /api/warehouse/stock
Example Stock

The current mock data contains three products:

SKU	Product	Quantity
SKU-001	Classic T-Shirt	25
SKU-002	Premium Hoodie	8
SKU-003	Canvas Tote	0

The third product intentionally has zero stock so that the system can demonstrate an unavailable product.

Why a Mock Warehouse?

The assignment requires the stock service to communicate with a warehouse API, but a real warehouse system is not available for the prototype.

The mock API provides a predictable external data source for development and testing.

## 5. Warehouse Poller
Location
lib/warehouse-poller.ts
Responsibility

The warehouse poller is responsible for requesting the latest stock information from the warehouse API.

Its main function is:

pollWarehouse()

The polling process is:

pollWarehouse()
      |
      v
GET /api/warehouse/stock
      |
      v
Validate response
      |
      v
Update stock cache
Successful Poll

When the warehouse responds successfully, the returned stock data is passed to the stock cache.

The poller also logs the successful update.

Example:

[Warehouse Poller] Poll started
[Warehouse Poller] Stock cache updated with 3 products
Failed Poll

If the warehouse request fails or returns an invalid response, the poller logs the error and does not replace the existing cached stock with invalid data.

This allows the previously cached stock to remain available.

## 6. Warehouse Scheduler
Location
lib/warehouse-scheduler.ts
Responsibility

The warehouse scheduler controls how frequently the warehouse is polled.

The required polling interval is five minutes.

5 minutes = 5 × 60 × 1000 milliseconds

The scheduler performs an immediate poll when it starts and then continues polling every five minutes.

Polling Lifecycle
Next.js server starts
        |
        v
Scheduler starts
        |
        v
Immediate warehouse poll
        |
        v
Update cache
        |
        v
Wait 5 minutes
        |
        v
Poll warehouse again
        |
        v
Update cache
        |
        v
Repeat
Startup Integration

The scheduler is started through:

instrumentation.ts

This allows the polling process to begin when the Next.js server starts rather than depending on a user opening a particular API endpoint.

Startup Logs

A successful server startup produces logs similar to:

[Warehouse Scheduler] Starting 5-minute polling
[Warehouse Poller] Poll started
[Warehouse Poller] Stock cache updated with 3 products

## 7. Stock Cache
Location
data/stock-cache.json
Cache Access

The cache logic is implemented in:

lib/stock-cache.ts
Responsibility

The stock cache stores the most recently successful warehouse response.

The cache contains the latest stock data and the timestamp of the last successful poll.

Conceptually:

{
  "stock": [
    {
      "sku": "SKU-001",
      "product_name": "Classic T-Shirt",
      "quantity": 25
    }
  ],
  "lastSuccessfulPoll": "..."
}
Why Cache the Warehouse Data?

The application should not need to contact the warehouse every time a user asks for stock.

Instead:

Warehouse
    |
    | every 5 minutes
    v
Cache
    |
    | many queries
    v
Application

This reduces unnecessary warehouse requests and allows the query endpoint to respond using the latest cached data.

Cache Design Decision

The initial implementation used an in-memory cache.

During testing, the query endpoint returned an empty cache even after the polling endpoint had successfully retrieved stock.

The cache was therefore changed to a local JSON file so that the warehouse poller and query endpoint could share persistent state during local development.

The final prototype uses:

data/stock-cache.json

as the shared cache store.

This approach is suitable for the current prototype and also makes the cached state easy to inspect during development.

## 8. Stock Query API
Location
app/api/stock/route.ts
Responsibility

The stock query API provides access to the cached inventory.

It supports two main operations.

Query All Stock
GET /api/stock

This returns all currently cached stock.

Example structure:

{
  "success": true,
  "data": [],
  "lastSuccessfulPoll": "..."
}
Query by SKU
GET /api/stock?sku=SKU-001

The endpoint searches the cached stock for the requested SKU.

A successful result includes:

SKU
Product name
Quantity
Availability
Last successful poll timestamp
9. Availability Logic

Availability is determined from the cached quantity.

quantity > 0
      |
      └── available: true


quantity = 0
      |
      └── available: false

For example:

SKU-001
Quantity: 25
Available: true

while:

SKU-003
Quantity: 0
Available: false

This keeps the availability rule simple and deterministic for the prototype.

## 10. Manual Poll Endpoint
Location
app/api/warehouse/poll/route.ts
Endpoint
GET /api/warehouse/poll

This endpoint provides a way to manually trigger a warehouse poll.

It is useful for:

Development
Testing
Debugging
Verifying the warehouse-to-cache flow

The automatic scheduler remains responsible for the normal five-minute polling process.

## 11. Complete Data Flow

The complete system flow is:

1. Next.js starts
        |
        v
2. instrumentation.ts starts scheduler
        |
        v
3. Scheduler triggers pollWarehouse()
        |
        v
4. Poller requests /api/warehouse/stock
        |
        v
5. Warehouse returns stock data
        |
        v
6. Poller validates the response
        |
        v
7. Stock cache is updated
        |
        v
8. User/application requests /api/stock
        |
        v
9. Query API reads the cache
        |
        v
10. API returns stock information
        |
        v
11. Frontend displays availability

12. Error Handling

The system validates warehouse responses before updating the cache.

If the warehouse request fails:

Warehouse request
       |
       X
    Failure
       |
       v
Log error
       |
       v
Keep existing cache

If the warehouse response does not contain valid stock data, the poll is treated as unsuccessful.

This prevents an invalid warehouse response from overwriting the last known cached stock.

The stock query API also handles requests for SKUs that do not exist in the cache by returning an appropriate error response instead of returning incorrect stock information.

## 13. Frontend Integration

The frontend will consume the existing stock query API rather than accessing the cache directly.

The intended flow is:

Frontend
    |
    | GET /api/stock
    v
Stock Query API
    |
    v
Stock Cache

The frontend will display:

Product name
SKU
Quantity
Availability
Last successful warehouse sync
Manual refresh action
Planned Visual Design

The frontend will use a predominantly white interface with green primary actions and availability indicators.

The design direction is intended to communicate a clean stock and inventory management experience.

The frontend will build on the existing backend rather than creating a separate source of stock data.

## 14. Project Structure
northstar-stock-availability/
│
├── app/
│   ├── api/
│   │   ├── stock/
│   │   │   └── route.ts
│   │   │
│   │   └── warehouse/
│   │       ├── poll/
│   │       │   └── route.ts
│   │       │
│   │       └── stock/
│   │           └── route.ts
│   │
│   └── ...
│
├── data/
│   └── stock-cache.json
│
├── docs/
│   └── architecture.md
│
├── lib/
│   ├── stock-cache.ts
│   ├── warehouse-poller.ts
│   └── warehouse-scheduler.ts
│
├── instrumentation.ts
├── next.config.mjs
├── package.json
└── README.md

## 15. Current Prototype Limitations

This implementation is intentionally designed as a prototype.

Local JSON Cache

The cache currently uses a local JSON file.

For a production system, a shared database or distributed cache would be more appropriate.

Mock Warehouse

The warehouse API is simulated locally.

A production implementation would communicate with an actual warehouse service.

Scheduler

The five-minute scheduler runs with the Next.js server process.

A production deployment would normally use a dedicated background worker, scheduled job, or platform-native scheduler.

Authentication

The prototype does not currently implement authentication between the stock service and warehouse service.

Concurrency

The local JSON cache is sufficient for the prototype but would not be appropriate as a shared store for multiple production server instances.

## 16. Day 3 Implementation Status

The original Day 3 specification has been implemented and tested.

Completed
 Mock warehouse API
 Warehouse polling service
 Five-minute scheduler
 Stock cache
 Stock query endpoint
 SKU-specific queries
 Availability calculation
 Last successful poll timestamp
 End-to-end local testing
 Git commits and repository tracking
Verified Behavior

The application was tested locally and confirmed to:

Start the warehouse scheduler when the server starts.
Perform an immediate warehouse poll.
Retrieve all three mock products.
Update the stock cache.
Continue polling at the five-minute interval.
Return cached stock through /api/stock.
Return individual stock information through SKU queries.
Correctly identify products with zero quantity as unavailable.
Next Development Stage

The next stage will build on this backend foundation by adding a frontend stock availability dashboard and further improvements during Days 4–5.



### After pasting


Save `architecture.md`.


Then run:


```powershell
git status                     