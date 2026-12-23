
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Order = {
  id: string;
  status: string;
  total_amount: number;
  currency: string;
  created_at: string;
};

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    setLoading(true);

    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) {
      setMessage("Please login first.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("orders")
      .select("id, status, total_amount, currency, created_at")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setOrders((data || []) as Order[]);
    }

    setLoading(false);
  }

  return (
    <main style={{
      minHeight: "100vh",
      padding: 20,
      background: "#f5f6fa",
      fontFamily: "Arial"
    }}>
      <h1 style={{ color: "#123c2c" }}>ZAS MART</h1>
      <h2>Seller Orders</h2>

      <a href="/seller">Back to Seller Dashboard</a>

      {loading ? (
        <p>Loading orders...</p>
      ) : (
        <>
          {message && <p>{message}</p>}

          {orders.length === 0 ? (
            <p>No orders found.</p>
          ) : (
            orders.map((order) => (
              <div key={order.id} style={{
                background: "white",
                padding: 18,
                borderRadius: 10,
                marginTop: 15
              }}>
                <h3>Order ID: {order.id}</h3>
                <p>Status: {order.status}</p>
                <p>
                  Total: {order.total_amount} {order.currency}
                </p>
                <p>
                  Date: {new Date(order.created_at).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </>
      )}
    </main>
  );
}
