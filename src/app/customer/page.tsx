"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Order = { id: string; status: string; total: number; currency: string; created_at: string; payment_status: string };

export default function CustomerPage() {
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);
      if (currentUser) {
        const { data, error } = await supabase.from("orders")
          .select("id,status,total,currency,created_at,payment_status")
          .eq("customer_id", currentUser.id)
          .order("created_at", { ascending: false });
        if (error) setMessage(error.message);
        else setOrders((data || []) as Order[]);
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <main style={{ padding: 30 }}>Loading...</main>;
  if (!user) return <main style={{ padding: 30, textAlign: "center" }}><h1>Please Login First</h1><a href="/login">Login</a></main>;

  return (
    <main style={{ minHeight: "100vh", padding: 25, background: "#f5f6fa", fontFamily: "Arial" }}>
      <h1 style={{ color: "#123c2c" }}>ZAS MART</h1><h2>Customer Dashboard</h2>
      <p>Welcome, {user.email}</p>
      <section style={panel}><h3>My Account</h3><p>Email: {user.email}</p><a href="/">Go to Home</a></section>
      <section style={panel}><h3>My Orders ({orders.length})</h3>
        {message && <p>{message}</p>}
        {orders.length === 0 ? <p>You have no orders yet.</p> : orders.map((order) => <article key={order.id} style={item}>
          <strong>Order #{order.id.slice(0, 8)}</strong><p>Status: {order.status}</p>
          <p>Payment: {order.payment_status}</p><p>Total: {Number(order.total).toFixed(2)} {order.currency}</p>
          <small>{new Date(order.created_at).toLocaleDateString()}</small>
        </article>)}
      </section>
      <section style={panel}><h3>Shop Products</h3><a href="/products">Browse Products</a></section>
    </main>
  );
}

const panel: React.CSSProperties = { background: "white", padding: 20, borderRadius: 12, marginTop: 15 };
const item: React.CSSProperties = { border: "1px solid #e1e5e2", padding: 14, borderRadius: 8, marginTop: 10 };
