export function AboutSection() {
  return (
    <section
      id="about"
      className="flex min-h-screen items-center scroll-mt-20 bg-surface px-6 pb-16 pt-28 max-[700px]:px-4"
      aria-labelledby="about-title"
    >
      <div className="mx-auto w-full max-w-3xl">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-secondary">
          01 / About
        </p>
        <h2
          id="about-title"
          className="m-0 max-w-[38rem] text-[clamp(2.25rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.06em]"
        >
          A little about the person behind the work.
        </h2>
        <p className="m-0 mt-6 max-w-[34rem] text-[1.1rem] leading-[1.7] text-secondary">
          Placeholder untuk ringkasan profil, pengalaman, dan pendekatan dalam mengerjakan produk digital.
        </p>
        <div className="mt-12 grid grid-cols-2 gap-4 max-[700px]:grid-cols-1">
          <article className="border border-border bg-base/60 p-6">
            <h3 className="m-0 mb-3 text-[1rem]">Focus</h3>
            <p className="m-0 leading-[1.7] text-secondary">
              Product thinking, interface design, dan front-end development.
            </p>
          </article>
          <article className="border border-border bg-base/60 p-6">
            <h3 className="m-0 mb-3 text-[1rem]">Approach</h3>
            <p className="m-0 leading-[1.7] text-secondary">
              Jelas, kolaboratif, dan selalu dimulai dari kebutuhan pengguna.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
