"use client";

import { useEffect,useState } from "react";
import { supabase } from "../lib/supabase";

type Store={id:string;name:string;country:string;currency:string;is_approved:boolean;is_active:boolean};
export default function SellerPage(){
 const [userId,setUserId]=useState("");const [email,setEmail]=useState("");const [role,setRole]=useState("");
 const [stores,setStores]=useState<Store[]>([]);const [name,setName]=useState("");const [country,setCountry]=useState("BD");
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [message,setMessage]=useState("");
 async function load(){
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){setLoading(false);return;}setUserId(user.id);setEmail(user.email||"");
  const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
  setRole(profile?.role||"customer");
  const {data,error}=await supabase.from("stores").select("id,name,country,currency,is_approved,is_active").eq("owner_id",user.id);
  if(error)setMessage(error.message);else setStores((data||[]) as Store[]);
  setLoading(false);
 }
 useEffect(()=>{load();},[]);
 async function createStore(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setSaving(true);setMessage("");
  const {error}=await supabase.from("stores").insert({owner_id:userId,name:name.trim(),country,currency:country==="BD"?"BDT":"MYR",is_approved:false,is_active:true});
  if(error)setMessage(error.message);else{setName("");setMessage("দোকানের আবেদন জমা হয়েছে। Owner অনুমোদন করলে পণ্য যোগ করতে পারবেন।");await load();}
  setSaving(false);
 }
 async function logout(){await supabase.auth.signOut();window.location.href="/";}
 if(loading)return <main className="page-shell">লোড হচ্ছে...</main>;
 if(!userId)return <main className="page-shell"><section className="panel"><h1>Seller Dashboard</h1><p>Seller ড্যাশবোর্ড দেখতে লগইন করুন।</p><a className="text-link" href="/login">লগইন</a></section></main>;
 return <main className="page-shell"><section className="panel">
  <a className="brand" href="/">ZAS MART</a><div className="form-actions" style={{justifyContent:"space-between"}}><h1>Seller Dashboard</h1><button className="outline-button" onClick={logout}>লগআউট</button></div>
  <p className="muted">{email} · Role: {role}</p>
  {role!=="seller"&&<div className="notice">এই অ্যাকাউন্টটি Seller হিসেবে নিবন্ধিত নয়। Seller হিসেবে নতুন অ্যাকাউন্ট খুলুন অথবা Owner-এর অনুমোদিত পরিবর্তন প্রয়োজন।</div>}
  <div className="dashboard-grid">
   <div className="dashboard-card"><h3>আমার পণ্য</h3><a href="/seller/my-products">পণ্য দেখুন</a></div>
   <div className="dashboard-card"><h3>নতুন পণ্য</h3><a href="/seller/products">পণ্য যোগ করুন</a></div>
   <div className="dashboard-card"><h3>অর্ডার</h3><a href="/seller/orders">অর্ডার দেখুন</a></div>
  </div>
  <h2>আমার দোকান</h2>
  {stores.map(s=><div className="data-row" key={s.id}><b>{s.name}</b><p className="muted">{s.country} · {s.currency}</p><p>{s.is_approved?"অনুমোদিত":"Owner অনুমোদনের অপেক্ষায়"} · {s.is_active?"সক্রিয়":"নিষ্ক্রিয়"}</p></div>)}
  {role==="seller"&&stores.length===0&&<form onSubmit={createStore} className="dashboard-card">
   <h3>দোকান তৈরি করুন</h3><label className="form-field"><span>দোকানের নাম</span><input value={name} onChange={e=>setName(e.target.value)} required maxLength={120}/></label>
   <label className="form-field"><span>দেশ</span><select value={country} onChange={e=>setCountry(e.target.value)}><option value="BD">বাংলাদেশ (BDT)</option><option value="MY">মালয়েশিয়া (MYR)</option></select></label>
   <button className="primary-button" disabled={saving}>{saving?"জমা হচ্ছে...":"দোকানের আবেদন জমা দিন"}</button>
  </form>}
  {message&&<p className="notice">{message}</p>}
  <p><a className="text-link" href="/">মার্কেটপ্লেসে ফিরুন</a></p>
 </section></main>;
}
