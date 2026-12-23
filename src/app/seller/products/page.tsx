"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function AddProductPage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [currency, setCurrency] = useState("BDT");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError || !user) {
      setMessage("Please login first.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("products").insert({
      name,
      description,
      price: Number(price),
      stock: Number(stock),
      currency,
      seller_id: user.id,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Product added successfully!");
      setName("");
      setDescription("");
      setPrice("");
      setStock("");
    }

    setLoading(false);
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f5f6fa",
      padding: 20,
      fontFamily: "Arial"
    }}>
      <div style={{
        background: "white",
        maxWidth: 500,
        margin: "30px auto",
        padding: 25,
        borderRadius: 12
      }}>
        <h1 style={{ color: "#123c2c" }}>ZAS MART</h1>
        <h2>Add New Product</h2>

        <form onSubmit={handleSubmit}>
          <label>Product Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter product name"
            style={inputStyle}
          />

          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Product details"
            style={{ ...inputStyle, minHeight: 90 }}
          />

          <label>Price</label>
          <input
            required
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Enter price"
            style={inputStyle}
          />

          <label>Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            style={inputStyle}
          >
            <option value="BDT">BDT - Bangladeshi Taka</option>
            <option value="MYR">MYR - Malaysian Ringgit</option>
          </select>

          <label>Stock Quantity</label>
          <input
            required
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="Available quantity"
            style={inputStyle}
          />

          <button
            disabled={loading}
            type="submit"
            style={{
              width: "100%",
              padding: 14,
              background: "#123c2c",
              color: "white",
              border: "none",
              borderRadius: 6,
              marginTop: 15
            }}
          >
            {loading ? "Adding..." : "Add Product"}
          </button>
        </form>

        <p>{message}</p>
        <a href="/seller">Back to Seller Dashboard</a>
      </div>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: 12,
  margin: "8px 0 18px",
  border: "1px solid #ccc",
  borderRadius: 6,
  boxSizing: "border-box"
};
