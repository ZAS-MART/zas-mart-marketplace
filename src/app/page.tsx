
export default function Home() {
  return (
    <main>
      <header className="header">
        <h1>ZAS MART</h1>
        <nav>
          <a href="/">Home</a>
          <a href="#categories">Categories</a>
          <a href="/products">Products</a>
          <a href="/login">Login</a>
          <a href="/signup">Create Account</a>
        </nav>
      </header>

      <section className="hero">
        <h2>Welcome to ZAS MART</h2>
        <p>Shop from Bangladesh and Malaysia.</p>
        <p>বাংলাদেশ ও মালয়েশিয়ার অনলাইন মার্কেটপ্লেস</p>
        <a className="shop-button" href="#products">
          Shop Now
        </a>
      </section>

      <section id="categories" className="section">
        <h2>Shop by Category</h2>
        <div className="items">
          <div className="item">Fashion</div>
          <div className="item">Electronics</div>
          <div className="item">Home & Living</div>
          <div className="item">Beauty</div>
        </div>
      </section>

      <section id="products" className="section">
        <h2>Featured Products</h2>
        <p>Explore products from Bangladesh and Malaysia.</p><a className="shop-button" href="/products">Browse All Products</a>
      </section>

      <footer>
        <p>© 2026 ZAS MART. All rights reserved.</p>
      </footer>
    </main>
  );
}
