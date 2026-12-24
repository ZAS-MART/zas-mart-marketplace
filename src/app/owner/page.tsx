"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type StoreRequest = { id: string; name: string; country: string; currency: string; created_at?: string };
type ProductRequest = { id: string; name: string; price: number; currency: string; status: string; store_id: string };

export default function OwnerPage() {
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [stores, setStores] = useState<StoreRequest[]>([]);
  const [products, setProducts] = useState<ProductRequest[]>([]);
  const [message, setMessage] = useState("");

  async function loadQueues() {
    const [storeResult, productResult] = await Promise.all([
      supabase.from("stores").select("id,name,country,currency,created_at").eq("is_approved", false).order("created_at", { ascending: true }),
      supabase.from("products").select("id,name,price,currency,status,store_id").eq("status", "pending").order("created_at", { ascending: true }),
    ]);
    if (storeResult.error || productResult.error) {
      setMessage("অনুমোদনের তালিকা লোড করা যায়নি। Owner অনুমতি ও ডাটাবেস সংযোগ পরীক্ষা করুন।");
      return;
    }
    setStores((storeResult.data || []) as StoreRequest[]);
    setProducts((productResult.data || []) as ProductRequest[]);
  }

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { window.location.href = "/login"; return; }
      const { data: profile, error } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
      if (!active) return;
      if (error || profile?.role !== "owner") {
        setAuthorized(false);
        setLoading(false);
        return;
      }
      setAuthorized(true);
      await loadQueues();
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  async function approveStore(id: string) {
    setBusy(id); setMessage("");
    const { error } = await supabase.rpc("owner_review_store", { p_store_id: id, p_approved: true, p_active: true });
    setMessage(error ? error.message : "দোকান অনুমোদিত হয়েছে।");
    if (!error) await loadQueues();
    setBusy("");
  }

  async function reviewProduct(id: string, status: "active" | "rejected") {
    setBusy(id); setMessage("");
    const { error } = await supabase.rpc("owner_review_product", { p_product_id: id, p_status: status });
    setMessage(error ? error.message : status === "active" ? "পণ্য প্রকাশ করা হয়েছে।" : "পণ্য প্রত্যাখ্যান করা হয়েছে।");
    if (!error) await loadQueues();
    setBusy("");
  }

  if (loading) return <main className="page-shell"><section className="panel">লোড হচ্ছে...</section></main>;
  if (!authorized) return <main className="page-shell"><section className="panel"><a className="brand" href="/">ZAS MART</a><h1>Owner Access</h1><p className="notice">এই প্যানেল শুধু Founder/Owner অ্যাকাউন্টের জন্য। Admin বা Seller অ্যাকাউন্ট দিয়ে প্রবেশ করা যাবে না।</p><a className="text-link" href="/">হোমে ফিরুন</a></section></main>;

  return (
    <main className="page-shell">
      <section className="panel">
        <a className="brand" href="/">ZAS MART</a>
        <h1>Founder / Owner Panel</h1>
        <p className="muted">দোকান ও পণ্যের অনুমোদন। নিরাপত্তা, পেমেন্ট এবং Owner অ্যাকাউন্টের নিয়ন্ত্রণ শুধু Owner-এর জন্য সংরক্ষিত।</p>
        {message && <p className="notice" role="status">{message}</p>}
        <h2>দোকানের আবেদন ({stores.length})</h2>
        {stores.length === 0 ? <p className="muted">নতুন দোকানের আবেদন নেই।</p> : stores.map((store) => (
          <article className="data-row" key={store.id}>
            <b>{store.name}</b><p>{store.country} · {store.currency}</p>
            <button className="primary-button" disabled={!!busy} onClick={() => approveStore(store.id)}>{busy === store.id ? "অপেক্ষা করুন..." : "দোকান অনুমোদন করুন"}</button>
          </article>
        ))}
        <h2>পণ্যের আবেদন ({products.length})</h2>
        {products.length === 0 ? <p className="muted">নতুন পণ্যের আবেদন নেই।</p> : products.map((product) => (
          <article className="data-row" key={product.id}>
            <b>{product.name}</b><p>{product.currency === "BDT" ? "৳" : "RM"}{Number(product.price).toFixed(2)} · {product.status}</p>
            <div className="form-actions">
              <button className="primary-button" disabled={!!busy} onClick={() => reviewProduct(product.id, "active")}>{busy === product.id ? "অপেক্ষা করুন..." : "প্রকাশ করুন"}</button>
              <button className="danger-button" disabled={!!busy} onClick={() => reviewProduct(product.id, "rejected")}>প্রত্যাখ্যান</button>
            </div>
          </article>
        ))}
        <p><a className="text-link" href="/">ওয়েবসাইট দেখুন</a></p>
      </section>
    </main>
  );
}
