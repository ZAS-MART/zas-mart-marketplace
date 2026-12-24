"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function SignupPage() {
  const [name,setName]=useState(""); const [email,setEmail]=useState("");
  const [password,setPassword]=useState(""); const [role,setRole]=useState("customer");
  const [message,setMessage]=useState(""); const [loading,setLoading]=useState(false);

  async function handleSignup(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault(); setLoading(true); setMessage("");
    const {error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{full_name:name.trim(),role}}});
    setMessage(error ? error.message : "অ্যাকাউন্ট তৈরি হয়েছে। ইমেইল যাচাই করে লগইন করুন। Seller অ্যাকাউন্ট হলে দোকান Owner-এর অনুমোদনের পর চালু হবে।");
    setLoading(false);
  }

  return <main className="page-shell"><section className="panel" style={{maxWidth:460}}>
    <a className="brand" href="/">ZAS MART</a><h1 style={{textAlign:"center"}}>নতুন অ্যাকাউন্ট</h1>
    <p className="muted">বাংলাদেশ ও মালয়েশিয়ার মার্কেটপ্লেসে যোগ দিন।</p>
    <form onSubmit={handleSignup}>
      <label className="form-field"><span>পূর্ণ নাম</span><input value={name} onChange={e=>setName(e.target.value)} required maxLength={100} autoComplete="name"/></label>
      <label className="form-field"><span>ইমেইল</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/></label>
      <label className="form-field"><span>পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</span><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} autoComplete="new-password"/></label>
      <label className="form-field"><span>অ্যাকাউন্টের ধরন</span><select value={role} onChange={e=>setRole(e.target.value)}><option value="customer">Customer / ক্রেতা</option><option value="seller">Seller / বিক্রেতা</option></select></label>
      <button className="primary-button" style={{width:"100%",padding:14}} disabled={loading}>{loading?"তৈরি হচ্ছে...":"অ্যাকাউন্ট তৈরি করুন"}</button>
    </form>
    {message&&<p className="notice" role="status">{message}</p>}
    <p className="muted">আগে অ্যাকাউন্ট আছে? <a className="text-link" href="/login">লগইন করুন</a></p>
  </section></main>;
}
