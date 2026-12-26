"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Store = { id: string; name: string; country: string; currency: string; owner_id: string; created_at: string };
type Product = { id: string; name: string; price: number; currency: string; store_id: string; created_at: string };
type Order = { id: string; status: string; payment_status: string; total: number; currency: string; created_at: string; shipping_name: string | null; shipping_phone: string | null; shipping_address: string | null };

export default function OwnerDashboard() {
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => { checkOwner(); }, []);

  async function checkOwner() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please login with the Founder/Owner account.");
      setLoading(false);
      return;
    }
    const { data: profile, error } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (error || profile?.role !== "owner") {
      setMessage("Access denied. This dashboard is restricted to the Founder/Owner account.");
      setLoading(false);
      return;
    }
    setAuthorized(true);
    await loadQueue();
    setLoading(false);
  }

  async function loadQueue() {
    const [storeResult, productResult, orderResult] = await Promise.all([
      supabase.from("stores").select("id,name,country,currency,owner_id,created_at").eq("is_approved", false).order("created_at", { ascending: true }),
      supabase.from("products").select("id,name,price,currency,store_id,created_at").eq("status", "pending").order("created_at", { ascending: true }),
      supabase.from("orders").select("id,status,payment_status,total,currency,created_at,shipping_name,shipping_phone,shipping_address").order("created_at", { ascending: false }).limit(100),
    ]);
    if (storeResult.error) setMessage(storeResult.error.message);
    else setStores(storeResult.data || []);
    if (productResult.error) setMessage(productResult.error.message);
    else setProducts(productResult.data || []);
    if (orderResult.error) setMessage(orderResult.error.message);
    else setOrders((orderResult.data || []) as Order[]);
  }

  async function approveStore(id: string) {
    setBusy(id); setMessage("");
    const { error } = await supabase.rpc("owner_approve_store", { p_store_id: id });
    if (error) setMessage(error.message);
    else { setMessage("Store approved."); await loadQueue(); }
    setBusy("");
  }

  async function approveProduct(id: string) {
    setBusy(id); setMessage("");
    const { error } = await supabase.rpc("owner_approve_product", { p_product_id: id });
    if (error) setMessage(error.message);
    else { setMessage("Product approved and published."); await loadQueue(); }
    setBusy("");
  }

  async function updateOrder(order: Order) {
    setBusy(order.id); setMessage("");
    const { error } = await supabase.rpc("owner_update_order", {
      p_order_id: order.id,
      p_status: order.status,
      p_payment_status: order.payment_status,
    });
    if (error) setMessage(error.message);
    else { setMessage("Order updated."); await loadQueue(); }
    setBusy("");
  }

  function changeOrder(id: string, field: "status" | "payment_status", value: string) {
    setOrders((current) => current.map((order) => order.id === id ? { ...order, [field]: value } : order));
  }

  if (loading) return <main style={{ padding: 24 }}>Checking Owner access...</main>;
  if (!authorized) return <main style={{ padding: 24, fontFamily: "Arial" }}><h1>ZAS MART Owner</h1><p>{message}</p><a href="/login">Login</a></main>;

  return (
    <main style={{ minHeight: "100vh", padding: 20, background: "#f5f6fa", fontFamily: "Arial" }}>
      <header style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        <div><h1 style={{ color: "#123c2c" }}>ZAS MART</h1><h2>Founder / Owner Control</h2></div>
        <button onClick={async () => { await supabase.auth.signOut(); window.location.href = "/login"; }} style={button}>Logout</button>
      </header>
      <p>Only the account whose database role is exactly <strong>owner</strong> can use these controls.</p>
      {message && <p role="status">{message}</p>}
      <section style={panel}>
        <h3>Store Applications ({stores.length})</h3>
        {stores.length === 0 ? <p>No pending store applications.</p> : stores.map((store) => <article key={store.id} style={item}>
          <strong>{store.name}</strong><p>{store.country} · {store.currency}</p><small>Store ID: {store.id}</small>
          <button disabled={busy === store.id} onClick={() => approveStore(store.id)} style={button}>{busy === store.id ? "Working..." : "Approve Store"}</button>
        </article>)}
      </section>
      <section style={panel}>
        <h3>Product Reviews ({products.length})</h3>
        {products.length === 0 ? <p>No pending products.</p> : products.map((product) => <article key={product.id} style={item}>
          <strong>{product.name}</strong><p>{Number(product.price).toFixed(2)} {product.currency}</p><small>Product ID: {product.id}</small>
          <button disabled={busy === product.id} onClick={() => approveProduct(product.id)} style={button}>{busy === product.id ? "Working..." : "Approve & Publish"}</button>
        </article>)}
      </section>
      <section style={panel}>
        <h3>Orders ({orders.length}, latest 100)</h3>
        {orders.length === 0 ? <p>No orders yet.</p> : orders.map((order) => <article key={order.id} style={item}>
          <strong>Order #{order.id.slice(0, 8)} · {Number(order.total).toFixed(2)} {order.currency}</strong>
          <p>{order.shipping_name || "Customer"} · {order.shipping_phone || "No phone"}</p>
          <p>{order.shipping_address || "No delivery address"}</p>
          <label>Order Status</label>
          <select value={order.status} onChange={(e) => changeOrder(order.id, "status", e.target.value)} style={field}>
            {["pending","paid","processing","shipped","delivered","cancelled","refunded"].map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <label>Payment Status</label>
          <select value={order.payment_status} onChange={(e) => changeOrder(order.id, "payment_status", e.target.value)} style={field}>
            {["unpaid","pending","paid","failed","refunded"].map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <button disabled={busy === order.id} onClick={() => updateOrder(order)} style={button}>{busy === order.id ? "Saving..." : "Save Order Update"}</button>
        </article>)}
      </section>
      <p style={{ color: "#555" }}>Payment credentials, core security settings and Owner account settings are not exposed on this page.</p>
    </main>
  );
}

const panel: React.CSSProperties = { background: "white", padding: 18, borderRadius: 12, marginTop: 18 };
const item: React.CSSProperties = { border: "1px solid #e0e5e1", borderRadius: 8, padding: 14, marginTop: 12 };
const field: React.CSSProperties = { display: "block", width: "100%", padding: 10, margin: "6px 0 12px", border: "1px solid #ccc", borderRadius: 6 };
const button: React.CSSProperties = { padding: "10px 14px", background: "#123c2c", color: "white", border: 0, borderRadius: 6, marginTop: 10, cursor: "pointer" };
