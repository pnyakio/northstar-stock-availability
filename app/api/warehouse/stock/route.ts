import { NextResponse } from "next/server";

const warehouseStock = [
  {
    sku: "SKU-001",
    product_name: "Classic T-Shirt",
    quantity: 25,
  },
  {
    sku: "SKU-002",
    product_name: "Black Hoodie",
    quantity: 8,
  },
  {
    sku: "SKU-003",
    product_name: "Canvas Tote",
    quantity: 0,
  },
];

export async function GET() {
  return NextResponse.json({
    success: true,
    data: warehouseStock,
    timestamp: new Date().toISOString(),
  });
}