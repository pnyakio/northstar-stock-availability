# Northstar Stock Availability

Northstar Stock Availability is an individual implementation of the original Northstar stock availability specification.

The service polls a warehouse API every 5 minutes, caches the latest stock data, and exposes an API endpoint for querying stock availability by SKU.

## Original Specification

> Poll a warehouse API every 5 minutes, cache stock, and expose a query endpoint.

## Current Features

- Mock warehouse API providing stock data
- Automatic warehouse polling every 5 minutes
- Immediate warehouse poll when the server starts
- Local stock cache
- Query all cached stock
- Query stock by SKU
- Availability status based on quantity
- Last successful warehouse poll timestamp

## System Flow

```text
Mock Warehouse API
        |
        v
Warehouse Scheduler
        |
        v
Warehouse Poller
        |
        v
Stock Cache
        |
        v
Stock Query API
        |
        v
SKU Availability