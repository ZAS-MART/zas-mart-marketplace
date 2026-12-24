"use client";

import {useEffect,useState} from "react";
import {supabase} from "../../lib/supabase";
type Product={id:string;name:string;description:string|null;price:number;currency:string;stock_quantity:number;status:string;store_id:string};
export default function MyProductsPage(){
 const [products,setProducts]=useState<Product[]>([]);const [storeIds,setStoreIds]=useState<string[]>([]);const [loading,setLoading]=useState(true);const [message,setMessage]=useState("");
 async function load(){
  setLoading(true);const {data:{user}}=await supabase.auth.getUser();if(!user){setMessage("আগে লগইন করুন।");setLoading(false);return;}
  const {data:stores,error:storeError}=await supabase.from("stores").select("id").eq("owner_id",user.id);
  if(storeError){setMessage(storeError.message);setLoading(false);return;}
  const ids=(stores||[]).map(s=>s.id);setStoreIds(ids);
  if(ids.length===0){setProducts([]);setLoading(false);return;}
  const {data,error}=await supabase.from("products").select("id,name,description,price,currency,stock_quantity,status,store_id").in("store_id",ids).order("created_at",{ascending:false});
  if(error)setMessage(error.message);else setProducts((data||[]) as Product[]);setLoading(false);
 }
 useEffect(()=>{load();},[]);
 async function updateStock(p:Product){
  const next=window.prompt("নতুন স্টক সংখ্যা লিখুন",String(p.stock_quantity));if(next===null)return;const qty=Number(next);
  if(!Number.isInteger(qty)||qty<0){setMessage("সঠিক পূর্ণসংখ্যা লিখুন।");return;}
  const {error}=await supabase.from("products").update({stock_quantity:qty}).eq("id",p.id).in("store_id",storeIds);
  setMessage(error?error.message:"স্টক আপডেট হয়েছে।");if(!error)load();
 }
 return <main className="page-shell"><section className="panel"><a className="brand" href="/">ZAS MART</a><h1>আমার পণ্য</h1><p><a className="text-link" href="/seller">Seller Dashboard</a> · <a className="text-link" href="/seller/products">নতুন পণ্য</a></p>
 {loading?<p>লোড হচ্ছে...</p>:products.length===0?<p className="muted">আপনার দোকানে এখনো কোনো পণ্য নেই।</p>:products.map(p=><article className="data-row" key={p.id}><h3>{p.name}</h3><p>{p.description}</p><b>{p.currency==="BDT"?"৳":"RM"}{Number(p.price).toFixed(2)}</b><p>স্টক: {p.stock_quantity} · অবস্থা: {p.status}</p><button className="outline-button" onClick={()=>updateStock(p)}>স্টক পরিবর্তন</button></article>)}
 {message&&<p className="notice">{message}</p>}</section></main>;
}
