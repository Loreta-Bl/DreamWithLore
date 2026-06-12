export default function Hero() {
  const scrollTo = () => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="home" className="hero-section">
      <div className="hero-background">
        <img src="/images/skincare.jpg" alt="DreamWithLore" className="hero-bg-image" />
      </div>
      <div className="container">
        <div className="hero-content">
          <h1>Dream<span>With</span>Lore</h1>
          <div className="hero-line" />
          <p>Luxury Skincare Collection</p>
          <button type="button" className="btn btn-hero" onClick={scrollTo}>Explore</button>
        </div>
      </div>
    </section>
  );
}
