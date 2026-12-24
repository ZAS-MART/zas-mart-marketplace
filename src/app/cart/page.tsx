"use client";

import {useEffect,useMemo,useState} from "react";
import {supabase} from "../lib/supabase";
type CartItem={productId:string;name:string;price:number;currency:string;quantity:number};
export default function CartPage(){
 const [items,setItems]=useState<CartItem[]>([]);const [message,setMessage]=useState("");const [user,setUser]=useState(false);
 useEffect(()=>{try{setItems(JSON.parse(localStorage.getItem("zas-mart-cart")||"[]") as CartItem[]);}catch{setItems([]);}supabase.auth.getUser().then(({data})=>setUser(!!data.user));},[]);
 const total=useMemo(()=>items.reduce((sum,item)=>sum+item.price*item.quantity,0),[items]);
 function save(next:CartItem[]){setItems(next);localStorage.setItem("zas-mart-cart",JSON.stringify(next));}
 function change(id:string,qty:number){if(qty<1){save(items.filter(i=>i.productId!==id));return;}save(items.map(i=>i.productId===id?{...i,quantity:qty}:i));}
 async function checkout(){if(!user){window.location.href="/login";return;}setMessage("অর্ডার ও পেমেন্ট চালু করার আগে নিরাপদ checkout ও payment gateway সংযোগ প্রয়োজন। আপনার কার্ট সংরক্ষিত আছে; এখনো কোনো টাকা নেওয়া বা অর্ডার তৈরি করা হয়নি।");}
 const currencies=[...new Set(items.map(i=>i.currency))];
 return <main className="page-shell"><section className="panel"><a className="brand" href="/">ZAS MART</a><h1>আপনার কার্ট</h1>
 {items.length===0?<p className="muted">কার্ট খালি। <a className="text-link" href="/#products">পণ্য দেখুন</a></p>:<>
 {items.map(i=><article className="data-row" key={i.productId}><div className="form-actions" style={{justifyContent:"space-between"}}><b>{i.name}</b><b>{i.currency==="BDT"?"৳":"RM"}{(i.price*i.quantity).toFixed(2)}</b></div><p className="muted">প্রতি পিস: {i.currency==="BDT"?"৳":"RM"}{i.price.toFixed(2)}</p><div className="form-actions"><button className="outline-button" onClick={()=>change(i.productId,i.quantity-1)}>−</button><b>{i.quantity}</b><button className="outline-button" onClick={()=>change(i.productId,i.quantity+1)}>+</button><button className="danger-button" onClick={()=>change(i.productId,0)}>সরান</button></div></article>)}
 <h2>সাবটোটাল</h2>{currencies.map(c=><p key={c}><b>{c==="BDT"?"৳":"RM"}{items.filter(i=>i.currency===c).reduce((sum,i)=>sum+i.price*i.quantity,0).toFixed(2)} {c}</b></p>)}
 <button className="primary-button" onClick={checkout}>Checkout শুরু করুন</button></>}
 {message&&<p className="notice" role="status">{message}</p>}<p><a className="text-link" href="/">কেনাকাটায় ফিরুন</a></p></section></main>;
}
