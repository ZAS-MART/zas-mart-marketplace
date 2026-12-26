"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Store = { id: string; name: string; country: "BD" | "MY"; currency: "BDT" | "MYR" };
type Category = { id: string; name: string };

export default function AddProductPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [storeId, setStoreId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [photo, setPhoto] = useState<File | null>(null);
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
    const [storeResult, categoryResult] = await Promise.all([
      supabase.from("stores").select("id,name,country,currency").eq("owner_id", user.id).eq("is_approved", true).eq("is_active", true),
      supabase.from("categories").select("id,name").eq("is_active", true).order("name"),
    ]);
    if (storeResult.error) setMessage(storeResult.error.message);
    else {
      setStores(storeResult.data || []);
      if (storeResult.data?.length) setStoreId(storeResult.data[0].id);
      else setMessage("You need an Owner-approved active store before adding products. Apply under Seller Store.");
    }
    if (!categoryResult.error) setCategories(categoryResult.data || []);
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
    if (photo && (!photo.type.startsWith("image/") || photo.size > 5 * 1024 * 1024)) {
      setMessage("Choose an image under 5 MB.");
      setSaving(false);
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please login first.");
      setSaving(false);
      return;
    }

    let imageUrls: string[] = [];
    if (photo) {
      const safeName = photo.name.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
      const objectPath = user.id + "/" + Date.now() + "-" + safeName;
      const { error: uploadError } = await supabase.storage.from("product-images").upload(objectPath, photo, { contentType: photo.type, upsert: false });
      if (uploadError) {
        setMessage("Image upload failed: " + uploadError.message);
        setSaving(false);
        return;
      }
      const { data: publicUrl } = supabase.storage.from("product-images").getPublicUrl(objectPath);
      imageUrls = [publicUrl.publicUrl];
    }

    const { error } = await supabase.from("products").insert({
      store_id: selectedStore.id,
      category_id: categoryId || null,
      name,
      description,
      price: Number(price),
      currency: selectedStore.currency,
      stock_quantity: Number(stock),
      image_urls: imageUrls,
      status: "pending",
    });
    if (error) {
      if (photo) {
        const safeName = photo.name.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
        await supabase.storage.from("product-images").remove([user.id + "/" + Date.now() + "-" + safeName]);
      }
      setMessage(error.message);
    } else {
      setMessage("Product submitted for Owner review. It will appear publicly after approval.");
      setName(""); setDescription(""); setPrice(""); setStock("1"); setPhoto(null); setCategoryId("");
      const fileInput = document.getElementById("product-photo") as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";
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
          {message && <p role="status">{message}</p>}
          {stores.length > 0 && <form onSubmit={handleSubmit} style={{ marginTop: 18 }}>
            <label>Store</label>
            <select required value={storeId} onChange={(e) => setStoreId(e.target.value)} style={field}>
              {stores.map((store) => <option key={store.id} value={store.id}>{store.name} ({store.currency})</option>)}
            </select>
            <label>Category</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} style={field}>
              <option value="">Select category (optional)</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <label>Product Name</label>
            <input required maxLength={160} value={name} onChange={(e) => setName(e.target.value)} style={field} />
            <label>Description</label>
            <textarea maxLength={3000} value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...field, minHeight: 90 }} />
            <label>Price ({stores.find((s) => s.id === storeId)?.currency || ""})</label>
            <input required type="number" min="0.01" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} style={field} />
            <label>Stock Quantity</label>
            <input required type="number" min="0" max="100000" step="1" value={stock} onChange={(e) => setStock(e.target.value)} style={field} />
            <label>Product Image (optional, max 5 MB)</label>
            <input id="product-photo" type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] || null)} style={field} />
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
