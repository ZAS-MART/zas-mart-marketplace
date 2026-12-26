"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function SellerPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
      setLoading(false);
    }

    loadUser();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  if (loading) {
    return <main style={{ padding: 30 }}>Loading...</main>;
  }

  if (!user) {
    return (
      <main style={{ padding: 30, textAlign: "center" }}>
        <h1>Please Login First</h1>
        <a href="/login">Login</a>
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      padding: 25,
      background: "#f5f6fa",
      fontFamily: "Arial"
    }}>
      <h1 style={{ color: "#123c2c" }}>ZAS MART</h1>
      <h2>Seller Dashboard</h2>

      <div style={{
        background: "white",
        padding: 20,
        borderRadius: 12,
        marginTop: 20
      }}>
        <h3>Welcome Seller!</h3>
        <p>{user.email}</p>
      </div>

      <div style={{
        background: "white",
        padding: 20,
        borderRadius: 12,
        marginTop: 15
      }}>
        <h3>My Products</h3>
        <p>Submit products after your store is approved.</p>
        <a href="/seller/products">Add / Manage Products</a>
      </div>

      <div style={{
        background: "white",
        padding: 20,
        borderRadius: 12,
        marginTop: 15
      }}>
        <h3>My Orders</h3>
        <a href="/seller/orders">View Seller Orders</a>
      </div>

      <div style={{
        background: "white",
        padding: 20,
        borderRadius: 12,
        marginTop: 15
      }}>
        <h3>Store Management</h3>
        <p>Apply for a store and check approval status.</p>
        <a href="/seller/store">Open Seller Store</a>
      </div>

      <button
        onClick={handleLogout}
        style={{
          marginTop: 20,
          padding: 12,
          background: "#123c2c",
          color: "white",
          border: "none",
          borderRadius: 6
        }}
      >
        Logout
      </button>
    </main>
  );
}
