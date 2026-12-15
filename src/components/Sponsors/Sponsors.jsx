"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./Sponsors.module.css";

/*const titleSponsor = {
  name: "Google DeepMind",
  logo: "/images/sponsors/google-deepmind.png",
  url: "https://deepmind.google/",
};

const eventPartner = {
  name: "MLH",
  logo: "/images/sponsors/mlh_logo.png",
  url: "https://mlh.io/",
};

const arcancellerSponsors = [
  {
    name: "IQ AI",
    logo: "/images/sponsors/iqai_logo.png",
    url: "https://iqai.com/",
  },
  {
    name: "GitHub",
    logo: "/images/sponsors/GitHub-logo-White-2013.png",
    url: "https://github.com/",
  },
];*/

const coinseerSponsors = [
  {
    name: "Devfolio",
    logo: "/images/sponsors/Devfolio_Logo-White.png",
    alt: "DEVFOLIO LOGO",
    url: "https://devfolio.co/",
  },
 /* {
    name: "ETHIndia",
    logo: "/images/sponsors/ethindia-light.png",
    url: "https://ethindia.co/",
  },
  {
    name: "NPHC",
    logo: "/images/sponsors/NHPC_logo.png",
    url: "https://nphc.in/",
  },*/
];

function hideBrokenLogo(e) {
  e.currentTarget.style.display = "none";
}

function PopUp({ children, className = "", delay = 0, threshold = 0.12 }) {
  const ref = useRef(null);
  const [popped, setPopped] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPopped(true);
          observer.unobserve(node);
        }
      },
      { threshold, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`${styles.popItem} ${popped ? styles.popped : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export default function Sponsers() {
  return (
    <section id="sponsors" className={styles.section}>
      <div className={styles.wrapper}>
        <PopUp className={styles.header} delay={0} threshold={0.08}>
          <h2 className={styles.title}>
            OUR SPONSORS <span className={styles.kanji}>協賛</span>
          </h2>
          <div className={styles.divider} />
        </PopUp>

        {/* <div className={styles.tierBlock}>
          <PopUp delay={180} threshold={0.08}>
            <h3 className={styles.tierHeading}>TITLE SPONSOR</h3>
          </PopUp>

          <PopUp delay={360} threshold={0.08}>
            <a
              href={titleSponsor.url}
              target="_blank"
              rel="noreferrer"
              aria-label={titleSponsor.name}
              className={`${styles.card} ${styles.titleCard}`}
            >
              <img
                src={titleSponsor.logo}
                alt={titleSponsor.name}
                className={styles.logo}
                onError={hideBrokenLogo}
              />
            </a>
          </PopUp>
        </div>

        <div className={styles.tierBlock}>
          <PopUp delay={0} threshold={0.15}>
            <h3 className={styles.tierHeading}>EVENT PARTNER</h3>
          </PopUp>

          <PopUp delay={160} threshold={0.15}>
            <a
              href={eventPartner.url}
              target="_blank"
              rel="noreferrer"
              aria-label={eventPartner.name}
              className={`${styles.card} ${styles.partnerCard}`}
            >
              <img
                src={eventPartner.logo}
                alt={eventPartner.name}
                className={styles.logo}
                onError={hideBrokenLogo}
              />
            </a>
          </PopUp>
        </div>

        <div className={styles.tierBlock}>
          <PopUp delay={0} threshold={0.15}>
            <h3 className={styles.tierHeading}>ARCANCELLER SPONSORS</h3>
          </PopUp>

          <div className={styles.gridTwo}>
            {arcancellerSponsors.map((item, index) => (
              <PopUp key={item.name} delay={140 + index * 160} threshold={0.15}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.name}
                  className={styles.card}
                >
                  <img
                    src={item.logo}
                    alt={item.name}
                    className={styles.logo}
                    onError={hideBrokenLogo}
                  />
                </a>
              </PopUp>
            ))}
          </div>
        </div>*/}

        <div className={styles.tierBlock}>
         {/* <PopUp delay={0} threshold={0.15}>
            <h3 className={styles.tierHeading}>COINSEER SPONSORS</h3>
          </PopUp>*/}

         <div className={styles.gridThree}>
  {coinseerSponsors.map((item, index) => (
    <PopUp
      key={item.name}
      className={coinseerSponsors.length === 1 ? styles.centerSpan : ""}
      delay={140 + index * 160}
      threshold={0.15}
    >
      <a
        href={item.url}
        target="_blank"
        rel="noreferrer"
        aria-label={item.name}
        className={styles.card}
      >
                  <img
                    src={item.logo}
                    alt={item.alt || item.name}
                    className={styles.logo}
                    onError={hideBrokenLogo}
                  />
                </a>
              </PopUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}