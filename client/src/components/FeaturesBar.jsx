const features = [
  { icon: 'fa-truck', text: 'Free Shipping $50+' },
  { icon: 'fa-leaf', text: '100% Cruelty Free' },
  { icon: 'fa-undo', text: '30-Day Returns' },
  { icon: 'fa-shield-alt', text: 'Secure Checkout' },
];

export default function FeaturesBar() {
  return (
    <section className="features-bar">
      <div className="container">
        <div className="row">
          {features.map((f) => (
            <div className="col-md-3 col-6" key={f.text}>
              <div className="feature-item">
                <i className={`fas ${f.icon}`} />
                <span>{f.text}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
