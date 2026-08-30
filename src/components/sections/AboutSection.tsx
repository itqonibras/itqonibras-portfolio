export function AboutSection() {
  return (
    <section id="about" className="page-section about-section" aria-labelledby="about-title">
      <div className="section-inner section-inner--narrow">
        <p className="section-kicker">01 / About</p>
        <h2 id="about-title" className="section-heading">
          A little about the person behind the work.
        </h2>
        <p className="section-copy">
          Placeholder untuk ringkasan profil, pengalaman, dan pendekatan dalam mengerjakan produk digital.
        </p>
        <div className="about-grid">
          <article className="info-card">
            <h3>Focus</h3>
            <p>Product thinking, interface design, dan front-end development.</p>
          </article>
          <article className="info-card">
            <h3>Approach</h3>
            <p>Jelas, kolaboratif, dan selalu dimulai dari kebutuhan pengguna.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
