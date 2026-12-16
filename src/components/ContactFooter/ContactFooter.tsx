"use client";

import { useState, type FormEvent } from "react";
import { Cinzel } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import styles from "./ContactFooter.module.css";

const cinzel = Cinzel({ subsets: ["latin"], weight: "700", display: "swap" });
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const RESOURCES_LINKS = [
  { label: "SPEC NITH", href: "#" },
  { label: "Code of Conduct", href: "#" },
  { label: "MLH Code of Conduct", href: "#" },
  { label: "Hacker Guide", href: "#" },
];

const ADDRESS_LINKS = [
  { label: "NIT Hamirpur", href: "#" },
  { label: "Hamirpur, Himachal Pradesh", href: "#" },
  { label: "India - 177005", href: "#" },
  { label: "Venue Guide", href: "#" },
];

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className={styles.socialIcon} aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="10.75"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.5"
      />
      <path
        fill="#ffffff"
        d="M12 4.4a7.6 7.6 0 0 0-2.4 14.81c.38.07.52-.16.52-.37v-1.3c-2.12.46-2.57-1.02-2.57-1.02-.35-.88-.85-1.11-.85-1.11-.69-.47.05-.46.05-.46.77.05 1.17.79 1.17.79.68 1.16 1.78.83 2.22.63.07-.49.27-.83.48-1.02-1.69-.19-3.47-.85-3.47-3.77 0-.83.3-1.51.78-2.04-.08-.19-.34-.97.08-2.02 0 0 .64-.2 2.09.78a7.27 7.27 0 0 1 3.82 0c1.45-.98 2.09-.78 2.09-.78.42 1.05.16 1.83.08 2.02.49.53.78 1.21.78 2.04 0 2.93-1.78 3.57-3.48 3.76.27.24.52.7.52 1.42v2.1c0 .21.14.44.52.37A7.6 7.6 0 0 0 12 4.4Z"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className={styles.socialIcon} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="3.2" fill="#0A66C2" />
      <path
        fill="#08121f"
        d="M7.15 9.8h2.3v7.4h-2.3V9.8Zm1.15-3.68a1.34 1.34 0 1 1 0 2.68 1.34 1.34 0 0 1 0-2.68ZM11 9.8h2.2v1.01h.03c.31-.58 1.06-1.2 2.18-1.2 2.33 0 2.76 1.53 2.76 3.53v4.06h-2.3v-3.6c0-.86-.02-1.96-1.2-1.96-1.2 0-1.38.94-1.38 1.9v3.66H11V9.8Z"
      />
    </svg>
  );
}

function XTwitterIcon() {
  return (
    <svg viewBox="0 0 24 24" className={styles.socialIcon} aria-hidden="true">
      <path
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.25"
        strokeLinejoin="round"
        d="M18.244 2.75h2.9l-6.42 7.34 7.52 10.16h-5.89l-4.61-6.03-5.27 6.03H3.57l6.86-7.84-7.21-9.66h6.04l4.17 5.51 4.814-5.51Zm-1.02 15.72h1.61L7.23 4.44H5.5l11.724 14.03Z"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className={styles.socialIcon} aria-hidden="true">
      <defs>
        <linearGradient id="footer-ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#feda75" />
          <stop offset="25%" stopColor="#fa7e1e" />
          <stop offset="55%" stopColor="#d62976" />
          <stop offset="80%" stopColor="#962fbf" />
          <stop offset="100%" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>
      <rect
        x="2.75"
        y="2.75"
        width="18.5"
        height="18.5"
        rx="5"
        fill="none"
        stroke="url(#footer-ig-grad)"
        strokeWidth="2.1"
      />
      <circle
        cx="12"
        cy="12"
        r="4.1"
        fill="none"
        stroke="url(#footer-ig-grad)"
        strokeWidth="2"
      />
      <circle cx="17.2" cy="6.8" r="1.2" fill="url(#footer-ig-grad)" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className={styles.socialIcon} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="4" fill="#000000" />
      <path
        fill="#ffffff"
        d="M5.5 7.5A1.5 1.5 0 0 1 7 6h10a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 17 18H7a1.5 1.5 0 0 1-1.5-1.5v-9Zm1.9.3L12 11.4l4.6-3.6H7.4Zm9.6 1.58-4.54 3.56a.75.75 0 0 1-.92 0L7 9.38v7.12h10V9.38Z"
      />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/spec-nith/",
    icon: GitHubIcon,
    external: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/s-p-e-c-nith/",
    icon: LinkedInIcon,
    external: true,
  },
  {
    label: "X (Twitter)",
    href: "https://x.com/SPEC__NITH",
    icon: XTwitterIcon,
    external: true,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/s.p.e.c_nith/",
    icon: InstagramIcon,
    external: true,
  },
  {
    label: "Email SPEC NITH",
    href: "mailto:community.spec@gmail.com",
    icon: MailIcon,
    external: false,
  },
];

