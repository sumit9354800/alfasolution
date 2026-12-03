import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { JsonLd } from "./JsonLd";
import { env } from "@/server/env";
import { canOptimizeImage } from "@/lib/format";

/**
 * Page header used across the site: a dark band with a background photo,
 * breadcrumbs, title and lede, and an optional photo card on the right.
 * Buttons and chips passed as children are restyled for the dark background in globals.css (.page-hero).
 */
export function PageIntro({
  title,
  lede,
  children,
  crumbs,
  image = "/hero-bg/home-hero.png",
  media,
  mediaAlt = "",
}: {
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  crumbs?: { label: string; href?: string }[];
  /** Kept for compatibility; the header is always dark now. */
  dark?: boolean;
  /** Background photo (dimmed). */
  image?: string;
  /** Optional photo shown as a card beside the text on large screens. */
  media?: string | null;
  mediaAlt?: string;
}) {
  return (
    <section className="page-hero relative overflow-hidden bg-ink text-white">
      <Image src={image} alt="" fill priority sizes="100vw" unoptimized={!canOptimizeImage(image)} className="object-cover opacity-30" />
      <div
        className="absolute inset-0 bg-[radial-gradient(50%_80%_at_85%_30%,rgb(154_91_40/0.4),transparent_70%),linear-gradient(90deg,var(--color-ink)_30%,rgb(25_29_39/0.7)_70%,rgb(25_29_39/0.45))]"
        aria-hidden="true"
      />
      <div className={`container-site relative grid items-center gap-10 pb-14 pt-10 sm:pb-20 sm:pt-14 ${media ? "lg:grid-cols-[1.25fr_0.75fr]" : ""}`}>
        <div className="hero-rise">
          {crumbs ? <Breadcrumbs items={crumbs} dark /> : null}
          <h1 className="display-lg mt-6 max-w-4xl text-white">{title}</h1>
          {lede ? <p className="lede mt-5 max-w-2xl !text-white/70">{lede}</p> : null}
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
        {media ? (
          <div className="hero-frame relative hidden aspect-[4/3] overflow-hidden rounded-[var(--radius-frame)] shadow-2xl ring-1 ring-white/15 lg:block">
            <Image src={'/work/hero-card.png'} alt={mediaAlt} fill priority sizes="420px" unoptimized={!canOptimizeImage(media)} className="object-cover object-top" />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Wide photo band with a short caption — breaks up long text pages. */
export function PhotoBand({ images, caption }: { images: { src: string; alt: string }[]; caption?: ReactNode }) {
  if (!images.length) return null;
  return (
    <section className="bg-white">
      <div className="container-site py-12 sm:py-16">
        <div className={`grid gap-4 ${images.length >= 3 ? "sm:grid-cols-[1.4fr_1fr_1fr]" : images.length === 2 ? "sm:grid-cols-2" : ""}`}>
          {images.slice(0, 3).map((img, i) => (
            <div key={img.src + i} className={`relative overflow-hidden rounded-[var(--radius-frame)] ${i === 0 ? "aspect-[16/10]" : "aspect-[4/5] sm:aspect-auto"} ${i > 0 ? "hidden sm:block" : ""}`}>
              <Image src={img.src} alt={img.alt} fill sizes="(max-width: 640px) 100vw, 40vw" unoptimized={!canOptimizeImage(img.src)} className="object-cover" />
            </div>
          ))}
        </div>
        {caption ? <p className="mt-5 max-w-2xl text-slate">{caption}</p> : null}
      </div>
    </section>
  );
}

export function Breadcrumbs({ items, dark = false }: { items: { label: string; href?: string }[]; dark?: boolean }) {
  const all = [{ label: "Home", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className={`text-sm ${dark ? "text-white/50" : "text-slate"}`}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((item, index) => (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {index > 0 ? <span aria-hidden="true">/</span> : null}
              {item.href && index < all.length - 1 ? (
                <Link href={item.href} className={dark ? "hover:text-white" : "hover:text-ink"}>
                  {item.label}
                </Link>
              ) : (
                <span aria-current={index === all.length - 1 ? "page" : undefined} className={dark ? "text-white/80" : "text-ink"}>
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.label,
            ...(item.href ? { item: `${env.siteUrl}${item.href === "/" ? "" : item.href}` } : {}),
          })),
        }}
      />
    </>
  );
}

export function SectionHeader({ title, lede, action, className = "" }: { title: ReactNode; lede?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-2xl">
        <h2 className="display-md">{title}</h2>
        {lede ? <p className="mt-4 text-[1.05rem] leading-relaxed text-slate">{lede}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function CtaBand({ title, body, label, href }: { title: string; body?: string; label: string; href: string }) {
  return (
    <section className="bg-paper">
      <div className="container-site py-16 sm:py-20">
        <div className="grid gap-8 rounded-[var(--radius-frame)] bg-ink px-7 py-12 text-white sm:px-12 md:grid-cols-[1.4fr_1fr] md:items-end md:py-16">
          <div>
            <h2 className="display-md max-w-xl">{title}</h2>
            {body ? <p className="mt-4 max-w-lg text-white/65">{body}</p> : null}
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link href={href} className="btn bg-white text-ink hover:bg-accent-tint">
              {label}
            </Link>
            <Link href="/work" className="btn btn-ghost-light">
              See our work
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqList({ items, withSchema = true }: { items: { id: number; question: string; answer: string }[]; withSchema?: boolean }) {
  if (!items.length) return null;
  return (
    <>
      <div className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <details key={item.id} className="group py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-[1.08rem] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown size={18} className="shrink-0 text-slate transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="max-w-3xl pb-6 leading-relaxed text-slate">{item.answer}</p>
          </details>
        ))}
      </div>
      {withSchema ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
          }}
        />
      ) : null}
    </>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-line-strong bg-white px-6 py-14 text-center">
      <h3 className="text-xl">{title}</h3>
      {body ? <p className="mx-auto mt-3 max-w-md text-slate">{body}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Pagination({ page, pages, hrefFor }: { page: number; pages: number; hrefFor: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-between border-t border-line pt-6 text-sm">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className="btn btn-outline btn-sm" rel="prev">
          Newer posts
        </Link>
      ) : (
        <span />
      )}
      <span className="text-slate">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link href={hrefFor(page + 1)} className="btn btn-outline btn-sm" rel="next">
          Older posts
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
