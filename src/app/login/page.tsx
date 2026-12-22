"use client";

import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#f5f6fa",
      fontFamily: "Arial"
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

        <form>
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
            style={{
              width: "100%",
              padding: "13px",
              background: "#123c2c",
              color: "white",
              border: "none",
              borderRadius: "6px"
            }}
          >
            Login
          </button>
        </form>

        <p style={{ textAlign: "center" }}>
          Don't have an account? <a href="/signup">Sign Up</a>
        </p>
      </div>
    </main>
  );
}
