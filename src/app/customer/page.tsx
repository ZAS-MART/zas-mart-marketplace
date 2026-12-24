"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type CustomerOrder = {
  id: string;
  status: string;
  total: number;
  currency: string;
  created_at: string;
};

export default function CustomerPage() {
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError || !user) {
        window.location.href = "/login";
        return;
      }
      setEmail(user.email || "");
      const { data, error } = await supabase
        .from("orders")
        .select("id,status,total,currency,created_at")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);
      if (!active) return;
      if (error) setMessage("অর্ডারের তথ্য লোড করা যায়নি। পরে আবার চেষ্টা করুন।");
      else setOrders((data || []) as CustomerOrder[]);
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  const statusLabel: Record<string, string> = {
    pending: "অপেক্ষমাণ",
    paid: "পেমেন্ট সম্পন্ন",
    processing: "প্রস্তুত হচ্ছে",
    shipped: "পাঠানো হয়েছে",
    delivered: "ডেলিভারি সম্পন্ন",
    cancelled: "বাতিল",
    refunded: "ফেরত দেওয়া হয়েছে",
  };

  if (loading) return <main className="page-shell"><section className="panel">লোড হচ্ছে...</section></main>;

  return (
    <main className="page-shell">
      <section className="panel">
        <a className="brand" href="/">ZAS MART</a>
        <div className="form-actions" style={{ justifyContent: "space-between" }}>
          <h1>আমার অ্যাকাউন্ট</h1>
          <button className="outline-button" onClick={logout}>লগআউট</button>
        </div>
        <p className="muted">{email}</p>
        <div className="dashboard-grid">
          <div className="dashboard-card"><h3>কেনাকাটা</h3><a href="/#products">পণ্য দেখুন</a></div>
          <div className="dashboard-card"><h3>আমার কার্ট</h3><a href="/cart">কার্ট খুলুন</a></div>
        </div>
        <h2>আমার অর্ডার</h2>
        {message && <p className="notice" role="status">{message}</p>}
        {!message && orders.length === 0 && (
          <p className="muted">এখনো কোনো অর্ডার নেই। পণ্য দেখে কেনাকাটা শুরু করুন।</p>
        )}
        {orders.map((order) => (
          <article className="data-row" key={order.id}>
            <div className="form-actions" style={{ justifyContent: "space-between" }}>
              <b>অর্ডার #{order.id.slice(0, 8)}</b>
              <b>{order.currency === "BDT" ? "৳" : "RM"}{Number(order.total).toFixed(2)}</b>
            </div>
            <p>অবস্থা: {statusLabel[order.status] || order.status}</p>
            <p className="muted">{new Date(order.created_at).toLocaleString("bn-BD")}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
