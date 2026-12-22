"use client";

import { useState } from "react";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");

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
        width: "100%",
        maxWidth: "420px"
      }}>
        <h1 style={{ color: "#123c2c", textAlign: "center" }}>
          ZAS MART
        </h1>

        <h2 style={{ textAlign: "center" }}>Create Account</h2>

        <form>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ width: "100%", padding: "12px", margin: "10px 0 20px" }}
          />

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
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            style={{ width: "100%", padding: "12px", margin: "10px 0 20px" }}
          />

          <label>Account Type</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{ width: "100%", padding: "12px", margin: "10px 0 20px" }}
          >
            <option value="customer">Customer</option>
            <option value="seller">Seller</option>
          </select>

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
            Sign Up
          </button>
        </form>

        <p style={{ textAlign: "center" }}>
          Already have an account? <a href="/login">Login</a>
        </p>
      </div>
    </main>
  );
}
