"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";

type StockItem = {
  sku: string;
  product_name: string;
  quantity: number;
};

type StockResponse = {
  success: boolean;
  data: StockItem[];
  lastSuccessfulPoll: string | null;
};

export default function Home() {
  const [stock, setStock] = useState<StockItem[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<StockItem | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  async function loadStock() {
    try {
      setLoading(true);

      const response = await fetch("/api/stock");
      const result: StockResponse = await response.json();

      if (result.success) {
        setStock(result.data);
        setLastUpdated(result.lastSuccessfulPoll);
      }
    } catch (error) {
      console.error("Failed to load stock:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStock();
  }, []);

  const searchTerm = search.trim().toLowerCase();

  const filteredStock = stock.filter(
    (item) =>
      item.sku.toLowerCase().includes(searchTerm) ||
      item.product_name.toLowerCase().includes(searchTerm)
  );

  const totalProducts = stock.length;
  const inStock = stock.filter((item) => item.quantity > 0).length;
  const outOfStock = stock.filter((item) => item.quantity === 0).length;
  const totalUnits = stock.reduce((total, item) => total + item.quantity, 0);

  function handleSearch() {
    if (!searchTerm) {
      setSelectedProduct(null);
      return;
    }

    const exactMatch = stock.find(
      (item) =>
        item.sku.toLowerCase() === searchTerm ||
        item.product_name.toLowerCase() === searchTerm
    );

    setSelectedProduct(exactMatch || filteredStock[0] || null);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      handleSearch();
    }
  }

  return (
    <main className={styles.dashboard}>
      <div className={styles.backgroundCircleOne} />
      <div className={styles.backgroundCircleTwo} />
      <div className={styles.backgroundCircleThree} />

      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.brand}>NORTHSTAR RETAIL</p>

            <h1>Stock Availability</h1>

            <p className={styles.subtitle}>
              Monitor your latest warehouse inventory from one place.
            </p>
          </div>

          <button
            className={styles.refreshButton}
            onClick={loadStock}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh Stock"}
          </button>
        </header>

        <section className={styles.searchSection}>
          <div>
            <h2>Find a product</h2>
            <p>Search using a product name or SKU.</p>
          </div>

          <div className={styles.searchBar}>
            <input
              type="text"
              placeholder="Search product name or SKU..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={handleKeyDown}
            />

            <button onClick={handleSearch}>Search</button>
          </div>
        </section>

        <section className={styles.stats}>
          <div className={`${styles.statCard} ${styles.pinkCard}`}>
            <span>Total Products</span>
            <strong>{totalProducts}</strong>
            <small>Tracked in warehouse</small>
          </div>

          <div className={`${styles.statCard} ${styles.tealCard}`}>
            <span>In Stock</span>
            <strong>{inStock}</strong>
            <small>Products currently available</small>
          </div>

          <div className={`${styles.statCard} ${styles.orangeCard}`}>
            <span>Out of Stock</span>
            <strong>{outOfStock}</strong>
            <small>Products needing attention</small>
          </div>

          <div className={`${styles.statCard} ${styles.purpleCard}`}>
            <span>Total Units</span>
            <strong>{totalUnits}</strong>
            <small>Across all products</small>
          </div>
        </section>

        {selectedProduct && (
          <section className={styles.productSection}>
            <div className={styles.sectionTitle}>
              <div>
                <p className={styles.sectionLabel}>PRODUCT RESULT</p>
                <h2>Product Details</h2>
              </div>

              <button
                className={styles.clearButton}
                onClick={() => {
                  setSelectedProduct(null);
                  setSearch("");
                }}
              >
                Clear
              </button>
            </div>

            <div className={styles.productCard}>
              <div className={styles.productInfo}>
                <p className={styles.productSku}>{selectedProduct.sku}</p>
                <h3>{selectedProduct.product_name}</h3>
                <p className={styles.productDescription}>
                  Current warehouse availability
                </p>
              </div>

              <div className={styles.quantityBox}>
                <span>Quantity</span>
                <strong>{selectedProduct.quantity}</strong>
                <small>units</small>
              </div>

              <div className={styles.statusBox}>
                <span
                  className={
                    selectedProduct.quantity > 0
                      ? styles.available
                      : styles.outOfStock
                  }
                >
                  {selectedProduct.quantity > 0
                    ? "In Stock"
                    : "Out of Stock"}
                </span>
              </div>
            </div>
          </section>
        )}

        {searchTerm && !selectedProduct && (
          <div className={styles.noResult}>
            No product found for <strong>{search}</strong>.
          </div>
        )}

        <section className={styles.inventorySection}>
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionLabel}>INVENTORY</p>
              <h2>Current Stock</h2>
              <p>Latest stock received from the warehouse.</p>
            </div>

            {lastUpdated && (
              <div className={styles.syncInfo}>
                Last synced
                <strong>
                  {new Date(lastUpdated).toLocaleString()}
                </strong>
              </div>
            )}
          </div>

          {loading ? (
            <div className={styles.emptyState}>Loading inventory...</div>
          ) : filteredStock.length === 0 ? (
            <div className={styles.emptyState}>No stock data available.</div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStock.map((item) => {
                    const available = item.quantity > 0;

                    return (
                      <tr key={item.sku}>
                        <td className={styles.sku}>{item.sku}</td>

                        <td>{item.product_name}</td>

                        <td>{item.quantity}</td>

                        <td>
                          <button
                            className={
                              available
                                ? styles.available
                                : styles.outOfStock
                            }
                            onClick={() => setSelectedProduct(item)}
                          >
                            {available ? "In Stock" : "Out of Stock"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}