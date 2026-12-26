"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Store = { id: string; name: string; is_approved: boolean; is_active: boolean; country: string; currency: string };

export default function SellerPage() {
  const [email, setEmail] = useState("");
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => { void loadSeller(); }, []);

  async function loadSeller() {
    setLoading(true);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      setMessage("Please log in with your Seller account.");
      setLoading(false);
      return;
    }
    const { data: profile, error: profileError } = await supabase
      .from("profiles").select("role").eq("id", user.id).single();
    if (profileError || profile?.role !== "seller") {
      setMessage("Access denied. This dashboard is for Seller accounts only.");
      setLoading(false);
      return;
    }
    setEmail(user.email || "");
    const { data, error } = await supabase
      .from("stores")
      .select("id,name,is_approved,is_active,country,currency")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    else setStores((data || []) as Store[]);
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  if (loading) return <main style={{ padding: 30 }}>Checking Seller access...</main>;
  if (message && !email) return <main style={{ padding: 30, textAlign: "center" }}>
    <h1>ZAS MART</h1><p role="alert">{message}</p><a href="/login">Login</a>
  </main>;

  return (
    <main style={{ minHeight: "100vh", padding: 25, background: "#f5f6fa", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ color: "#123c2c" }}>ZAS MART</h1>
      <h2>Seller Dashboard</h2>
      <p>Signed in as {email}</p>
      {message && <p role="alert">{message}</p>}
      <section style={panel}>
        <h3>My Stores ({stores.length})</h3>
        {stores.length === 0 ? <p>No store application yet. Apply for a store to start selling.</p> : stores.map((store) => (
          <article key={store.id} style={item}>
            <strong>{store.name}</strong>
            <p>{store.country} · {store.currency}</p>
            <p>Approval: {store.is_approved ? "Approved" : "Pending Founder/Owner approval"}</p>
            <p>Status: {store.is_active ? "Active" : "Inactive"}</p>
          </article>
        ))}
        <a href="/seller/store">Apply / Manage Stores</a>
      </section>
      <section style={panel}>
        <h3>My Products</h3>
        <p>Only products submitted through an approved, active store can be reviewed for publication.</p>
        <a href="/seller/products">Add / Manage Products</a>
      </section>
      <section style={panel}>
        <h3>My Orders</h3>
        <a href="/seller/orders">View Seller Orders</a>
      </section>
      <button onClick={handleLogout} style={button}>Logout</button>
    </main>
  );
}

const panel: React.CSSProperties = { background: "white", padding: 20, borderRadius: 12, marginTop: 16 };
const item: React.CSSProperties = { border: "1px solid #e1e5e2", padding: 12, borderRadius: 8, marginTop: 10 };
const button: React.CSSProperties = { marginTop: 20, padding: 12, background: "#123c2c", color: "white", border: 0, borderRadius: 6 };
