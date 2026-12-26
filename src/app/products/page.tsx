"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: "BDT" | "MYR";
  stock_quantity: number;
  image_urls: string[] | null;
  category_id: string | null;
  stores: { name: string; country: "BD" | "MY" } | null;
};

type Category = { id: string; name: string };

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("all");
  const [currency, setCurrency] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [productResult, categoryResult] = await Promise.all([
        supabase
          .from("products")
          .select("id,name,description,price,currency,stock_quantity,image_urls,category_id,stores(name,country)")
          .eq("status", "active")
          .order("created_at", { ascending: false }),
        supabase.from("categories").select("id,name").eq("is_active", true).order("name"),
      ]);

      if (productResult.error) setMessage(productResult.error.message);
      else setProducts((productResult.data || []) as unknown as Product[]);

      if (!categoryResult.error) setCategories(categoryResult.data || []);
      setLoading(false);
    }
    load();
  }, []);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesSearch = (product.name + " " + (product.description || "")).toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || product.category_id === category;
    const matchesCurrency = currency === "all" || product.currency === currency;
    return matchesSearch && matchesCategory && matchesCurrency;
  }), [products, search, category, currency]);

  return (
    <main style={{ minHeight: "100vh", padding: 20, fontFamily: "Arial", background: "#f5f6fa" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <h1 style={{ color: "#123c2c" }}>ZAS MART</h1>
        <nav style={{ display: "flex", gap: 14 }}>
          <a href="/">Home</a><a href="/cart">Cart</a><a href="/login">Login</a><a href="/signup">Sign Up</a>
        </nav>
      </header>
      <h2>Shop Products</h2>
      <p>বাংলাদেশ ও মালয়েশিয়ার পণ্য এক জায়গায়</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 10, margin: "18px 0" }}>
        <input aria-label="Search products" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} style={fieldStyle} />
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} style={fieldStyle}>
          <option value="all">All categories</option>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)} style={fieldStyle}>
          <option value="all">All currencies</option><option value="BDT">BDT</option><option value="MYR">MYR</option>
        </select>
      </div>
      {loading ? <p>Loading products...</p> : message ? <p>Could not load products: {message}</p> : visibleProducts.length === 0 ? (
        <section style={panel}><h3>No products available yet</h3><p>Approved seller products will appear here.</p></section>
      ) : (
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 16 }}>
          {visibleProducts.map((product) => (
            <article key={product.id} style={panel}>
              {product.image_urls?.[0] ? <img src={product.image_urls[0]} alt={product.name} style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 8 }} /> : <div style={{ height: 160, display: "grid", placeItems: "center", background: "#edf2ef", borderRadius: 8, color: "#567064" }}>ZAS MART</div>}
              <h3>{product.name}</h3>
              <p style={{ color: "#123c2c", fontWeight: 700 }}>{Number(product.price).toFixed(2)} {product.currency}</p>
              <p>{product.description || "No description provided."}</p>
              <small>{product.stores?.name || "ZAS MART Seller"} · {product.stock_quantity > 0 ? "In stock" : "Out of stock"}</small>
              <button onClick={() => {
                const existing = JSON.parse(localStorage.getItem("zas-mart-cart") || "[]");
                const found = existing.find((item: { product_id: string }) => item.product_id === product.id);
                if (found) found.quantity += 1;
                else existing.push({ product_id: product.id, quantity: 1 });
                localStorage.setItem("zas-mart-cart", JSON.stringify(existing));
                window.location.href = "/cart";
              }} style={{ width: "100%", padding: 11, marginTop: 12, border: 0, borderRadius: 7, background: "#123c2c", color: "white" }}>Add to Cart</button>
            </article>
          ))}
        </section>
      )}
      <p style={{ marginTop: 28 }}><a href="/">Back to Home</a></p>
    </main>
  );
}

const fieldStyle: React.CSSProperties = { width: "100%", padding: 12, border: "1px solid #ccd5cf", borderRadius: 7, background: "white" };
const panel: React.CSSProperties = { background: "white", padding: 16, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" };
