import { useEffect, useRef, useState, type FormEvent } from "react";
import { profile } from "../data/profile";

interface CorridorContactOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

type Status = "idle" | "sending" | "sent" | "error";

export function CorridorContactOverlay({ isOpen, onClose }: CorridorContactOverlayProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  function handleCopyEmail() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(profile.email).catch(() => {});
    }
    setCopied(true);
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const discipline = String(data.get("discipline") ?? "").trim();
    const rawMessage = String(data.get("message") ?? "").trim();
    const website = String(data.get("website") ?? "");
    const message = discipline ? `[${discipline}]\n\n${rawMessage}` : rawMessage;

    if (
      !name ||
      name.length > 80 ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      email.length > 120 ||
      rawMessage.length < 10 ||
      rawMessage.length > 3000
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
        body: JSON.stringify({ name, email, message, website }),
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
    <div
      id="contact-overlay"
      className={`overlay${isOpen ? " is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-heading"
    >
      <div className="overlay-backdrop" onClick={onClose} />
      <div className="overlay-sheet contact-sheet">
        <div className="sheet-header">
          <div>
            <p className="sheet-eyebrow">NEW PROJECTS, INTERNSHIPS &amp; HELLO</p>
            <h2 id="contact-heading" className="sheet-title">
              Let&rsquo;s build something.
            </h2>
          </div>
          <button
            type="button"
            className="pill pill-close"
            onClick={onClose}
            aria-label="Close contact"
          >
            <span>Close</span>
            <kbd className="kbd">ESC</kbd>
          </button>
        </div>

        <div className="contact-grid">
          <div className="contact-info">
            <p className="contact-lead">
              I&rsquo;m {profile.name} — a full stack developer and Computer Science student in{" "}
              {profile.locationShort}. {profile.availability}
            </p>

            <div className="contact-block">
              <span className="contact-label">EMAIL</span>
              <div className="email-row">
                <a href={`mailto:${profile.email}`} className="contact-value">
                  {profile.email}
                </a>
                <button type="button" className="pill pill-sm" id="copy-email" onClick={handleCopyEmail}>
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            <div className="contact-block">
              <span className="contact-label">LOCATION</span>
              <p className="contact-value">{profile.location}</p>
            </div>

            <div className="contact-block">
              <span className="contact-label">AVAILABILITY</span>
              <p className="contact-value contact-avail">
                <span className="avail-dot" aria-hidden="true" /> Open to internships &amp; student projects
              </p>
            </div>

            <div className="contact-links">
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="pill pill-sm"
              >
                GitHub
              </a>
              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pill pill-sm"
                >
                  LinkedIn
                </a>
              )}
              <a href={`mailto:${profile.email}`} className="pill pill-sm">
                Email
              </a>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit} aria-label="Contact form">
            <label className="field">
              <span>Name</span>
              <input
                type="text"
                name="name"
                placeholder="Your name"
                required
                maxLength={80}
                autoComplete="name"
              />
            </label>

            <label className="field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                required
                maxLength={120}
                autoComplete="email"
              />
            </label>

            <label className="field">
              <span>Discipline</span>
              <select name="discipline">
                <option value="Freelance / Project">Freelance / Project</option>
                <option value="Internship / Role">Internship / Role</option>
                <option value="Student project">Student / Team project</option>
                <option value="General hello">Just saying hi</option>
              </select>
            </label>

            <label className="field">
              <span>Project brief</span>
              <textarea
                name="message"
                rows={4}
                placeholder="Tell me about your timeline, role, or idea..."
                required
                minLength={10}
                maxLength={3000}
              />
            </label>

            {/* Honeypot — real visitors never see or focus this. */}
            <label className="field field-honeypot" aria-hidden="true">
              <span>Website</span>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>

            <button type="submit" className="submit-btn" disabled={status === "sending"}>
              {status === "sending" ? "Sending..." : "Send Inquiry"}
            </button>

            {status === "sent" && (
              <p className="form-status is-success" role="status" aria-live="polite">
                Thanks for reaching out — your message is on its way. I&rsquo;ll get back to you soon.
              </p>
            )}
            {status === "error" && (
              <p className="form-status is-error" role="alert" aria-live="polite">
                {error}
              </p>
            )}
            {status === "idle" && (
              <p className="form-status" role="status" aria-live="polite" />
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
