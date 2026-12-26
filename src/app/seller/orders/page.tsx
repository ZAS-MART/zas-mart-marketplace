"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Order = { id: string; status: string; total: number; currency: string; created_at: string; payment_status: string };

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => { loadOrders(); }, []);

  async function loadOrders() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please login first.");
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.from("orders")
      .select("id,status,total,currency,created_at,payment_status")
      .order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    else setOrders((data || []) as Order[]);
    setLoading(false);
  }

  return (
    <main style={{ minHeight: "100vh", padding: 20, background: "#f5f6fa", fontFamily: "Arial" }}>
      <h1 style={{ color: "#123c2c" }}>ZAS MART</h1><h2>Seller Orders</h2>
      <a href="/seller">Back to Seller Dashboard</a>
      {loading ? <p>Loading orders...</p> : <>
        {message && <p>{message}</p>}
        {orders.length === 0 ? <p>No seller orders found yet.</p> : orders.map((order) => (
          <article key={order.id} style={{ background: "white", padding: 18, borderRadius: 10, marginTop: 15 }}>
            <strong>Order #{order.id.slice(0, 8)}</strong>
            <p>Status: {order.status}</p>
            <p>Payment: {order.payment_status}</p>
            <p>Total order value: {Number(order.total).toFixed(2)} {order.currency}</p>
            <p>Date: {new Date(order.created_at).toLocaleDateString()}</p>
          </article>
        ))}
      </>}
    </main>
  );
}
