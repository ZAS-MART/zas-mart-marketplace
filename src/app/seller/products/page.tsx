"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Store = { id: string; name: string; country: "BD" | "MY"; currency: "BDT" | "MYR"; is_approved: boolean; is_active: boolean };

export default function AddProductPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [storeId, setStoreId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadStores(); }, []);

  async function loadStores() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please login first.");
      setLoading(false);
      return;
    }
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (profile?.role !== "seller") {
      setMessage("Only seller accounts can add products.");
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.from("stores").select("id,name,country,currency,is_approved,is_active").eq("owner_id", user.id).eq("is_approved", true).eq("is_active", true);
    if (error) setMessage(error.message);
    else {
      setStores(data || []);
      if (data?.length) setStoreId(data[0].id);
      else setMessage("You need an Owner-approved active store before adding products. Apply under Seller Store.");
    }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const selectedStore = stores.find((store) => store.id === storeId);
    if (!selectedStore) {
      setMessage("Choose an approved active store first.");
      setSaving(false);
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please login first.");
      setSaving(false);
      return;
    }
    const { error } = await supabase.from("products").insert({
      store_id: selectedStore.id,
      name,
      description,
      price: Number(price),
      currency: selectedStore.currency,
      stock_quantity: Number(stock),
      status: "pending",
    });
    if (error) setMessage(error.message);
    else {
      setMessage("Product submitted for Owner review. It will appear publicly after approval.");
      setName(""); setDescription(""); setPrice(""); setStock("1");
    }
    setSaving(false);
  }

  return (
    <main style={{ minHeight: "100vh", background: "#f5f6fa", padding: 20, fontFamily: "Arial" }}>
      <div style={{ background: "white", maxWidth: 520, margin: "25px auto", padding: 24, borderRadius: 12 }}>
        <h1 style={{ color: "#123c2c" }}>ZAS MART</h1>
        <h2>Add New Product</h2>
        <a href="/seller">Back to Seller Dashboard</a>
        {loading ? <p>Loading store information...</p> : <>
          {message && <p>{message}</p>}
          {stores.length > 0 && <form onSubmit={handleSubmit} style={{ marginTop: 18 }}>
            <label>Store</label>
            <select required value={storeId} onChange={(e) => setStoreId(e.target.value)} style={field}>
              {stores.map((store) => <option key={store.id} value={store.id}>{store.name} ({store.currency})</option>)}
            </select>
            <label>Product Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} style={field} />
            <label>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...field, minHeight: 90 }} />
            <label>Price</label>
            <input required type="number" min="0.01" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} style={field} />
            <label>Stock Quantity</label>
            <input required type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} style={field} />
            <button disabled={saving} style={button}>{saving ? "Submitting..." : "Submit Product for Review"}</button>
          </form>}
          {stores.length === 0 && <p><a href="/seller/store">Apply for a Seller Store</a></p>}
        </>}
      </div>
    </main>
  );
}

const field: React.CSSProperties = { display: "block", width: "100%", padding: 12, margin: "8px 0 16px", border: "1px solid #ccc", borderRadius: 6, boxSizing: "border-box" };
const button: React.CSSProperties = { width: "100%", padding: 13, background: "#123c2c", color: "white", border: 0, borderRadius: 6 };
