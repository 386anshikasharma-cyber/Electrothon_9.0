"use client";
import { useState } from "react";
import Image from "next/image";
import specLogo from "../../../public/images/spec-logo.png";
import "./navbar-logos.css";
const upcoming = [["Themes","themes"],["Challenges","challenges"]];
export default function Navbar({navigate}) {
  const [open,setOpen]=useState(false);
  function go(e,end){e.preventDefault();setOpen(false);navigate(end);}
  function scrollToSection(e,id){e.preventDefault();setOpen(false);const el=document.getElementById(id);if(!el)return;const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;el.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});}
  return <header className="header"><a className="brand" href="#home" onClick={e=>go(e,false)} aria-label="SPEC NIT Hamirpur — home"><Image className="spec-logo" src={specLogo} alt="SPEC NIT Hamirpur" width={662} height={373} priority /></a><nav className="nav" id="electrothon-nav" aria-label="Main navigation" data-open={open}><a href="#home" id="navHome" onClick={e=>go(e,false)}>Home</a><a href="#aboutContent" id="navAbout" onClick={e=>go(e,true)}>About</a><a href="#run-of-show" id="navSchedule" onClick={e=>scrollToSection(e,"run-of-show")}>Timeline</a><a href="#sponsors" id="navSponsors" onClick={e=>scrollToSection(e,"sponsors")}>Sponsors</a>{upcoming.map(([label,id])=><span key={id} aria-disabled="true" title="Section not yet implemented">{label}</span>)}<a href="#faqs" id="navFaqs" onClick={e=>scrollToSection(e,"faqs")}>FAQs</a><a href="#contact" id="navContact" onClick={e=>scrollToSection(e,"contact")}>Contact</a><span className="nav-indicator" id="navIndicator" aria-hidden="true"/></nav><div className="eventtag mlh-badge-slot" aria-hidden="true">
      {/* MLH application pending. Restore the image and remove aria-hidden only after acceptance.
      eslint-disable-next-line @next/next/no-img-element
      <img className="mlh-badge" src="https://s3.amazonaws.com/logged-assets/trust-badge/2026/mlh-trust-badge-2026-white.svg" alt="Major League Hacking — Official 2026 Season" />
      */}</div><button className="mobile-toggle" type="button" aria-expanded={open} aria-controls="electrothon-nav" onClick={()=>setOpen(v=>!v)}>{open?"Close":"Menu"}</button></header>;
}
