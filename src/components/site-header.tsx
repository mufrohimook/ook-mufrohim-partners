"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const links = [
  ["Tentang", "/tentang"],
  ["Bidang Praktik", "/bidang-praktik"],
  ["Pengalaman", "/#pengalaman"],
  ["Profesional", "/#profesional"],
  ["Insight", "/insight"],
  ["Webinar", "/webinar"],
  ["Kontak", "/kontak"],
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 18);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`site-header ${scrolled ? "site-header--scrolled" : ""}`}>
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="OOK MUFROHIM & PARTNERS — Beranda" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Image src="/omp-logo-transparent.png" width={2172} height={724} sizes="(max-width: 480px) 88px, (max-width: 760px) 112px, 148px" alt="Logo OM&P OOK MUFROHIM & PARTNERS" /></span>
          <span>OOK MUFROHIM <i>&</i> PARTNERS<small>Counsel You Can Trust</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          <Link className="button button--small" href="/kontak">Konsultasi</Link>
        </nav>
        <button className="menu-toggle" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobile-nav"
            aria-label="Navigasi mobile"
            initial={reduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduced ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            {links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
            <Link className="button" href="/kontak" onClick={() => setOpen(false)}>Konsultasi</Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
