export function AboutSection() {
  return (
    <section
      id="about"
      className="flex min-h-screen items-center scroll-mt-20 bg-surface px-6 py-16 max-[700px]:px-4"
      aria-labelledby="about-title"
    >
      <div className="mx-auto w-full max-w-3xl">
        <h2
          id="about-title"
          className="m-0 max-w-[38rem] text-[clamp(2.25rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.06em]"
        >
          A little about the person behind the work.
        </h2>
        <p className="m-0 mt-6 max-w-[34rem] text-[1.1rem] leading-[1.7] text-secondary">
          I’m a software engineer focused on building thoughtful digital products. I work across the stack and care about the details that make software clear, useful, and enjoyable to use.
        </p>
      </div>
    </section>
  );
}
