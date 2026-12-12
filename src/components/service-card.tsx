import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Building2, FileText, Gavel, Landmark, Scale, ShieldCheck } from "lucide-react";
import type { PracticeArea } from "@/lib/site";
import { Reveal } from "@/components/reveal";

const icons = { Scale, Building2, Landmark, BriefcaseBusiness, ShieldCheck, FileText, Gavel };

export function ServiceCard({ area, index = 0 }: { area: PracticeArea; index?: number }) {
  const Icon = icons[area.icon];
  return (
    <Reveal delay={index * 0.06} className="service-card-wrap">
      <Link href={`/bidang-praktik/${area.slug}`} className="service-card">
        <span className="service-icon"><Icon size={23} strokeWidth={1.5} aria-hidden="true" /></span>
        <span className="eyebrow">0{index + 1}</span>
        <h3>{area.name}</h3>
        <p>{area.summary}</p>
        <span className="text-link">Pelajari layanan <ArrowUpRight size={16} aria-hidden="true" /></span>
      </Link>
    </Reveal>
  );
}
