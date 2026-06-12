export default function Testimonials() {
  return (
    <section id="about" className="testimonials-section">
      <div className="container">
        <div className="row align-items-lg-stretch g-4">
          <div className="col-lg-6 d-flex">
            <div className="testimonial-box w-100">
              <h3>Loved by Thousands</h3>
              <p className="subtitle">Real results, real glow</p>
              <div className="stars">
                {[...Array(5)].map((_, i) => <i key={i} className="fas fa-star" />)}
              </div>
              <p className="testimonial-text">&quot;My skin has never looked this fresh. The serum is incredible.&quot;</p>
              <p className="author">- Eliska M.</p>
              <div className="social-icons">
                <a href="#"><i className="fab fa-facebook-f" /></a>
                <a href="#"><i className="fab fa-instagram" /></a>
                <a href="#"><i className="fab fa-twitter" /></a>
                <a href="#"><i className="fab fa-tiktok" /></a>
              </div>
            </div>
          </div>
          <div className="col-lg-6 d-flex">
            <div className="cta-box w-100">
              <h3>Ready to glow like never before?</h3>
              <p>Join thousands who&apos;ve transformed their skincare routine with clean, effective formulas — made for real skin.</p>
              <div className="cta-image-wrap">
                <img src="/images/lotus.jpg" alt="DreamWithLore botanical skincare" className="cta-img" loading="lazy" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
