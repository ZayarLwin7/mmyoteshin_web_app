import { Play } from "lucide-react";
import Link from "next/link";

import { publicEnv } from "@/lib/env";

/**
 * Site footer — flat, quiet, and compact: brand block, three link columns and
 * the rights line. Carries the disclosure links the launch checklist
 * requires: privacy, terms, copyright/takedown, advertising and contact.
 */

const SECTIONS = [
  {
    title: "Browse",
    links: [
      { href: "/movies", label: "All films" },
      { href: "/series", label: "All series" },
      { href: "/genres", label: "Genres" },
      { href: "/years", label: "Years" },
      { href: "/search", label: "Search" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/about", label: "About & editorial standards" },
      { href: "/contact", label: "Contact" },
      { href: "/advertising", label: "Advertising disclosure" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms of use" },
      { href: "/copyright", label: "Copyright & takedown" },
    ],
  },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-white/10">
      <div className="container-page py-14">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="bg-accent text-accent-ink grid size-8 place-items-center rounded-[9px]">
                <Play className="size-4 fill-current" strokeWidth={0} aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-bold tracking-[-0.04em] text-white">
                {publicEnv.siteName}
              </span>
            </Link>
            <p className="text-ink-muted mt-4 max-w-xs text-sm leading-relaxed">
              A curated catalogue of films and series with original editorial writing and clearly
              labelled links to authorized distribution.
            </p>
          </div>

          {SECTIONS.map((section) => (
            <nav key={section.title} aria-label={section.title}>
              <h2 className="text-eyebrow mb-4">{section.title}</h2>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-ink-muted hover:text-ink text-sm transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-ink-subtle max-w-xl text-xs leading-relaxed">
            © {year} {publicEnv.siteName}. Editorial content is original. Film metadata and artwork
            remain the property of their respective rights holders.
          </p>
          <Link
            href="/copyright"
            className="text-ink-subtle hover:text-ink shrink-0 text-xs underline underline-offset-4 transition-colors"
          >
            Report a problem
          </Link>
        </div>
      </div>
    </footer>
  );
}
