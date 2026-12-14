"use client";
import { useEffect, useState } from "react";
import "./shrine-clock.css";

const DEFAULT_START = "2027-01-01T00:00:00+05:30";
const labels = ["Days", "Hours", "Minutes", "Seconds"];
const initial = labels.map(() => ({ value: "--", previous: "--" }));

function FlipCard({ value, previous }) {
  const changed = value !== previous;
  return <div className="shrine-clock-card" aria-hidden="true">
    <div className="shrine-clock-face shrine-clock-top"><span>{value}</span></div>
    <div className="shrine-clock-face shrine-clock-bottom"><span>{value}</span></div>
    {changed && <div className="shrine-clock-cycle" key={value}>
      <div className="shrine-clock-face shrine-clock-bottom shrine-clock-old"><span>{previous}</span></div>
      <div className="shrine-clock-face shrine-clock-top shrine-clock-out"><span>{previous}</span></div>
      <div className="shrine-clock-face shrine-clock-bottom shrine-clock-in"><span>{value}</span></div>
    </div>}
    <i className="shrine-clock-hinge shrine-clock-hinge-left"/>
    <i className="shrine-clock-hinge shrine-clock-hinge-right"/>
  </div>;
}

export default function Countdown() {
  const [digits, setDigits] = useState(initial);
  useEffect(() => {
    const configured = Date.parse(process.env.NEXT_PUBLIC_ELECTROTHON_START || DEFAULT_START);
    const deadline = Number.isFinite(configured) ? configured : Date.parse(DEFAULT_START);
    const tick = () => {
      const n = Math.max(0, Math.ceil((deadline-Date.now())/1000));
      const next = [Math.floor(n/86400), Math.floor(n/3600)%24, Math.floor(n/60)%60, n%60]
        .map(v => String(v).padStart(2,"0"));
      setDigits(old => old.every((v,i) => v.value===next[i]) ? old : old.map((v,i) =>
        v.value===next[i] ? v : { value: next[i], previous: v.value==="--" ? next[i] : v.value }));
    };
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 250);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, []);
  const finished = digits.every(d => d.value === "00");
  return <div className="countdown shrine-clock" role="timer" aria-label="Registration countdown" aria-live="off">
    <div className="shrine-clock-caption">{finished ? "Registration opens now" : "Registration closes in"}</div>
    <div className="shrine-clock-units">
      {labels.map((label,i) => <div className="shrine-clock-unit" key={label}>
        <span className="shrine-clock-readable">{digits[i].value} </span>
        <FlipCard {...digits[i]}/>
        <small>{label}</small>
      </div>)}
    </div>
  </div>;
}
