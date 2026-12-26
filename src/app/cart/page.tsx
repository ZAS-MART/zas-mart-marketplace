"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

type CartLine = { product_id: string; quantity: number };
type Product = { id: string; name: string; price: number; currency: string; stock_quantity: number; stores: { country: "BD" | "MY" } | null };

export default function CartPage() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [country, setCountry] = useState<"BD" | "MY">("MY");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    async function loadCart() {
      try {
        const saved = JSON.parse(localStorage.getItem("zas-mart-cart") || "[]");
        const safe = Array.isArray(saved) ? saved.filter((x) => typeof x.product_id === "string" && Number.isInteger(x.quantity) && x.quantity > 0) : [];
        setCart(safe);
        if (safe.length) {
          const { data, error } = await supabase.from("products")
            .select("id,name,price,currency,stock_quantity,stores(country)")
            .in("id", safe.map((x: CartLine) => x.product_id))
            .eq("status", "active");
          if (error) setMessage(error.message);
          else {
            setProducts((data || []) as unknown as Product[]);
            const first = (data || [])[0] as any;
            if (first?.stores?.country) setCountry(first.stores.country);
          }
        }
      } catch {
        setMessage("Cart data could not be read. Please add the products again.");
      }
      setLoading(false);
    }
    loadCart();
  }, []);

  const total = useMemo(() => cart.reduce((sum, line) => {
    const product = products.find((p) => p.id === line.product_id);
    return sum + (product ? Number(product.price) * line.quantity : 0);
  }, 0), [cart, products]);

  function updateQuantity(productId: string, quantity: number) {
    const next = cart.map((line) => line.product_id === productId ? { ...line, quantity } : line).filter((line) => line.quantity > 0);
    setCart(next);
    localStorage.setItem("zas-mart-cart", JSON.stringify(next));
  }

  async function checkout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true); setMessage(""); setOrderId("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please login before placing an order.");
      setSubmitting(false);
      return;
    }
    if (!cart.length || products.length !== cart.length) {
      setMessage("One or more cart products are unavailable. Please refresh your cart.");
      setSubmitting(false);
      return;
    }
    const countries = new Set(products.map((p) => p.stores?.country));
    const currencies = new Set(products.map((p) => p.currency));
    if (countries.size !== 1 || countries.has(undefined) || !countries.has(country) || currencies.size !== 1) {
      setMessage("একটি অর্ডারে একই দেশের এবং একই মুদ্রার পণ্য রাখতে হবে।");
      setSubmitting(false);
      return;
    }
    const invalid = cart.find((line) => {
      const product = products.find((p) => p.id === line.product_id);
      return !product || line.quantity > product.stock_quantity;
    });
    if (invalid) {
      setMessage("A product quantity is greater than available stock. Update your cart.");
      setSubmitting(false);
      return;
    }
    const { data, error } = await supabase.rpc("create_customer_order", {
      p_country: country,
      p_shipping_name: name,
      p_shipping_phone: phone,
      p_shipping_address: address,
      p_items: cart.map((line) => ({ product_id: line.product_id, quantity: line.quantity })),
    });
    if (error) setMessage(error.message);
    else {
      setOrderId(data?.order_id || "");
      setMessage("Order placed successfully. Payment method: Cash on Delivery.");
      setCart([]); setProducts([]);
      localStorage.removeItem("zas-mart-cart");
    }
    setSubmitting(false);
  }

  return (
    <main style={{ minHeight: "100vh", padding: 20, background: "#f5f6fa", fontFamily: "Arial" }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <h1 style={{ color: "#123c2c" }}>ZAS MART</h1><h2>Your Cart & Checkout</h2>
        <a href="/products">Continue Shopping</a>
        {loading ? <p>Loading cart...</p> : <>
          {cart.length === 0 ? <section style={panel}><p>Your cart is empty.</p><a href="/products">Browse Products</a></section> : <>
            <section style={panel}>
              <h3>Cart Items</h3>
              {cart.map((line) => {
                const product = products.find((p) => p.id === line.product_id);
                if (!product) return <p key={line.product_id}>Product unavailable</p>;
                return <article key={line.product_id} style={item}>
                  <strong>{product.name}</strong>
                  <p>{Number(product.price).toFixed(2)} {product.currency}</p>
                  <label>Quantity </label>
                  <input type="number" min="0" max={product.stock_quantity} value={line.quantity} onChange={(e) => updateQuantity(product.id, Math.max(0, Number(e.target.value)))} style={{ width: 90, padding: 8 }} />
                </article>;
              })}
              <h3>Total: {total.toFixed(2)} {products[0]?.currency || ""}</h3>
            </section>
            {products.length === cart.length && <section style={panel}>
              <h3>Delivery Details</h3>
              <form onSubmit={checkout}>
                <label>Delivery Country</label>
                <select value={country} onChange={(e) => setCountry(e.target.value as "BD" | "MY")} style={field}>
                  <option value="MY">Malaysia</option><option value="BD">Bangladesh</option>
                </select>
                <label>Full Name</label><input required value={name} onChange={(e) => setName(e.target.value)} style={field} />
                <label>Phone Number</label><input required value={phone} onChange={(e) => setPhone(e.target.value)} style={field} />
                <label>Full Delivery Address</label><textarea required minLength={8} value={address} onChange={(e) => setAddress(e.target.value)} style={{ ...field, minHeight: 90 }} />
                <p>Payment: Cash on Delivery (COD)</p>
                <button disabled={submitting} style={button}>{submitting ? "Placing Order..." : "Place Order"}</button>
              </form>
            </section>}
          </>}
          {message && <p role="status">{message}</p>}
          {orderId && <p>Order ID: {orderId}</p>}
        </>}
      </div>
    </main>
  );
}

const panel: React.CSSProperties = { background: "white", padding: 18, borderRadius: 12, marginTop: 18 };
const item: React.CSSProperties = { borderBottom: "1px solid #eee", padding: "12px 0" };
const field: React.CSSProperties = { display: "block", width: "100%", padding: 12, margin: "8px 0 16px", border: "1px solid #ccc", borderRadius: 6, boxSizing: "border-box" };
const button: React.CSSProperties = { width: "100%", padding: 14, background: "#123c2c", color: "white", border: 0, borderRadius: 6 };
