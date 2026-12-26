"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function SellerStorePage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [country, setCountry] = useState<"BD" | "MY">("MY");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [stores, setStores] = useState<any[]>([]);

  useEffect(() => { load(); }, []);

  async function load() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please login first.");
      setLoading(false);
      return;
    }
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (profile?.role !== "seller") {
      setMessage("This page is for seller accounts. Please create or use a Seller account.");
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.from("stores").select("id,name,country,currency,is_approved,is_active,created_at").eq("owner_id", user.id).order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    else setStores(data || []);
    setLoading(false);
  }

  async function createStore(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please login first.");
      setSaving(false);
      return;
    }
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (profile?.role !== "seller") {
      setMessage("Only seller accounts can apply for a store.");
      setSaving(false);
      return;
    }
    const currency = country === "BD" ? "BDT" : "MYR";
    const { error } = await supabase.from("stores").insert({
      owner_id: user.id, name, description, country, currency, is_approved: false, is_active: true
    });
    if (error) setMessage(error.message);
    else {
      setMessage("Store application submitted. The Founder/Owner must approve it before you can publish products.");
      setName("");
      setDescription("");
      await load();
    }
    setSaving(false);
  }

  return (
    <main style={{ minHeight: "100vh", padding: 20, background: "#f5f6fa", fontFamily: "Arial" }}>
      <section style={{ maxWidth: 650, margin: "20px auto", background: "white", padding: 22, borderRadius: 12 }}>
        <h1 style={{ color: "#123c2c" }}>ZAS MART</h1>
        <h2>Seller Store</h2>
        <a href="/seller">Back to Seller Dashboard</a>
        {loading ? <p>Loading...</p> : <>
          {message && <p>{message}</p>}
          {stores.map((store) => <div key={store.id} style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8, marginTop: 12 }}>
            <strong>{store.name}</strong>
            <p>{store.country} · {store.currency}</p>
            <p>Approval: {store.is_approved ? "Approved" : "Waiting for Owner approval"}</p>
            <p>Status: {store.is_active ? "Active" : "Inactive"}</p>
          </div>)}
          <h3 style={{ marginTop: 24 }}>Apply for a New Store</h3>
          <form onSubmit={createStore}>
            <label>Store Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} style={field} />
            <label>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...field, minHeight: 90 }} />
            <label>Store Country</label>
            <select value={country} onChange={(e) => setCountry(e.target.value as "BD" | "MY")} style={field}>
              <option value="MY">Malaysia (MYR)</option><option value="BD">Bangladesh (BDT)</option>
            </select>
            <button disabled={saving} style={button}>{saving ? "Submitting..." : "Submit Store Application"}</button>
          </form>
        </>}
        <p style={{ color: "#555", marginTop: 18 }}>A store remains unpublished until the Founder/Owner approves it.</p>
      </section>
    </main>
  );
}

const field: React.CSSProperties = { display: "block", width: "100%", padding: 12, margin: "8px 0 16px", border: "1px solid #ccc", borderRadius: 6 };
const button: React.CSSProperties = { width: "100%", padding: 13, background: "#123c2c", color: "white", border: 0, borderRadius: 6 };
