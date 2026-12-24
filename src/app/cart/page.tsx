"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

type CartItem = { productId: string; name: string; price: number; currency: string; quantity: number };

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [user, setUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [country, setCountry] = useState("MY");
  const [shippingName, setShippingName] = useState("");
  const [shippingPhone, setShippingPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("zas-mart-cart") || "[]");
      setItems(Array.isArray(saved) ? saved : []);
    } catch {
      setItems([]);
    }

    let active = true;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!active) return;
      setUser(!!data.user);
      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("country, full_name, phone")
          .eq("id", data.user.id)
          .maybeSingle();
        if (!active) return;
        if (profile?.country) setCountry(profile.country);
        if (profile?.full_name) setShippingName(profile.full_name);
        if (profile?.phone) setShippingPhone(profile.phone);
      }
    });
    return () => { active = false; };
  }, []);

  const currencies = [...new Set(items.map((item) => item.currency))];
  const estimatedTotals = useMemo(
    () => currencies.map((currency) => ({
      currency,
      total: items.filter((item) => item.currency === currency)
        .reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0),
    })),
    [items]
  );

  function save(next: CartItem[]) {
    setItems(next);
    localStorage.setItem("zas-mart-cart", JSON.stringify(next));
    setMessage("");
  }

  function change(productId: string, quantity: number) {
    if (quantity < 1) {
      save(items.filter((item) => item.productId !== productId));
      return;
    }
    save(items.map((item) => item.productId === productId ? { ...item, quantity } : item));
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!user) {
      window.location.href = "/login";
      return;
    }
    if (!items.length) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc("create_customer_order", {
        p_country: country,
        p_shipping_name: shippingName.trim(),
        p_shipping_phone: shippingPhone.trim(),
        p_shipping_address: shippingAddress.trim(),
        p_items: items.map((item) => ({
          product_id: item.productId,
          quantity: Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1))),
        })),
      });
      if (error) throw error;
      const order = data as { order_id?: string; currency?: string; total?: number; status?: string };
      if (!order?.order_id) throw new Error("অর্ডার নম্বর পাওয়া যায়নি। অনুগ্রহ করে অর্ডার তালিকা পরীক্ষা করুন।");
      localStorage.removeItem("zas-mart-cart");
      setItems([]);
      setMessage(
        `অর্ডার সফলভাবে তৈরি হয়েছে। অর্ডার নম্বর: ${order.order_id}। মোট: ${order.currency === "BDT" ? "৳" : "RM"}${Number(order.total || 0).toFixed(2)}। পেমেন্ট: Cash on Delivery (এখন কোনো টাকা কাটা হয়নি)।`
      );
    } catch (error) {
      const detail = error instanceof Error ? error.message : "অর্ডার তৈরি করা যায়নি।";
      setMessage(detail);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="panel">
        <a className="brand" href="/">ZAS MART</a>
        <h1>আপনার কার্ট</h1>
        {items.length === 0 ? (
          <p className="muted">কার্ট খালি। <a className="text-link" href="/#products">পণ্য দেখুন</a></p>
        ) : (
          <>
            {items.map((item) => (
              <article className="data-row" key={item.productId}>
                <div className="form-actions" style={{ justifyContent: "space-between" }}>
                  <b>{item.name}</b>
                  <b>{item.currency === "BDT" ? "৳" : "RM"}{(Number(item.price) * Number(item.quantity)).toFixed(2)}</b>
                </div>
                <p className="muted">কার্টের আনুমানিক প্রতি পিস: {item.currency === "BDT" ? "৳" : "RM"}{Number(item.price).toFixed(2)}</p>
                <div className="form-actions">
                  <button type="button" className="outline-button" onClick={() => change(item.productId, item.quantity - 1)} aria-label="পরিমাণ কমান">−</button>
                  <b>{item.quantity}</b>
                  <button type="button" className="outline-button" onClick={() => change(item.productId, item.quantity + 1)} aria-label="পরিমাণ বাড়ান">+</button>
                  <button type="button" className="danger-button" onClick={() => change(item.productId, 0)}>সরান</button>
                </div>
              </article>
            ))}
            <h2>আনুমানিক সাবটোটাল</h2>
            {estimatedTotals.map(({ currency, total }) => (
              <p key={currency}><b>{currency === "BDT" ? "৳" : "RM"}{total.toFixed(2)} {currency}</b></p>
            ))}
            <p className="muted">চূড়ান্ত দাম ও স্টক সার্ভারে যাচাই হবে। এই মুহূর্তে অনলাইন পেমেন্ট নেওয়া হচ্ছে না।</p>

            <form onSubmit={checkout} className="form-stack">
              <h2>ডেলিভারির তথ্য</h2>
              <label htmlFor="shipping-country">দেশ</label>
              <select id="shipping-country" value={country} onChange={(event) => setCountry(event.target.value)} required>
                <option value="MY">Malaysia</option>
                <option value="BD">Bangladesh</option>
              </select>

              <label htmlFor="shipping-name">প্রাপকের নাম</label>
              <input id="shipping-name" value={shippingName} onChange={(event) => setShippingName(event.target.value)} minLength={2} maxLength={120} autoComplete="name" required />

              <label htmlFor="shipping-phone">ফোন নম্বর</label>
              <input id="shipping-phone" type="tel" value={shippingPhone} onChange={(event) => setShippingPhone(event.target.value)} minLength={6} maxLength={30} autoComplete="tel" required />

              <label htmlFor="shipping-address">সম্পূর্ণ ঠিকানা</label>
              <textarea id="shipping-address" value={shippingAddress} onChange={(event) => setShippingAddress(event.target.value)} minLength={8} maxLength={500} rows={3} autoComplete="street-address" required />

              <h2>পেমেন্ট</h2>
              <p className="notice">Cash on Delivery — অর্ডার তৈরি করার সময় কোনো টাকা কাটা হবে না। ডেলিভারি/ক্যাশ সংগ্রহের কার্যক্রম এখনো আলাদাভাবে সেটআপ ও পরীক্ষা করতে হবে।</p>
              <button className="primary-button" type="submit" disabled={loading}>
                {loading ? "অর্ডার তৈরি হচ্ছে..." : "অর্ডার নিশ্চিত করুন"}
              </button>
            </form>
          </>
        )}
        {message && <p className="notice" role="status" aria-live="polite">{message}</p>}
        <p><a className="text-link" href="/">কেনাকাটায় ফিরুন</a></p>
      </section>
    </main>
  );
}
