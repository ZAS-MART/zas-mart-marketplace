"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setReady(Boolean(data.session));
      if (!data.session) setMessage("Open the password reset link from your email again.");
    });
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setMessage("Passwords do not match.");
      return;
    }
    setSaving(true);
    setMessage("");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setMessage(error.message);
    else {
      setMessage("Password updated. Please log in with your new password.");
      await supabase.auth.signOut();
      setTimeout(() => { window.location.href = "/login"; }, 1200);
    }
    setSaving(false);
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20, background: "#f5f6fa", fontFamily: "Arial" }}>
      <section style={{ width: "100%", maxWidth: 420, background: "white", padding: 24, borderRadius: 12 }}>
        <h1 style={{ color: "#123c2c" }}>ZAS MART</h1>
        <h2>Reset Password</h2>
        {ready ? <form onSubmit={submit}>
          <label>New Password</label>
          <input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} style={field} />
          <label>Confirm New Password</label>
          <input required minLength={8} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} style={field} />
          <button disabled={saving} style={button}>{saving ? "Saving..." : "Update Password"}</button>
        </form> : null}
        {message && <p role="status">{message}</p>}
        <a href="/login">Back to Login</a>
      </section>
    </main>
  );
}

const field: React.CSSProperties = { display: "block", width: "100%", padding: 12, margin: "8px 0 16px", border: "1px solid #ccc", borderRadius: 6, boxSizing: "border-box" };
const button: React.CSSProperties = { width: "100%", padding: 13, background: "#123c2c", color: "white", border: 0, borderRadius: 6 };
