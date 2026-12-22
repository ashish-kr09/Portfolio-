import { useState, type FormEvent } from "react";
import { profile } from "../data/profile";
import { ArrowUpRightIcon, GithubIcon, MailIcon } from "./icons";

const buttonBase =
  "inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold tracking-[-0.01em] shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-0.5";
const buttonPrimary = `${buttonBase} bg-accent text-on-accent hover:opacity-90 hover:shadow-md`;
const buttonSecondary = `${buttonBase} border border-ink/20 bg-white/10 text-ink backdrop-blur-sm hover:border-accent hover:text-accent`;
const fieldClass =
  "field-3d w-full rounded-2xl border border-ink/15 bg-card/75 px-4 py-3 text-sm text-ink placeholder:text-muted/60 transition-colors focus:border-accent";
const labelClass =
  "text-[13px] font-semibold uppercase leading-relaxed tracking-[0.04em] text-muted";

type Status = "idle" | "sending" | "sent" | "error";

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
      website: String(data.get("website") ?? ""),
    };

    if (
      !payload.name ||
      payload.name.length > 80 ||
      !/^\S+@\S+\.\S+$/.test(payload.email) ||
      payload.email.length > 120 ||
      payload.message.length < 10 ||
      payload.message.length > 3000
    ) {
      setStatus("error");
      setError("Check your name, email and message (10+ characters).");
      return;
    }

    setStatus("sending");
    setError("");

    let errorMessage = "Could not send. Please email me directly.";
    try {
      const res = await fetch(new URL("api/contact", document.baseURI), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (res.ok && json?.ok) {
        form.reset();
        setStatus("sent");
        return;
      }
      if (json?.error) errorMessage = json.error;
    } catch {
      /* network failure or static hosting without the API — keep generic message */
    }
    setStatus("error");
    setError(errorMessage);
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-line"
    >
      <div className="container-x reveal py-16 sm:py-24">
        <div className="contact-card fluted rounded-[2.5rem] px-6 py-12 sm:px-12 sm:py-16">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            <div>
              <h2
                id="contact-heading"
                className="font-serif text-[clamp(2.75rem,7vw,4.5rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink"
              >
                {"Let's build "}
                <span className="text-accent">something.</span>
              </h2>
              <p className="mt-5 max-w-[55ch] text-lg leading-relaxed text-muted">
                {profile.availability}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a href={`mailto:${profile.email}`} className={buttonPrimary}>
                  <MailIcon className="h-4 w-4" />
                  Email me
                </a>
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonSecondary}
                >
                  <GithubIcon className="h-4 w-4" />
                  GitHub profile
                </a>
                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonSecondary}
                  >
                    LinkedIn
                    <ArrowUpRightIcon />
                  </a>
                )}
                {profile.resumeUrl && (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonSecondary}
                  >
                    Resume
                    <ArrowUpRightIcon />
                  </a>
                )}
              </div>

              <p className="mt-9 text-sm text-muted">
                <a
                  href={`mailto:${profile.email}`}
                  className="font-medium text-ink underline-offset-4 transition-colors hover:text-accent hover:underline"
                >
                  {profile.email}
                </a>
                {" · "}
                {profile.location}
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              aria-label="Contact form"
              className="grid content-start gap-4"
            >
              <p className="text-[13px] font-semibold uppercase leading-relaxed tracking-[0.04em] text-accent">
                Send a message
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="contact-name" className={labelClass}>
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="name"
                    placeholder="Your name"
                    className={fieldClass}
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="contact-email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={120}
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="contact-message" className={labelClass}>
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={5}
                  placeholder="Tell me about your project, role or idea…"
                  className={`${fieldClass} resize-y`}
                />
              </div>

              {/* Honeypot — real visitors never see or focus this. */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="btn-3d inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold tracking-[-0.01em] text-on-accent transition-all duration-200 hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
                >
                  {status === "sending" ? "Sending…" : "Send message"}
                </button>
                <p className="text-xs leading-relaxed text-muted">
                  Your message goes straight to my inbox.
                </p>
              </div>

              {status === "sent" && (
                <p
                  role="status"
                  className="rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm font-medium text-ink"
                >
                  Thanks for reaching out — your message is on its way. I&apos;ll
                  get back to you soon.
                </p>
              )}
              {status === "error" && (
                <p
                  role="alert"
                  className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-ink"
                >
                  {error}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
