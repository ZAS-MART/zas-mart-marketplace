"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function LoginPage(){
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [message,setMessage]=useState(""); const [loading,setLoading]=useState(false);
  async function handleLogin(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();setLoading(true);setMessage("");
    const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
    if(error){setMessage(error.message);setLoading(false);return;}
    const {data:profile}=await supabase.from("profiles").select("role").eq("id",data.user.id).maybeSingle();
    window.location.href=profile?.role==="owner"?"/owner":profile?.role==="seller"?"/seller":"/customer";
  }
  async function handleForgotPassword(){
    if(!email.trim()){setMessage("আগে ইমেইল লিখুন।");return;}
    setLoading(true);setMessage("");
    const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:"https://zas-mart-marketplace.vercel.app/login"});
    setMessage(error?error.message:"পাসওয়ার্ড রিসেটের লিংক পাঠানো হয়েছে। ইমেইল দেখুন।");setLoading(false);
  }
  return <main className="page-shell"><section className="panel" style={{maxWidth:440}}>
    <a className="brand" href="/">ZAS MART</a><h1 style={{textAlign:"center"}}>লগইন</h1>
    <form onSubmit={handleLogin}>
      <label className="form-field"><span>ইমেইল</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/></label>
      <label className="form-field"><span>পাসওয়ার্ড</span><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/></label>
      <button className="primary-button" style={{width:"100%",padding:14}} disabled={loading}>{loading?"অপেক্ষা করুন...":"লগইন"}</button>
    </form>
    <button className="text-link" style={{border:0,background:"none",padding:"14px 0",cursor:"pointer"}} onClick={handleForgotPassword} disabled={loading}>পাসওয়ার্ড ভুলে গেছেন?</button>
    {message&&<p className="notice" role="status">{message}</p>}
    <p className="muted">অ্যাকাউন্ট নেই? <a className="text-link" href="/signup">নিবন্ধন করুন</a></p>
  </section></main>;
}
