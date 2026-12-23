
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  currency: string;
};

export default function MyProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    setLoading(true);

    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) {
      setMessage("Please login first.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("products")
      .select("id, name, description, price, stock, currency")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setProducts((data || []) as Product[]);
    }

    setLoading(false);
  }

  async function deleteProduct(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Product deleted successfully.");
      loadProducts();
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      padding: 20,
      background: "#f5f6fa",
      fontFamily: "Arial"
    }}>
      <h1 style={{ color: "#123c2c" }}>ZAS MART</h1>
      <h2>My Products</h2>

      <a href="/seller">Back to Seller Dashboard</a>
      {" | "}
      <a href="/seller/products">Add New Product</a>

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <>
          {message && <p>{message}</p>}

          {products.length === 0 ? (
            <p>You have not added any products yet.</p>
          ) : (
            products.map((product) => (
              <div key={product.id} style={{
                background: "white",
                padding: 18,
                borderRadius: 10,
                marginTop: 15
              }}>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <p>
                  Price: {product.price} {product.currency}
                </p>
                <p>Stock: {product.stock}</p>

                <button
                  onClick={() => deleteProduct(product.id)}
                  style={{
                    background: "#b42318",
                    color: "white",
                    padding: 10,
                    border: "none",
                    borderRadius: 5
                  }}
                >
                  Delete Product
                </button>
              </div>
            ))
          )}
        </>
      )}
    </main>
  );
}
