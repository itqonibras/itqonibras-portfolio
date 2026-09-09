import { CursorCta } from "@/components/ui/CursorCta";
import { RotatingWord } from "@/components/ui/RotatingWord";
import { contactDetails, contactHeadingWords } from "@/data/contact";
import { socialLinks } from "@/data/social";

export function ContactSection() {
  return (
    <section
      id="contact"
      data-navbar-bg="#e6ded4"
      className="flex min-h-screen items-center bg-surface px-6 pb-16 pt-28 max-[700px]:px-4"
      aria-labelledby="contact-title"
    >
      <div className="mx-auto w-full max-w-3xl">
        <h2
          id="contact-title"
          className="m-0 max-w-[38rem] text-[clamp(2.25rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.06em]"
        >
          <span className="sr-only">
            Let&apos;s make something meaningful
          </span>
          <span aria-hidden="true">Let&apos;s make something </span>
          <RotatingWord words={contactHeadingWords} />
        </h2>
        <div className="mt-16 grid grid-cols-3 items-center gap-4">
          <CursorCta
            href={`mailto:${contactDetails.email}`}
            label={contactDetails.email}
            showIcon={false}
            className="justify-self-start"
          />
          <CursorCta
            href={socialLinks.linkedin}
            label="linkedin.com/in/itqonibras"
            target="_blank"
            rel="noopener noreferrer"
            showIcon={false}
            className="justify-self-center"
          />
          <CursorCta
            href={contactDetails.resume}
            label="Download Resume"
            download
            showIcon={false}
            className="justify-self-end"
          />
        </div>
      </div>
    </section>
  );
}
