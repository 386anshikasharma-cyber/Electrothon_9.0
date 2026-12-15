import { readdir } from "node:fs/promises";
import path from "node:path";
import type { CSSProperties } from "react";
import { Cinzel } from "next/font/google";
import Image from "next/image";
import "./organisers.css";

const cinzel = Cinzel({ subsets: ["latin"], weight: "700", display: "swap" });

const IMAGE_EXTENSIONS = /\.(webp|png|jpe?g|avif)$/i;

type OrganizerItem = {
  id: string;
  name: string;
  src: string;
};

function formatOrganizerName(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

async function loadTeamGroup(folder: "third_year" | "second_year"): Promise<OrganizerItem[]> {
  const directory = path.join(process.cwd(), "public", "images", "team", folder);
  let entries: string[] = [];

  try {
    entries = await readdir(directory);
  } catch {
    return [];
  }

  return entries
    .filter((file) => IMAGE_EXTENSIONS.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
    .map((file) => ({
      id: `${folder}-${file}`,
      name: formatOrganizerName(file),
      src: `/images/team/${folder}/${encodeURIComponent(file)}`,
    }));
}

function OrganizerCard({ item }: { item: OrganizerItem }) {
  return (
    <article className="organizer-card">
      <div className="organizer-card-inner">
        <div className="organizer-card-top">
          <span className="organizer-card-brand">
            <Image
              src="/images/spec-logo.png"
              alt="SPEC"
              width={662}
              height={373}
              className="organizer-card-logo"
            />
            <span className="organizer-card-sep" aria-hidden="true">
              &middot;
            </span>
            <span>ELECTROTHON 9.0</span>
          </span>
        </div>

        <div className="organizer-card-photo">
          <Image
            src={item.src}
            alt={item.name}
            fill
            sizes="(max-width: 850px) 200px, 232px"
            className="organizer-card-img"
          />
        </div>

        <footer className="organizer-card-footer">
          <p className="organizer-card-name" title={item.name}>
            {item.name}
          </p>
          <span className="organizer-card-role">ORGANISER</span>
        </footer>
      </div>
    </article>
  );
}

function MarqueeRow({
  items,
  direction,
  label,
}: {
  items: OrganizerItem[];
  direction: "left" | "right";
  label: string;
}) {
  if (items.length === 0) return null;

  const durationSeconds = Math.max(36, Math.round(items.length * 2.8));
  const trackStyle = {
    "--marquee-duration": `${durationSeconds}s`,
  } as CSSProperties;

  return (
    <div className="organizers-marquee" role="region" aria-label={label}>
      <div
        className="organizers-track"
        data-direction={direction}
        style={trackStyle}
      >
        <div className="organizers-group">
          {items.map((item) => (
            <OrganizerCard key={item.id} item={item} />
          ))}
        </div>
        <div className="organizers-group" aria-hidden="true">
          {items.map((item) => (
            <OrganizerCard key={`${item.id}-clone`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function Organizers() {
  const [thirdYear, secondYear] = await Promise.all([
    loadTeamGroup("third_year"),
    loadTeamGroup("second_year"),
  ]);

  return (
    <section
      className="organizers-section"
      id="organizers"
      aria-labelledby="organizers-heading"
    >
      <div className="organizers-bg" aria-hidden="true">
        <Image
          src="/images/background_for_organiser.webp"
          alt=""
          fill
          sizes="100vw"
          className="organizers-bg-image"
        />
      </div>
      <div className="organizers-bg-overlay" aria-hidden="true" />

      <header className="organizers-header">
        <h2
          id="organizers-heading"
          className="organizers-title"
          style={{ fontFamily: cinzel.style.fontFamily, fontWeight: 700 }}
        >
          ORGANIZERS
        </h2>
      </header>

      <div className="organizers-rows">
        <MarqueeRow
          items={thirdYear}
          direction="left"
          label="Third year organizers"
        />
        <MarqueeRow
          items={secondYear}
          direction="right"
          label="Second year organizers"
        />
      </div>
    </section>
  );
}
