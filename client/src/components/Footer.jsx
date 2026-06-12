export default function Footer() {
  return (
    <footer className="footer" id="site-footer">
      <div className="container">
        <div className="row justify-content-center g-4 g-lg-5 footer-grid">
          <div className="col-lg-4 col-md-6">
            <div className="footer-brand">
              <h4>DreamWithLore</h4>
              <p>123 Bloom Avenue, Rosewood, CA 90210</p>
              <p>Mon-Fri: 9am - 5pm PST</p>
              <p>Email: dreamwithlore@gmail.com</p>
              <p>Phone: +1 (555) 012-3456</p>
            </div>
          </div>
          <div className="col-lg-4 col-md-6">
            <div className="footer-links">
              <h5>Quick Links:</h5>
              <ul>
                <li><a href="#products">Shop</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#sale">Sale</a></li>
                <li><a href="mailto:dreamwithlore@gmail.com">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="col-lg-4 col-md-12">
            <div className="footer-social">
              <h5>Follow Us:</h5>
              <div className="social-links">
                <a href="#"><i className="fab fa-facebook-f" /></a>
                <a href="#"><i className="fab fa-instagram" /></a>
                <a href="#"><i className="fab fa-twitter" /></a>
                <a href="#"><i className="fab fa-tiktok" /></a>
              </div>
              <div className="payment-methods mt-4">
                <h5>We Accept:</h5>
                <div className="payment-icons">
                  <i className="fab fa-cc-visa" />
                  <i className="fab fa-cc-mastercard" />
                  <i className="fab fa-cc-amex" />
                  <i className="fab fa-cc-paypal" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 DreamWithLore. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
