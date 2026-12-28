"use client";

import {
  FaGithub,
  FaLinkedin,
  FaXTwitter,
  FaInstagram,
  FaEnvelope,
} from "react-icons/fa6";
import { kogama } from "@/app/fonts";
import { assetPath } from "@/lib/assetPath";
import "./footer.css";

const RESOURCES = [
  { label: "SPEC NITH", href: "https://spec.nith.ac.in/" },
  { label: "Code of Conduct", href: "https://electrothon-9-0-codeofconduct.vercel.app/" },
  { label: "MLH Code of Conduct", href: "#" },
  { label: "Hacker Guide", href: "#" },
];

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/spec-nith/spec-nith.github.io", Icon: FaGithub },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/s-p-e-c-nith/", Icon: FaLinkedin },
  { label: "X", href: "https://x.com/spec__nith/", Icon: FaXTwitter },
  { label: "Instagram", href: "https://www.instagram.com/s.p.e.c_nith/?hl=en", Icon: FaInstagram },
  { label: "Email", href: "mailto:spec@nith.ac.in", Icon: FaEnvelope },
];

export default function Footer() {
  return (
    <footer
      className={`e9-footer ${kogama.variable}`}
      id="site-footer"
      style={{
        "--e9-sky-bg": `url("${assetPath("/images/footer-sky.png")}")`,
      }}
    >
      <div className="e9-top-fade" aria-hidden="true" />
      <div className="e9-sky-glow" aria-hidden="true" />

      <div className="e9-dragon-stage" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="e9-dragon"
          src={assetPath("/dragon-rider.webp")}
          alt=""
          draggable={false}
        />
      </div>

      <section
        className="e9-footer-info"
        aria-label="SPEC NITH footer information"
      >
        <div className="e9-grid">
          <div>
            <a className="e9-brand" href="#home" aria-label="SPEC NITH">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="e9-brand-logo"
                src={assetPath("/images/MainPage/spec-logo.png")}
                alt="SPEC NITH"
                draggable={false}
              />
            </a>
          </div>

          <nav aria-label="Resources">
            <h3>RESOURCES</h3>
            <ul>
              {RESOURCES.map((item) => {
                const isExternal = item.href.startsWith("http");
                return (
                  <li key={item.label}>
                    <a
                      className="e9-link"
                      href={item.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div>
            <h3>ADDRESS</h3>
            <ul>
              <li>NIT Hamirpur</li>
              <li>Hamirpur, Himachal Pradesh</li>
              <li>India - 177005</li>
              <li>
                <a className="e9-link" href="#">
                  Venue Guide
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3>CONNECT</h3>
            <div className="e9-socials">
              {SOCIALS.map(({ label, href, Icon }) => {
                const isExternal = href.startsWith("http");
                return (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    title={label}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
            <a
              className="e9-cta"
              href="https://electrothon-8-0.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              ELECTROTHON 8.0
            </a>
          </div>
        </div>

        <p className="e9-copy">
          <span>© 2026, SPEC NITH. All rights reserved.</span>
        </p>
      </section>
    </footer>
  );
}
