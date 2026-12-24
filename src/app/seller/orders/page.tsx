"use client";

import {useEffect,useState} from "react";
import {supabase} from "../../lib/supabase";
type Line={id:string;product_name:string;quantity:number;unit_price:number;currency:string;orders:{id:string;status:string;total:number;created_at:string;shipping_name:string|null;shipping_phone:string|null;shipping_address:string|null}|null};
export default function SellerOrdersPage(){
 const [lines,setLines]=useState<Line[]>([]);const [loading,setLoading]=useState(true);const [message,setMessage]=useState("");
 useEffect(()=>{(async()=>{const {data:{user}}=await supabase.auth.getUser();if(!user){setMessage("আগে লগইন করুন।");setLoading(false);return;}
 const {data:stores,error:storeError}=await supabase.from("stores").select("id").eq("owner_id",user.id);
 if(storeError){setMessage(storeError.message);setLoading(false);return;}const ids=(stores||[]).map(s=>s.id);if(ids.length===0){setMessage("আপনার দোকান তৈরি হয়নি।");setLoading(false);return;}
 const {data,error}=await supabase.from("order_items").select("id,product_name,quantity,unit_price,currency,orders(id,status,total,created_at,shipping_name,shipping_phone,shipping_address)").in("store_id",ids).order("id",{ascending:false});
 if(error)setMessage(error.message);else setLines((data||[]) as unknown as Line[]);setLoading(false);})();},[]);
 return <main className="page-shell"><section className="panel"><a className="brand" href="/">ZAS MART</a><h1>আমার দোকানের অর্ডার</h1><p><a className="text-link" href="/seller">Seller Dashboard</a></p>
 {loading?<p>লোড হচ্ছে...</p>:lines.length===0?<p className="muted">{message||"এখনো কোনো অর্ডার নেই।"}</p>:lines.map(line=><article className="data-row" key={line.id}><h3>{line.product_name}</h3><p>পরিমাণ: {line.quantity} · প্রতি পিস: {line.currency==="BDT"?"৳":"RM"}{Number(line.unit_price).toFixed(2)}</p>{line.orders&&<><p>অর্ডার: {line.orders.id} · অবস্থা: {line.orders.status}</p><p>তারিখ: {new Date(line.orders.created_at).toLocaleDateString()}</p><p>গ্রাহক: {line.orders.shipping_name||"—"} · {line.orders.shipping_phone||"—"}</p><p>ঠিকানা: {line.orders.shipping_address||"—"}</p></>}</article>)}
 {message&&lines.length>0&&<p className="notice">{message}</p>}</section></main>;
}
