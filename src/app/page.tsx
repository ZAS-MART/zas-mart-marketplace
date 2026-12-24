"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";

type Product = {
  id: string; name: string; description: string | null; price: number;
  currency: string; stock_quantity: number; image_urls: string[] | null;
};

type CartItem = { productId: string; name: string; price: number; currency: string; quantity: number };

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error } = await supabase.from("products")
        .select("id,name,description,price,currency,stock_quantity,image_urls")
        .eq("status", "active").order("created_at", { ascending: false }).limit(24);
      if (!active) return;
      if (error) setMessage("পণ্য লোড করা যায়নি। পরে আবার চেষ্টা করুন।");
      else setProducts((data || []) as Product[]);
      setLoading(false);
    }
    load();
    try {
      const items = JSON.parse(localStorage.getItem("zas-mart-cart") || "[]") as CartItem[];
      setCartCount(items.reduce((sum, item) => sum + item.quantity, 0));
    } catch { setCartCount(0); }
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  ), [products, search]);

  function addToCart(product: Product) {
    try {
      const items = JSON.parse(localStorage.getItem("zas-mart-cart") || "[]") as CartItem[];
      const existing = items.find(i => i.productId === product.id);
      if (existing) existing.quantity += 1;
      else items.push({ productId: product.id, name: product.name, price: Number(product.price), currency: product.currency, quantity: 1 });
      localStorage.setItem("zas-mart-cart", JSON.stringify(items));
      setCartCount(items.reduce((sum, item) => sum + item.quantity, 0));
      setMessage("কার্টে পণ্য যোগ হয়েছে।");
    } catch { setMessage("কার্ট আপডেট করা যায়নি।"); }
  }

  return (
    <main>
      <header className="header">
        <a className="brand" href="/">ZAS MART</a>
        <nav>
          <a href="/">হোম</a><a href="#categories">ক্যাটাগরি</a>
          <a href="/customer">আমার অ্যাকাউন্ট</a><a href="/seller">Seller</a>
          <a className="cart-link" href="/cart">কার্ট ({cartCount})</a>
          <a href="/login">লগইন</a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">BANGLADESH · MALAYSIA</span>
          <h1>দুই দেশের কেনাকাটা, <em>এক ঠিকানায়।</em></h1>
          <p>বাংলাদেশ ও মালয়েশিয়ার ক্রেতা-বিক্রেতাদের জন্য ZAS MART অনলাইন মার্কেটপ্লেস।</p>
          <div className="hero-actions"><a className="shop-button" href="#products">পণ্য দেখুন</a><a className="outline-button" href="/signup">অ্যাকাউন্ট খুলুন</a></div>
        </div>
        <div className="hero-art" aria-label="ZAS MART shopping"><div className="art-circle">ZAS<br/><b>MART</b></div><div className="art-tag">BDT ৳ · MYR RM</div></div>
      </section>

      <section id="categories" className="section">
        <div className="section-heading"><div><span className="eyebrow">DISCOVER</span><h2>ক্যাটাগরি অনুযায়ী কেনাকাটা</h2></div></div>
        <div className="category-grid">
          <a className="category-card fashion" href="#products"><span>01</span><b>ফ্যাশন</b><small>Fashion</small></a>
          <a className="category-card tech" href="#products"><span>02</span><b>ইলেকট্রনিক্স</b><small>Electronics</small></a>
          <a className="category-card home" href="#products"><span>03</span><b>ঘর ও জীবন</b><small>Home & Living</small></a>
          <a className="category-card beauty" href="#products"><span>04</span><b>বিউটি</b><small>Beauty</small></a>
        </div>
      </section>

      <section id="products" className="section products-section">
        <div className="section-heading"><div><span className="eyebrow">THE MARKETPLACE</span><h2>নতুন পণ্য</h2><p>অনুমোদিত দোকানের প্রকাশিত পণ্য।</p></div>
          <input className="search-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="পণ্য খুঁজুন..." aria-label="পণ্য খুঁজুন" />
        </div>
        {message && <p className="notice" role="status">{message}</p>}
        {loading ? <p>পণ্য লোড হচ্ছে...</p> : filtered.length === 0 ? <div className="empty-state"><h3>এখনো কোনো প্রকাশিত পণ্য নেই</h3><p>বিক্রেতারা পণ্য যোগ ও অনুমোদন করলে এখানে দেখা যাবে।</p></div> :
          <div className="product-grid">{filtered.map(product => <article className="product-card" key={product.id}>
            <div className="product-image">{product.image_urls?.[0] ? <img src={product.image_urls[0]} alt={product.name}/> : <span>ZAS MART</span>}</div>
            <div className="product-info"><h3>{product.name}</h3><p>{product.description || "বিস্তারিত জানতে বিক্রেতার সাথে যোগাযোগ করুন।"}</p>
              <strong>{product.currency === "BDT" ? "৳" : "RM"}{Number(product.price).toFixed(2)}</strong>
              <small>স্টক: {product.stock_quantity}</small>
              <button className="primary-button" disabled={product.stock_quantity < 1} onClick={() => addToCart(product)}>কার্টে যোগ করুন</button>
            </div></article>)}</div>}
      </section>
      <section className="seller-callout"><div><span className="eyebrow">GROW WITH US</span><h2>আপনার ব্যবসা অনলাইনে আনুন</h2><p>ZAS MART-এ Seller অ্যাকাউন্ট খুলে নিজের দোকান পরিচালনা করুন।</p></div><a className="shop-button" href="/signup">Seller হিসেবে যোগ দিন</a></section>
      <footer><b>ZAS MART</b><p>বাংলাদেশ ও মালয়েশিয়ার অনলাইন মার্কেটপ্লেস</p><div><a href="/login">লগইন</a><a href="/signup">নিবন্ধন</a><a href="/cart">কার্ট</a></div><small>© 2026 ZAS MART. All rights reserved.</small></footer>
    </main>
  );
}
