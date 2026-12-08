"use client";

import { MessageCircle } from "lucide-react";

export function WhatsAppButton({ number }: { number: string }) {
  const sanitized = number.replace(/\D/g, "");
  if (!sanitized) return null;
  return <a className="whatsapp-float" href={`https://wa.me/${sanitized}`} target="_blank" rel="noopener noreferrer" aria-label="Hubungi melalui WhatsApp"><MessageCircle size={22} aria-hidden="true" /></a>;
}
