"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./FAQ.module.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type FAQItemData = {
  question: string;
  answer: string;
  category: string;
};

const QUESTIONS: FAQItemData[] = [
  {
    question: "Will the travel and food + accommodation charges be covered?",
    answer:
      "There will be no travel reimbursements provided to the hackathon attendees. But we will take care of your food and accommodation.",
    category: "logistics",
  },
  {
    question: "Who can apply to Electrothon 8.0?",
    answer:
      "You must be at least 18 years old and enrolled at any designated university or college. Any student from any branch and year can participate.",
    category: "eligibility",
  },
  {
    question: "What if I have never been to a hackathon before?",
    answer:
      "We require simply that you be curious and enthusiastic to join us on this journey. We will have talks, mentors, and workshops to help you with your project and figure things out.",
    category: "general",
  },
  {
    question: "Do I need prior development experience?",
    answer:
      "No, you do not require any prior experience in development. We will provide you with mentors to help you figure stuff out. A will to think, learn, and collaborate is what matters.",
    category: "general",
  },
  {
    question: "What are the selection and evaluation criteria?",
    answer:
      "Evaluation criteria include the novelty of the idea, complexity, clarity, feasibility, practicability, sustainability, scale of impact, user experience, and potential for future prospects.",
    category: "evaluation",
  },
  {
    question: "Are there any sponsored challenges and API prizes?",
    answer:
      "Yes! There will be API prizes from multiple sponsors to build a hack on top of their APIs or SDKs. Keep an eye out on the website and social media handles for more details.",
    category: "prizes",
  },
  {
    question: "Can a college have multiple teams?",
    answer:
      "There is no limitation in this case. We also welcome teams full of members from various backgrounds or institutions. Diversity is encouraged!",
    category: "eligibility",
  },
  {
    question: "What do I get from the event if I win?",
    answer:
      "Winners will be awarded with monetary prizes. Short-listed teams will be given recognition. Winners of the finest hacks created using partner APIs and SDKs will receive special prizes.",
    category: "prizes",
  },
  {
    question: "What is the goal of Electrothon 8.0?",
    answer:
      "Our goal is to foster an atmosphere where innovative concepts and technology approaches are welcomed. A gathering spot for engineers, technologists, and designers to collaborate on challenges.",
    category: "general",
  },
  {
    question: "How does Electrothon promote diversity?",
    answer:
      "We believe that diversity is for all of us. Electrothon supports competitors from different regions, religions, the specially-abled, beginners, people of color, and everybody who dreams of greatness.",
    category: "general",
  },
  {
    question: "Do we need to apply in teams?",
    answer:
      "For the experience to be fun and collaborative, we require that you register in teams of a minimum of 2 and a maximum of 4 participants.",
    category: "eligibility",
  },
  {
    question: "What if I have more queries?",
    answer:
      "You can contact us on our social media handles, or email us at community.spec@gmail.com for more efficiency and detailed information.",
    category: "support",
  },
  {
    question: "What is the cost of participation?",
    answer:
      "Zero. Zip. Zilch. Nada. Nothing. Our wonderful sponsors have made registration absolutely free, turning it into a truly enchanting experience for all.",
    category: "logistics",
  },
];

const CATEGORIES = [
  { id: "general", label: "General" },
  { id: "eligibility", label: "Eligibility" },
  { id: "prizes", label: "Prizes" },
  { id: "logistics", label: "Logistics" },
  { id: "support", label: "Support" },
] as const;

function ChevronIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function FAQAccordionCard({
  id,
  question,
  answer,
}: {
  id: string;
  question: string;
  answer: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState("0px");

  useEffect(() => {
    if (isOpen && contentRef.current) {
      setMaxHeight(`${contentRef.current.scrollHeight}px`);
    } else {
      setMaxHeight("0px");
    }
  }, [isOpen, answer]);

  useEffect(() => {
    const onResize = () => {
      if (isOpen && contentRef.current) {
        setMaxHeight(`${contentRef.current.scrollHeight}px`);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isOpen]);

  return (
    <div className={`${styles.card} ${isOpen ? styles.cardOpen : ""}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setIsOpen((open) => !open)}
        className={styles.questionBtn}
      >
        <span className={styles.questionText}>{question}</span>
        <span className={styles.chevronWrap}>
          <ChevronIcon isOpen={isOpen} />
        </span>
      </button>

      <div
        id={id}
        ref={contentRef}
        style={{ maxHeight }}
        className={styles.answerOuter}
      >
        <div className={styles.answerInner}>
          <div className={styles.answerDivider} aria-hidden="true" />
          <p className={styles.answerText}>{answer}</p>
        </div>
      </div>
    </div>
  );
}

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState<string>(CATEGORIES[0].id);
  const [ropeRevealed, setRopeRevealed] = useState(
    () => typeof IntersectionObserver === "undefined"
  );
  const categoryColRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = categoryColRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRopeRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const filteredFaqs = QUESTIONS.filter((q) => q.category === activeCategory);

  return (
    <section id="faqs" aria-labelledby="faqs-heading" className={styles.section}>
      <div className={styles.container}>
        <h2 id="faqs-heading" className={styles.heading}>
          Frequently asked questions
        </h2>

        <div className={styles.layout}>
          <div className={styles.categoryCol} ref={categoryColRef}>
            <div className={styles.ropeBackdrop} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${basePath}/images/faq-rope.png`}
                alt=""
                className={`${styles.ropeImage} ${ropeRevealed ? styles.ropeRevealed : ""}`}
              />
            </div>

            <div
              className={styles.categoryList}
              role="tablist"
              aria-label="FAQ categories"
            >
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat.id)}
                    style={{
                      backgroundImage: `url("${basePath}/images/faq-wood-texture.webp")`,
                    }}
                    className={`${styles.plaque} ${isActive ? styles.plaqueActive : ""}`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={styles.faqCol}
            role="tabpanel"
            aria-label={`${activeCategory} questions`}
          >
            {filteredFaqs.map((item, index) => (
              <FAQAccordionCard
                key={`question-${activeCategory}-${index}`}
                id={`faq-${activeCategory}-${index}`}
                question={item.question}
                answer={item.answer}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
