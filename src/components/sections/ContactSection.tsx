export function ContactSection() {
  return (
    <section
      id="contact"
      data-navbar-bg="#e6ded4"
      className="flex min-h-screen items-center scroll-mt-20 bg-surface px-6 pb-16 pt-28 max-[700px]:px-4"
      aria-labelledby="contact-title"
    >
      <div className="mx-auto w-full max-w-3xl">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-secondary">
          03 / Contact
        </p>
        <h2
          id="contact-title"
          className="m-0 max-w-[38rem] text-[clamp(2.25rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.06em]"
        >
          Let&apos;s make something meaningful.
        </h2>
        <p className="m-0 mt-6 max-w-[34rem] text-[1.1rem] leading-[1.7] text-secondary">
          Placeholder untuk ajakan berkolaborasi dan detail kontak utama.
        </p>
        <a
          className="-m-2 mt-8 inline-block p-2 text-[clamp(1.4rem,4vw,2.5rem)] tracking-[-0.04em] underline-offset-4"
          href="mailto:hello@example.com"
          data-cursor-target=""
        >
          hello@example.com
        </a>
      </div>
    </section>
  );
}