export default function ContactFooter() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitted(false);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError("Please fill out your name, email, and message.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: trimmedName,
        email: trimmedEmail,
        message: trimmedMessage,
      };

      // TODO: Integrate contact form API endpoint here
      console.log("Contact form submission:", payload);
      await new Promise((resolve) => setTimeout(resolve, 600));

      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={styles.section}
      style={{ backgroundImage: `url("${basePath}/images/foot.webp")` }}
    >
      <div className={styles.overlay} aria-hidden="true" />

      <div className={styles.container}>
        <div className={styles.contactBlock}>
          <h2
            id="contact-heading"
            className={styles.mainTitle}
            style={{ fontFamily: cinzel.style.fontFamily, fontWeight: 700 }}
          >
            LET&apos;S TALK ABOUT EVERYTHING!
          </h2>

          <div className={styles.formLayout}>
            <div className={styles.card}>
              <h3
                className={styles.cardTitle}
                style={{ fontFamily: cinzel.style.fontFamily, fontWeight: 700 }}
              >
                Contact Us
              </h3>

              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <div className={styles.fieldGroup}>
                  <label htmlFor="contact-name" className={styles.label}>
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className={styles.input}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="contact-email" className={styles.label}>
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className={styles.input}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="contact-message" className={styles.label}>
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className={styles.textarea}
                  />
                </div>

                {error && (
                  <p className={styles.feedbackError} role="alert">
                    {error}
                  </p>
                )}

                {submitted && (
                  <p className={styles.feedbackSuccess} role="status">
                    Thank you! Your message has been received.
                  </p>
                )}

                <div className={styles.submitWrap}>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={styles.submitBtn}
                  >
                    {isSubmitting ? "Sending..." : "Send Message"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <footer className={styles.footer}>
          <div className={styles.footerGrid}>
            <div className={styles.brandCol}>
              <Link
                href="#"
                className={styles.brandLink}
                aria-label="SPEC NITH"
              >
                <Image
                  src="/images/spec-logo.png"
                  alt="SPEC NITH"
                  width={662}
                  height={373}
                  className={styles.brandLogo}
                />
              </Link>
            </div>

            <div className={styles.footerCol}>
              <h3 className={styles.footerHeading}>RESOURCES</h3>
              <ul className={styles.linkList}>
                {RESOURCES_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className={styles.footerLink}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.footerCol}>
              <h3 className={styles.footerHeading}>ADDRESS</h3>
              <ul className={styles.linkList}>
                {ADDRESS_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className={styles.footerLink}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.footerCol}>
              <h3 className={styles.footerHeading}>CONNECT</h3>
              <div className={styles.socialRow}>
                {SOCIAL_LINKS.map(({ label, href, icon: Icon, external }) => (
                  <a
                    key={label}
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    aria-label={label}
                    title={label}
                    className={styles.socialLink}
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <p className={styles.copyright}>
            &copy; 2026, SPEC NITH. All rights reserved.
          </p>
        </footer>
      </div>
    </section>
  );
}
