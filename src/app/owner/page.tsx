"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

type Store = { id: string; name: string; country: string; currency: string; is_approved: boolean; is_active: boolean; created_at: string; owner_id: string };
type Product = { id: string; name: string; price: number; currency: string; status: string; store_id: string; stock_quantity: number; created_at: string };
type Order = { id: string; country: string; currency: string; total: number; status: string; payment_method: string; payment_status: string; shipping_name: string; shipping_phone: string; created_at: string };
type Profile = { id: string; full_name: string | null; phone: string | null; country: string; role: string; created_at: string };
type Payout = { id: string; store_id: string; order_id: string; amount: number; currency: string; status: string; created_at: string };
type Tab = "overview" | "stores" | "products" | "orders" | "users" | "payouts" | "settings";

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "সারসংক্ষেপ", icon: "⌂" },
  { id: "stores", label: "দোকান", icon: "▣" },
  { id: "products", label: "পণ্য", icon: "◇" },
  { id: "orders", label: "অর্ডার", icon: "▤" },
  { id: "users", label: "ব্যবহারকারী", icon: "♙" },
  { id: "payouts", label: "পেআউট", icon: "৳" },
  { id: "settings", label: "সেটিংস", icon: "⚙" },
];

const money = (value: number, currency: string) => `${currency === "BDT" ? "৳" : "RM"}${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const dateText = (value: string) => value ? new Date(value).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" }) : "—";

export default function OwnerPage() {
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [counts, setCounts] = useState({ stores: 0, products: 0, orders: 0, users: 0, payouts: 0, categories: 0 });

  const loadData = useCallback(async () => {
    setRefreshing(true);
    setError("");
    const [s, p, o, u, pay, c] = await Promise.all([
      supabase.from("stores").select("id,name,country,currency,is_approved,is_active,created_at,owner_id").order("created_at", { ascending: false }).limit(150),
      supabase.from("products").select("id,name,price,currency,status,store_id,stock_quantity,created_at").order("created_at", { ascending: false }).limit(150),
      supabase.from("orders").select("id,country,currency,total,status,payment_method,payment_status,shipping_name,shipping_phone,created_at").order("created_at", { ascending: false }).limit(150),
      supabase.from("profiles").select("id,full_name,phone,country,role,created_at").order("created_at", { ascending: false }).limit(150),
      supabase.from("seller_payouts").select("id,store_id,order_id,amount,currency,status,created_at").order("created_at", { ascending: false }).limit(150),
      supabase.from("categories").select("id", { count: "exact", head: true }),
    ]);
    const failure = [s.error, p.error, o.error, u.error, pay.error, c.error].find(Boolean);
    if (failure) setError(failure.message || "ডাটা লোড করা যায়নি।");
    if (!s.error) setStores((s.data || []) as Store[]);
    if (!p.error) setProducts((p.data || []) as Product[]);
    if (!o.error) setOrders((o.data || []) as Order[]);
    if (!u.error) setUsers((u.data || []) as Profile[]);
    if (!pay.error) setPayouts((pay.data || []) as Payout[]);
    const [sc, pc, oc, uc, payc] = await Promise.all([
      supabase.from("stores").select("*", { count: "exact", head: true }),
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("seller_payouts").select("*", { count: "exact", head: true }),
    ]);
    setCounts({ stores: sc.count || 0, products: pc.count || 0, orders: oc.count || 0, users: uc.count || 0, payouts: payc.count || 0, categories: c.count || 0 });
    setRefreshing(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { window.location.href = "/login"; return; }
      const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
      if (!active) return;
      if (profileError || profile?.role !== "owner") { setAuthorized(false); setLoading(false); return; }
      setAuthorized(true);
      await loadData();
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, [loadData]);

  async function approveStore(id: string, approved: boolean) {
    setBusy(id); setMessage(""); setError("");
    const { error: actionError } = await supabase.rpc("owner_review_store", { p_store_id: id, p_approved: approved, p_active: approved });
    if (actionError) setError(actionError.message);
    else { setMessage(approved ? "দোকান অনুমোদিত হয়েছে।" : "দোকানটি অনুমোদন করা হয়নি।"); await loadData(); }
    setBusy("");
  }

  async function reviewProduct(id: string, status: "active" | "rejected") {
    setBusy(id); setMessage(""); setError("");
    const { error: actionError } = await supabase.rpc("owner_review_product", { p_product_id: id, p_status: status });
    if (actionError) setError(actionError.message);
    else { setMessage(status === "active" ? "পণ্য প্রকাশ করা হয়েছে।" : "পণ্য প্রত্যাখ্যান করা হয়েছে।"); await loadData(); }
    setBusy("");
  }

  const filteredStores = useMemo(() => stores.filter(x => `${x.name} ${x.country} ${x.currency}`.toLowerCase().includes(search.toLowerCase())), [stores, search]);
  const filteredProducts = useMemo(() => products.filter(x => `${x.name} ${x.status}`.toLowerCase().includes(search.toLowerCase())), [products, search]);
  const filteredOrders = useMemo(() => orders.filter(x => `${x.id} ${x.shipping_name} ${x.shipping_phone} ${x.status}`.toLowerCase().includes(search.toLowerCase())), [orders, search]);
  const filteredUsers = useMemo(() => users.filter(x => `${x.full_name || ""} ${x.phone || ""} ${x.role}`.toLowerCase().includes(search.toLowerCase())), [users, search]);

  if (loading) return <main className="owner-loading">ZAS MART Owner App লোড হচ্ছে…</main>;
  if (!authorized) return <main className="owner-denied"><div className="owner-login-card"><div className="owner-logo">Z</div><h1>Owner Access Only</h1><p>এই অ্যাপ শুধু Founder/Owner অ্যাকাউন্টের জন্য। আপনার অ্যাকাউন্টে Owner অনুমতি নেই।</p><a href="/login">Owner অ্যাকাউন্ট দিয়ে লগইন করুন</a><a href="/">ওয়েবসাইটে ফিরুন</a></div></main>;

  return (
    <main className="owner-app">
      <header className="owner-topbar">
        <a className="owner-brand" href="/owner"><span className="owner-brand-mark">Z</span><span>ZAS MART<small>FOUNDER CONTROL</small></span></a>
        <div className="owner-top-actions"><span className="owner-secure">● Owner Secure</span><button onClick={() => loadData()} disabled={refreshing} className="owner-refresh">{refreshing ? "লোড…" : "↻ রিফ্রেশ"}</button><button className="owner-logout" onClick={async () => { await supabase.auth.signOut(); window.location.href = "/login"; }}>লগআউট</button></div>
      </header>
      <div className="owner-layout">
        <aside className="owner-sidebar"><div className="owner-sidebar-title">কন্ট্রোল সেন্টার</div>{tabs.map(item => <button key={item.id} className={tab === item.id ? "owner-nav active" : "owner-nav"} onClick={() => { setTab(item.id); setSearch(""); }}><span>{item.icon}</span>{item.label}{item.id === "stores" && stores.some(x => !x.is_approved) ? <i>{stores.filter(x => !x.is_approved).length}</i> : null}{item.id === "products" && products.some(x => x.status === "pending") ? <i>{products.filter(x => x.status === "pending").length}</i> : null}</button>)}<div className="owner-sidebar-foot">ZAS MART<br/><small>Bangladesh · Malaysia</small></div></aside>
        <section className="owner-main">
          <div className="owner-heading"><div><div className="owner-kicker">FOUNDER / OWNER</div><h1>{tabs.find(x => x.id === tab)?.label}</h1><p>আপনার Marketplace-এর নিয়ন্ত্রণ এক জায়গায়।</p></div><span className="owner-live"><i/> LIVE DATA</span></div>
          {message && <div className="owner-alert success">{message}</div>}
          {error && <div className="owner-alert error">{error}</div>}
          {tab !== "overview" && tab !== "settings" && <input className="owner-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="নাম, আইডি বা তথ্য দিয়ে খুঁজুন…" />}
          {tab === "overview" && <>
            <div className="owner-stats">
              <div className="owner-stat"><span>মোট ব্যবহারকারী</span><b>{counts.users}</b><small>Customer + Seller + Owner</small></div>
              <div className="owner-stat"><span>মোট দোকান</span><b>{counts.stores}</b><small>{stores.filter(x => !x.is_approved).length} অনুমোদনের অপেক্ষায়</small></div>
              <div className="owner-stat"><span>মোট পণ্য</span><b>{counts.products}</b><small>{products.filter(x => x.status === "pending").length} রিভিউ বাকি</small></div>
              <div className="owner-stat"><span>মোট অর্ডার</span><b>{counts.orders}</b><small>সাম্প্রতিক ১৫০টি দেখানো হয়</small></div>
              <div className="owner-stat"><span>পেআউট রেকর্ড</span><b>{counts.payouts}</b><small>পেমেন্ট স্বয়ংক্রিয়ভাবে করা হয় না</small></div>
              <div className="owner-stat"><span>ক্যাটাগরি</span><b>{counts.categories}</b><small>সক্রিয়/নিষ্ক্রিয় সব</small></div>
            </div>
            <div className="owner-two-col"><section className="owner-card"><div className="owner-card-head"><h2>দোকানের আবেদন</h2><button onClick={() => setTab("stores")}>সব দেখুন →</button></div>{stores.filter(x => !x.is_approved).slice(0,5).map(x => <div className="owner-mini-row" key={x.id}><div><b>{x.name}</b><small>{x.country} · {x.currency}</small></div><span className="owner-status pending">Pending</span></div>)}{!stores.some(x => !x.is_approved) && <p className="owner-empty">নতুন আবেদন নেই।</p>}</section><section className="owner-card"><div className="owner-card-head"><h2>সাম্প্রতিক অর্ডার</h2><button onClick={() => setTab("orders")}>সব দেখুন →</button></div>{orders.slice(0,5).map(x => <div className="owner-mini-row" key={x.id}><div><b>#{x.id.slice(0,8)}</b><small>{x.shipping_name || "Customer"} · {dateText(x.created_at)}</small></div><strong>{money(x.total,x.currency)}</strong></div>)}{orders.length === 0 && <p className="owner-empty">এখনো অর্ডার নেই।</p>}</section></div>
          </>}
          {tab === "stores" && <section className="owner-card"><h2>সব দোকান ({counts.stores})</h2>{filteredStores.map(x => <article className="owner-record" key={x.id}><div className="owner-record-info"><b>{x.name}</b><small>{x.country} · {x.currency} · {dateText(x.created_at)}</small><small>Owner ID: {x.owner_id.slice(0,12)}…</small><span className={x.is_approved ? "owner-status approved" : "owner-status pending"}>{x.is_approved ? "অনুমোদিত" : "অনুমোদন বাকি"} · {x.is_active ? "সক্রিয়" : "বন্ধ"}</span></div>{!x.is_approved && <div className="owner-record-actions"><button disabled={!!busy} onClick={() => approveStore(x.id,true)}>{busy===x.id?"অপেক্ষা…":"অনুমোদন"}</button><button className="reject" disabled={!!busy} onClick={() => approveStore(x.id,false)}>প্রত্যাখ্যান</button></div>}</article>)}{filteredStores.length===0 && <p className="owner-empty">কোনো দোকান পাওয়া যায়নি।</p>}</section>}
          {tab === "products" && <section className="owner-card"><h2>সব পণ্য ({counts.products})</h2>{filteredProducts.map(x => <article className="owner-record" key={x.id}><div className="owner-record-info"><b>{x.name}</b><small>{money(x.price,x.currency)} · স্টক {x.stock_quantity} · {dateText(x.created_at)}</small><small>Store: {x.store_id.slice(0,12)}…</small><span className={x.status==="active"?"owner-status approved":x.status==="pending"?"owner-status pending":"owner-status neutral"}>{x.status}</span></div>{x.status==="pending" && <div className="owner-record-actions"><button disabled={!!busy} onClick={() => reviewProduct(x.id,"active")}>{busy===x.id?"অপেক্ষা…":"প্রকাশ"}</button><button className="reject" disabled={!!busy} onClick={() => reviewProduct(x.id,"rejected")}>প্রত্যাখ্যান</button></div>}</article>)}{filteredProducts.length===0 && <p className="owner-empty">কোনো পণ্য পাওয়া যায়নি।</p>}</section>}
          {tab === "orders" && <section className="owner-card"><h2>অর্ডার তালিকা ({counts.orders})</h2><p className="owner-note">এখানে অর্ডার দেখা যাবে। পেমেন্ট বা ডেলিভারি নিশ্চিত না করে অর্ডারের অবস্থা পরিবর্তনের বাটন রাখা হয়নি।</p>{filteredOrders.map(x => <article className="owner-record" key={x.id}><div className="owner-record-info"><b>অর্ডার #{x.id.slice(0,8)} · {money(x.total,x.currency)}</b><small>{x.shipping_name} · {x.shipping_phone}</small><small>{x.country} · {x.payment_method || "—"} · Payment: {x.payment_status || "—"}</small><small>{dateText(x.created_at)}</small><span className="owner-status neutral">{x.status}</span></div></article>)}{filteredOrders.length===0 && <p className="owner-empty">কোনো অর্ডার পাওয়া যায়নি।</p>}</section>}
          {tab === "users" && <section className="owner-card"><h2>ব্যবহারকারী ({counts.users})</h2><p className="owner-note">নিরাপত্তার জন্য এখানে ব্যক্তিগত লগইন ইমেইল দেখানো হয় না। Role পরিবর্তন এই স্ক্রিন থেকে খোলা হয়নি।</p>{filteredUsers.map(x => <article className="owner-record" key={x.id}><div className="owner-record-info"><b>{x.full_name || "নাম দেওয়া হয়নি"}</b><small>{x.phone || "ফোন নেই"} · {x.country}</small><small>ID: {x.id.slice(0,16)}… · {dateText(x.created_at)}</small><span className="owner-status neutral">{x.role}</span></div></article>)}{filteredUsers.length===0 && <p className="owner-empty">কোনো ব্যবহারকারী পাওয়া যায়নি।</p>}</section>}
          {tab === "payouts" && <section className="owner-card"><h2>Seller Payouts ({counts.payouts})</h2><p className="owner-note">এগুলো পেআউট রেকর্ড। ব্যাংক/মোবাইল ওয়ালেটে টাকা পাঠানোর ব্যবস্থা এখনো সংযুক্ত নয়।</p>{payouts.map(x => <article className="owner-record" key={x.id}><div className="owner-record-info"><b>{money(x.amount,x.currency)}</b><small>Store: {x.store_id.slice(0,12)}… · Order: {x.order_id.slice(0,8)}…</small><small>{dateText(x.created_at)}</small><span className="owner-status neutral">{x.status}</span></div></article>)}{payouts.length===0 && <p className="owner-empty">এখনো পেআউট রেকর্ড নেই।</p>}</section>}
          {tab === "settings" && <div className="owner-settings-grid"><section className="owner-card"><h2>Owner Security</h2><p>Founder/Owner ছাড়া কেউ মূল Security Settings পরিবর্তন করতে পারবে না। Seller/Admin role দিয়ে এই Owner App খোলা যাবে না।</p><span className="owner-status approved">Owner role verification ON</span></section><section className="owner-card"><h2>Payment Settings</h2><p>বাংলাদেশের অনলাইন Payment Gateway এখনো Merchant Account ও Credentials ছাড়া চালু করা হয়নি। Cash on Delivery অর্ডার তৈরি করা যায়।</p><span className="owner-status pending">Online payment not connected</span></section><section className="owner-card"><h2>Marketplace</h2><p>দেশ: Bangladesh ও Malaysia<br/>মুদ্রা: BDT ও MYR<br/>ক্যাটাগরি: {counts.categories}</p></section><section className="owner-card"><h2>অ্যাপ ইনস্টল</h2><p>Chrome মেনু থেকে “Install app” বা “Add to Home screen” চাপলে ফোনে Owner App যোগ হবে।</p></section></div>}
          <div className="owner-footer-note">ZAS MART Owner Console · সংবেদনশীল পরিবর্তন Owner অনুমতি ও ডাটাবেস নিরাপত্তা দিয়ে সুরক্ষিত।</div>
        </section>
      </div>
      <nav className="owner-mobile-nav">{tabs.slice(0,5).map(x => <button key={x.id} className={tab===x.id?"selected":""} onClick={() => {setTab(x.id);setSearch("");}}><span>{x.icon}</span>{x.label}</button>)}</nav>
    </main>
  );
}
