
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function CustomerPage() {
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

  if (loading) return <main style={{padding: 30}}>Loading...</main>;

  if (!user) {
    return (
      <main style={{padding: 30, textAlign: "center"}}>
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
      <h1 style={{color: "#123c2c"}}>ZAS MART</h1>
      <h2>Customer Dashboard</h2>
      <p>Welcome, {user.email}</p>

      <div style={{
        background: "white",
        padding: 20,
        borderRadius: 12,
        marginTop: 20
      }}>
        <h3>My Account</h3>
        <p>Email: {user.email}</p>
        <a href="/">Go to Home</a>
      </div>

      <div style={{
        background: "white",
        padding: 20,
        borderRadius: 12,
        marginTop: 15
      }}>
        <h3>My Orders</h3>
        <p>You have no orders yet.</p>
      </div>

      <div style={{
        background: "white",
        padding: 20,
        borderRadius: 12,
        marginTop: 15
      }}>
        <h3>Shop Products</h3>
        <a href="/">Browse Products</a>
      </div>
    </main>
  );
}
