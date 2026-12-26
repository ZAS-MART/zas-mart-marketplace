"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setMessage(error.message);
    } else if (data.user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
      if (profile?.role === "owner") window.location.href = "/owner";
      else if (profile?.role === "seller") window.location.href = "/seller";
      else window.location.href = "/customer";
      return;
    }

    setLoading(false);
  }

  async function handleForgotPassword() {
    if (!email) {
      setMessage("Please enter your email first.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "https://zas-mart-marketplace.vercel.app/reset-password",
    });

    setMessage(
      error ? error.message : "Password reset link sent. Check your email."
    );

    setLoading(false);
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#f5f6fa",
      fontFamily: "Arial",
      padding: "20px"
    }}>
      <div style={{
        background: "white",
        padding: "30px",
        borderRadius: "12px",
        width: "90%",
        maxWidth: "400px"
      }}>
        <h1 style={{ color: "#123c2c", textAlign: "center" }}>
          ZAS MART
        </h1>

        <h2 style={{ textAlign: "center" }}>Login</h2>

        <form onSubmit={handleLogin}>
          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: "12px", margin: "10px 0 20px" }}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: "12px", margin: "10px 0 20px" }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px",
              background: "#123c2c",
              color: "white",
              border: "none",
              borderRadius: "6px"
            }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p style={{ textAlign: "center" }}>
          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={loading}
            style={{
              background: "none",
              border: "none",
              color: "#123c2c",
              textDecoration: "underline",
              cursor: "pointer",
              marginTop: "15px"
            }}
          >
            Forgot Password?
          </button>
        </p>

        <p style={{ textAlign: "center" }}>{message}</p>

        <p style={{ textAlign: "center" }}>
          Don't have an account? <a href="/signup">Sign Up</a>
        </p>
      </div>
    </main>
  );
}
