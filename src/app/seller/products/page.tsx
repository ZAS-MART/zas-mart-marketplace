"use client";

import {useEffect,useState} from "react";
import {supabase} from "../../lib/supabase";
type Store={id:string;name:string;currency:string;is_approved:boolean;is_active:boolean};
export default function AddProductPage(){
 const [stores,setStores]=useState<Store[]>([]);const [storeId,setStoreId]=useState("");
 const [name,setName]=useState("");const [description,setDescription]=useState("");const [price,setPrice]=useState("");const [stock,setStock]=useState("");
 const [image,setImage]=useState<File|null>(null);const [message,setMessage]=useState("");const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);
 useEffect(()=>{(async()=>{const {data:{user}}=await supabase.auth.getUser();if(!user){setMessage("আগে লগইন করুন।");setLoading(false);return;}
 const {data,error}=await supabase.from("stores").select("id,name,currency,is_approved,is_active").eq("owner_id",user.id);
 if(error)setMessage(error.message);else{const list=(data||[]) as Store[];setStores(list);const first=list.find(s=>s.is_approved&&s.is_active);if(first)setStoreId(first.id);if(!first)setMessage("পণ্য যোগ করার আগে আপনার দোকান Owner দ্বারা অনুমোদিত হতে হবে।");}setLoading(false);})();},[]);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setSaving(true);setMessage("");
 const store=stores.find(s=>s.id===storeId);if(!store||!store.is_approved||!store.is_active){setMessage("অনুমোদিত সক্রিয় দোকান নির্বাচন করুন।");setSaving(false);return;}
 if(!Number.isFinite(Number(price))||Number(price)<=0||!Number.isInteger(Number(stock))||Number(stock)<0){setMessage("দাম ও স্টকের সঠিক সংখ্যা লিখুন।");setSaving(false);return;}
 const {data:{user}}=await supabase.auth.getUser();if(!user){setMessage("সেশন শেষ হয়েছে। আবার লগইন করুন।");setSaving(false);return;}
 let imageUrls:string[]=[];
 if(image){
  if(!["image/jpeg","image/png","image/webp"].includes(image.type)||image.size>5*1024*1024){setMessage("ছবি JPG, PNG বা WEBP হতে হবে এবং ৫ MB-এর কম হতে হবে।");setSaving(false);return;}
  const ext=image.type==="image/png"?"png":image.type==="image/webp"?"webp":"jpg";
  const filePath=`${user.id}/${crypto.randomUUID()}.${ext}`;
  const {error:uploadError}=await supabase.storage.from("product-images").upload(filePath,image,{contentType:image.type,upsert:false});
  if(uploadError){setMessage("ছবি আপলোড হয়নি: "+uploadError.message);setSaving(false);return;}
  const {data:publicUrl}=supabase.storage.from("product-images").getPublicUrl(filePath);
  imageUrls=[publicUrl.publicUrl];
 }
 const {error}=await supabase.from("products").insert({store_id:storeId,name:name.trim(),description:description.trim()||null,price:Number(price),currency:store.currency,stock_quantity:Number(stock),image_urls:imageUrls,status:"pending"});
 setMessage(error?error.message:"পণ্য জমা হয়েছে। Owner অনুমোদনের পর প্রকাশিত হবে।");
 if(!error){setName("");setDescription("");setPrice("");setStock("");setImage(null);const input=document.getElementById("product-image") as HTMLInputElement|null;if(input)input.value="";}setSaving(false);
 }
 if(loading)return <main className="page-shell">লোড হচ্ছে...</main>;
 return <main className="page-shell"><section className="panel"><a className="brand" href="/">ZAS MART</a><h1>নতুন পণ্য যোগ করুন</h1>
 {stores.length===0?<p className="notice">আপনার দোকান পাওয়া যায়নি। <a className="text-link" href="/seller">Seller ড্যাশবোর্ডে যান</a>।</p>:<form onSubmit={submit}>
 <label className="form-field"><span>দোকান</span><select value={storeId} onChange={e=>setStoreId(e.target.value)} required><option value="">দোকান নির্বাচন করুন</option>{stores.map(s=><option key={s.id} value={s.id} disabled={!s.is_approved||!s.is_active}>{s.name}{s.is_approved?"":" (অনুমোদিত নয়)"}</option>)}</select></label>
 <label className="form-field"><span>পণ্যের নাম</span><input value={name} onChange={e=>setName(e.target.value)} required maxLength={180}/></label>
 <label className="form-field"><span>বিবরণ</span><textarea value={description} onChange={e=>setDescription(e.target.value)} rows={4} maxLength={3000}/></label>
 <label className="form-field"><span>দাম ({stores.find(s=>s.id===storeId)?.currency||"মুদ্রা"})</span><input type="number" min="0.01" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} required/></label>
 <label className="form-field"><span>স্টক</span><input type="number" min="0" step="1" value={stock} onChange={e=>setStock(e.target.value)} required/></label>
 <label className="form-field"><span>পণ্যের ছবি (JPG/PNG/WEBP, সর্বোচ্চ ৫ MB)</span><input id="product-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setImage(e.target.files?.[0]||null)}/></label>
 <button className="primary-button" disabled={saving||!stores.some(s=>s.id===storeId&&s.is_approved&&s.is_active)}>{saving?"জমা হচ্ছে...":"Owner অনুমোদনের জন্য জমা দিন"}</button>
 </form>}
 {message&&<p className="notice" role="status">{message}</p>}<p><a className="text-link" href="/seller">Seller Dashboard</a></p></section></main>;
}
