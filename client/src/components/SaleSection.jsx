export default function SaleSection() {
  const scrollTo = () => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="sale" className="sale-section">
      <div className="container">
        <div className="row align-items-center justify-content-center">
          <div className="col-lg-6">
            <div className="sale-content">
              <span className="sale-tag">Limited Time</span>
              <h2>Spring Beauty Sale</h2>
              <h3>Up to 40% OFF</h3>
              <p>Fresh formulas. Soft hues. Skin that glows like spring mornings.</p>
              <button type="button" className="btn btn-sale" onClick={scrollTo}>Shop Now</button>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="sale-image">
              <img src="/images/lotus.jpg" alt="Sale Products" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
