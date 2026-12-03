import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ClipboardList,
  Code,
  Gauge,
  IndianRupee,
  LifeBuoy,
  Mail,
  Palette,
  Phone,
  Rocket,
  Search,
  Users,
} from "lucide-react";
import type { PortfolioProject, Service } from "@/server/repos/content";
import { canOptimizeImage, formatDate } from "@/lib/format";
import {
  PROJECT_FALLBACKS,
  STUDIO_FALLBACKS,
  projectImage,
  serviceImage,
} from "@/components/site/images";

/* ------------------------------------------------------------------------ */
/* Image helpers                                                            */
/* ------------------------------------------------------------------------ */

function Img({
  src,
  alt,
  sizes,
  className = "",
  priority,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!canOptimizeImage(src)}
      className={`object-cover ${className}`}
    />
  );
}

/** Small section label + heading, used across the page. */
function Heading({
  kicker,
  title,
  lede,
  light = false,
  center = false,
}: {
  kicker: string;
  title: string;
  lede?: string;
  light?: boolean;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p
        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${light ? "bg-white/10 text-accent-light" : "bg-accent-tint text-accent-deep"}`}
      >
        <span
          className="h-1.5 w-1.5 rounded-full bg-current"
          aria-hidden="true"
        />
        {kicker}
      </p>
      <h2 className={`display-md mt-4 ${light ? "text-white" : ""}`}>
        {title}
      </h2>
      {lede ? (
        <p
          className={`mt-4 text-[1.05rem] leading-relaxed ${light ? "text-white/65" : "text-slate"}`}
        >
          {lede}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* Hero                                                                     */
/* ------------------------------------------------------------------------ */

export function HomeHero({
  headline,
  subheadline,
  primary,
  secondary,
  stats,
  liveCount,
}: {
  headline: string;
  subheadline?: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  stats: { value: string; label: string }[];
  liveCount: number;
}) {
  const highlight = stats[0];
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <Image
        src="/hero-bg/home-hero.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-35"
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(55%_70%_at_80%_40%,rgb(154_91_40/0.45),transparent_70%),linear-gradient(90deg,var(--color-ink)_25%,rgb(25_29_39/0.75)_60%,rgb(25_29_39/0.4))]"
        aria-hidden="true"
      />

      <div className="container-site relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-24">
        <div className="hero-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-white/80 backdrop-blur">
            <span className="live-dot" aria-hidden="true" />
            Website &amp; app development studio, India
          </p>
          <h1 className="display-xl mt-6 max-w-[15ch] text-white">
            {headline}
          </h1>
          {subheadline ? (
            <p className="lede mt-6 max-w-xl !text-white/70">{subheadline}</p>
          ) : null}
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={primary.href} className="btn btn-primary">
              {primary.label}
            </Link>
            <Link href={secondary.href} className="btn btn-ghost-light">
              {secondary.label}
            </Link>
          </div>
          {stats.length ? (
            <dl className="mt-12 grid max-w-xl grid-cols-2 gap-x-8 gap-y-5 border-t border-white/15 pt-7 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col">
                  <dt className="text-[0.8rem] leading-snug text-white/55">
                    {s.label}
                  </dt>
                  <dd className="order-first font-display text-3xl font-semibold tracking-tight text-accent-light">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        {/* Image collage */}
        <div className="hero-frame relative mx-auto h-[340px] w-full max-w-[560px] sm:h-[440px] lg:h-[500px]">
          <div className="absolute right-0 top-0 aspect-[16/10] w-[88%] overflow-hidden rounded-[var(--radius-frame)] shadow-2xl ring-1 ring-white/15">
            <Img
              src="/service/web.png"
              alt="Website design on a desktop screen"
              sizes="(max-width: 1024px) 90vw, 500px"
              priority
            />
          </div>
          <div className="float-slow absolute bottom-0 left-0 aspect-[4/3] w-[54%] overflow-hidden rounded-[var(--radius-frame)] border-4 border-ink shadow-2xl">
            <Img
              src="/service/app.png"
              alt="Mobile app screens"
              sizes="(max-width: 1024px) 50vw, 300px"
            />
          </div>
          {liveCount > 0 ? (
            <div className="float-slow-2 absolute left-[4%] top-[8%] flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-ink shadow-xl sm:left-[-2%]">
              <span className="live-dot" aria-hidden="true" />
              <span className="text-sm">
                <strong className="font-display">{liveCount}+</strong> live
                client websites
              </span>
            </div>
          ) : null}
          {highlight ? (
            <div className="float-slow absolute bottom-[6%] right-[2%] rounded-xl bg-accent px-4 py-3 text-white shadow-xl">
              <p className="font-display text-2xl font-semibold leading-none">
                {highlight.value}
              </p>
              <p className="mt-1 text-xs text-white/85">{highlight.label}</p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */
/* Scrolling strip of launched projects                                     */
/* ------------------------------------------------------------------------ */

export function ProjectStrip({ projects }: { projects: PortfolioProject[] }) {
  if (!projects.length) return null;
  let items = projects.map((p, i) => ({
    key: p.id,
    href: `/work/${p.slug}`,
    title: p.title,
    image: projectImage(p, i),
  }));
  while (items.length < 8)
    items = [
      ...items,
      ...items.map((it) => ({
        ...it,
        key: Number(`${it.key}${items.length}`),
      })),
    ];

  const row = (hidden: boolean) =>
    items.map((it, i) => (
      <Link
        key={`${hidden ? "b" : "a"}-${it.key}-${i}`}
        href={it.href}
        tabIndex={hidden ? -1 : undefined}
        aria-hidden={hidden || undefined}
        className="group mr-5 block w-[240px] shrink-0 sm:w-[280px]"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-paper">
          <Img
            src={it.image}
            alt={hidden ? "" : `${it.title} website`}
            sizes="280px"
            className="object-top transition-transform duration-700 group-hover:scale-105"
          />
        </div>
        <p className="mt-2.5 truncate text-sm font-medium text-slate group-hover:text-ink">
          {it.title}
        </p>
      </Link>
    ));

  return (
    <section className="border-b border-line bg-white py-12">
      <p className="container-site text-center text-sm text-slate">
        Websites and apps we’ve launched for businesses across India
      </p>
      <div className="marquee-wrap mt-7 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="marquee">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */
/* Services with images                                                     */
/* ------------------------------------------------------------------------ */

// The "Not sure?" card fills whatever is left of the last row.
const CTA_SPAN_SM: Record<number, string> = { 0: "sm:col-span-2", 1: "" };
const CTA_SPAN_LG: Record<number, string> = {
  0: "lg:col-span-3",
  1: "lg:col-span-2",
  2: "lg:col-span-1",
};

export function ServicesShowcase({ services }: { services: Service[] }) {
  if (!services.length) return null;
  return (
    <section className="bg-paper">
      <div className="container-site py-20 sm:py-24">
        <Heading
          kicker="Our services"
          title="Everything your business needs online"
          lede="From your first website to a full web application or mobile app — strategy, design and engineering under one roof."
          center
        />
        {/* Swipeable row on phones, grid from tablet up */}
        <div className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {services.map((s, i) => (
            <Link
              key={s.id}
              href={`/services/${s.slug}`}
              className="group flex w-[80%] shrink-0 snap-start flex-col overflow-hidden sm:w-auto rounded-[var(--radius-frame)] border border-line bg-white transition-shadow hover:shadow-xl hover:shadow-ink/5"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Img
                  src={serviceImage(s, i)}
                  alt={s.title}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                  className="transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl">{s.title}</h3>
                <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-slate">
                  {s.short_description}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                  Explore service
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
          <div
            className={`relative flex min-h-[260px] w-[80%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[var(--radius-frame)] bg-ink p-7 text-white sm:w-auto ${CTA_SPAN_SM[services.length % 2]} ${CTA_SPAN_LG[services.length % 3]}`}
          >
            <Image
              src="/home/not-sure.png"
              alt=""
              fill
              sizes="(max-width: 1024px) 80vw, 1200px"
              className="object-cover opacity-60"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-transparent"
              aria-hidden="true"
            />
            <div className="relative max-w-xl">
              <h3 className="text-2xl text-white">Not sure what you need?</h3>
              <p className="mt-2 text-white/70">
                Tell us about your business and we’ll suggest the right solution
                and budget.
              </p>
              <Link href="/contact" className="btn btn-primary mt-6">
                Talk to us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */
/* Why choose us                                                            */
/* ------------------------------------------------------------------------ */

const REASONS = [
  {
    icon: IndianRupee,
    title: "Clear scope and price",
    body: "You know what you’re getting and what it costs before we start.",
  },
  {
    icon: Users,
    title: "One team, start to finish",
    body: "Designers and developers work together, with one point of contact for you.",
  },
  {
    icon: Gauge,
    title: "Built to load fast and rank",
    body: "Clean code, quick pages and SEO basics set up from day one.",
  },
  {
    icon: LifeBuoy,
    title: "Support after launch",
    body: "Updates, fixes and improvements once your site is live.",
  },
];

export function WhyUs({
  title,
  body,
  highlight,
}: {
  title?: string;
  body?: string;
  highlight?: { value: string; label: string };
}) {
  return (
    <section className="bg-white">
      <div className="container-site grid items-center gap-14 py-20 sm:py-24 lg:grid-cols-2">
        <div className="relative mx-auto w-full max-w-[560px] pb-10 pr-6 sm:pb-14 sm:pr-14">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-frame)]">
            <Img
              src="/home/why-main.png"
              alt="A business website bringing in new enquiries and orders"
              sizes="(max-width: 1024px) 90vw, 520px"
            />
          </div>
          <div className="absolute bottom-0 right-0 aspect-square w-[42%] overflow-hidden rounded-[var(--radius-frame)] border-[6px] border-white shadow-xl">
            <Img
              src="/home/why-inset.png"
              alt="A magnet pulling in messages, calls and orders"
              sizes="240px"
            />
          </div>
          {highlight ? (
            <div className="absolute left-4 top-4 rounded-xl bg-ink/90 px-4 py-3 text-white backdrop-blur">
              <p className="font-display text-2xl font-semibold leading-none text-accent-light">
                {highlight.value}
              </p>
              <p className="mt-1 text-xs text-white/75">{highlight.label}</p>
            </div>
          ) : null}
        </div>

        <div>
          <Heading
            kicker="Why Alfa Solution"
            title={title || "Why businesses choose us"}
            lede={body}
          />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {REASONS.map(({ icon: Icon, title: t, body: b }) => (
              <li
                key={t}
                className="rounded-[var(--radius-card)] border border-line p-5"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-tint text-accent">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate">{b}</p>
              </li>
            ))}
          </ul>
          <Link href="/about" className="btn btn-dark mt-8">
            More about us
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */
/* Process                                                                  */
/* ------------------------------------------------------------------------ */

const STEP_ICONS = [ClipboardList, Search, Palette, Code, Rocket];
const LG_COLS: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

export function ProcessBand({
  steps,
  kicker = "How we work",
  title,
  lede = "A fixed scope before we start, and something real to review at every stage.",
}: {
  steps: { title: string; description: string }[];
  kicker?: string;
  title?: string;
  lede?: string;
}) {
  if (!steps.length) return null;
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <Image
        src="/hero-bg/home-hero.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-20"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-ink via-ink/85 to-ink"
        aria-hidden="true"
      />
      <div className="container-site relative py-20 sm:py-24">
        <Heading
          kicker={kicker}
          title={title || `From idea to launch in ${steps.length} steps`}
          lede={lede}
          light
          center
        />
        <div className="relative mt-16">
          <div
            className="pointer-events-none absolute left-[10%] right-[10%] top-7 hidden h-px bg-gradient-to-r from-transparent via-accent-light/50 to-transparent lg:block"
            aria-hidden="true"
          />
          <ol
            className={`relative grid gap-7 sm:grid-cols-2 sm:gap-10 lg:gap-6 ${LG_COLS[Math.min(steps.length, 6)] ?? "lg:grid-cols-4"}`}
          >
            {steps.map((step, i) => {
              const Icon = STEP_ICONS[i % STEP_ICONS.length];
              return (
                <li
                  key={step.title}
                  className="relative flex gap-4 text-left sm:block sm:text-center"
                >
                  <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl sm:mx-auto bg-gradient-to-br from-accent to-accent-deep shadow-lg shadow-accent/30">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white font-display text-xs font-semibold text-ink">
                      {i + 1}
                    </span>
                  </span>
                  <div>
                    <h3 className="text-lg text-white sm:mt-5">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/60 sm:mx-auto sm:mt-2 sm:max-w-[28ch]">
                      {step.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */
/* Selected work — image bento                                              */
/* ------------------------------------------------------------------------ */

export function WorkBento({ projects }: { projects: PortfolioProject[] }) {
  if (!projects.length) return null;
  // Equal cards so every screenshot is shown whole: 6 or 3 in three columns, 4 or 2 in two.
  const n = projects.length;
  const count = n >= 6 ? 6 : n >= 4 ? 4 : n;
  const items = projects.slice(0, count);
  const cols =
    count % 3 === 0 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2";
  return (
    <section className="bg-paper">
      <div className="container-site py-20 sm:py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Heading
            kicker="Our work"
            title="Projects our clients are proud of"
            lede="Every project here is a real business website or app. Open one to try the live site."
          />
          <Link href="/work" className="btn btn-outline shrink-0">
            View all projects
          </Link>
        </div>
        <div className={`mt-12 grid gap-6 ${cols}`}>
          {items.map((p, i) => (
            <Link
              key={p.id}
              href={`/work/${p.slug}`}
              className="group flex flex-col overflow-hidden rounded-[var(--radius-frame)] border border-line bg-white transition-shadow hover:shadow-xl hover:shadow-ink/5"
            >
              {/* Whole screenshot, never cropped (matches the usual 1080 × 702 screenshot shape) */}
              <div className="relative aspect-[1080/702] overflow-hidden bg-paper">
                <Image
                  src={projectImage(p, i)}
                  alt={`${p.title} website`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 420px"
                  unoptimized={!canOptimizeImage(projectImage(p, i))}
                  className="object-contain transition-transform duration-700 group-hover:scale-[1.02]"
                />
                {p.live_url ? (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-ink shadow-sm">
                    <span className="live-dot" aria-hidden="true" />
                    Live site
                  </span>
                ) : null}
              </div>
              {/* Caption strip */}
              <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm text-slate">{p.category}</p>
                  <h3 className="mt-0.5 truncate text-lg">{p.title}</h3>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */
/* Insights with cover images                                               */
/* ------------------------------------------------------------------------ */

type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_image: string | null;
  category_name?: string | null;
  published_at: Date | string | null;
};

export function InsightsGrid({ posts }: { posts: Post[] }) {
  if (!posts.length) return null;
  return (
    <section className="bg-white">
      <div className="container-site py-20 sm:py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Heading
            kicker="Insights"
            title="Ideas to grow your business online"
          />
          <Link href="/blog" className="btn btn-outline shrink-0">
            All articles
          </Link>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {posts.map((post, i) => (
            <article key={post.id} className="group relative">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-card)] bg-paper">
                <Img
                  src={
                    post.cover_image ||
                    STUDIO_FALLBACKS[(i + 2) % STUDIO_FALLBACKS.length]
                  }
                  alt=""
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <p className="mt-5 text-sm text-slate">
                {post.category_name ? `${post.category_name}, ` : ""}
                {formatDate(post.published_at)}
              </p>
              <h3 className="mt-2 text-xl leading-snug">
                <Link
                  href={`/blog/${post.slug}`}
                  className="after:absolute after:inset-0 group-hover:text-accent"
                >
                  {post.title}
                </Link>
              </h3>
              {post.excerpt ? (
                <p className="mt-2 line-clamp-2 text-[0.95rem] leading-relaxed text-slate">
                  {post.excerpt}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */
/* FAQ with image                                                           */
/* ------------------------------------------------------------------------ */

export function FaqWithImage({
  children,
  phone,
  email,
}: {
  children: React.ReactNode;
  phone?: string;
  email?: string;
}) {
  return (
    <section className="bg-paper">
      <div className="container-site grid gap-12 py-20 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div className="relative overflow-hidden rounded-[var(--radius-frame)] lg:sticky lg:top-28">
          <div className="relative aspect-[4/5] max-h-[560px] w-full">
            <Img
              src="/home/faq.png"
              alt="Developer at work on a website"
              sizes="(max-width: 1024px) 100vw, 480px"
            />
          </div>
          <div
            className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 bottom-0 p-7 text-white">
            <h3 className="text-2xl text-white">Still have a question?</h3>
            <p className="mt-2 text-white/70">
              Talk to the people who will build your project.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {phone ? (
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-ink"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {phone}
                </a>
              ) : null}
              {email ? (
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm text-white"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Email us
                </a>
              ) : null}
            </div>
          </div>
        </div>
        <div>
          <Heading kicker="FAQ" title="Questions, answered" />
          <div className="mt-8">{children}</div>
          <Link href="/faq" className="link mt-6 inline-block text-sm">
            See all questions
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */
/* Closing CTA with a project collage                                       */
/* ------------------------------------------------------------------------ */

export function ImageCta({
  title,
  body,
  label,
  href,
  projects,
}: {
  title: string;
  body?: string;
  label: string;
  href: string;
  projects: PortfolioProject[];
}) {
  const pics = [0, 1, 2].map((i) =>
    projects[i] ? projectImage(projects[i], i) : PROJECT_FALLBACKS[i],
  );
  return (
    <section className="bg-white">
      <div className="container-site py-16 sm:py-20">
        <div className="relative grid items-center gap-10 overflow-hidden rounded-[28px] bg-ink px-7 py-12 text-white sm:px-12 lg:grid-cols-[1.1fr_1fr] lg:py-16">
          <div
            className="absolute inset-0 bg-[radial-gradient(50%_80%_at_85%_50%,rgb(154_91_40/0.45),transparent_70%)]"
            aria-hidden="true"
          />
          <div className="relative">
            <h2 className="display-md max-w-xl text-white">{title}</h2>
            {body ? (
              <p className="mt-4 max-w-lg text-white/70">{body}</p>
            ) : null}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={href} className="btn btn-primary">
                {label}
              </Link>
              <Link href="/pricing" className="btn btn-ghost-light">
                See pricing
              </Link>
            </div>
          </div>
          <div
            className="relative hidden h-[300px] sm:block"
            aria-hidden="true"
          >
            <div className="absolute right-0 top-0 aspect-[16/10] w-[70%] rotate-3 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/15">
              <Img src={'home/cta-1.png'} alt="" sizes="360px" className="object-top" />
            </div>
            <div className="absolute bottom-0 left-[6%] aspect-[16/10] w-[58%] -rotate-3 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/15">
              <Img src={'home/cta-2.png'} alt="" sizes="300px" className="object-top" />
            </div>
            <div className="absolute bottom-[18%] right-[8%] aspect-[16/10] w-[40%] overflow-hidden rounded-xl shadow-2xl ring-4 ring-ink">
              <Img src={'home/cta-3.png'} alt="" sizes="220px" className="object-top" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------ */
/* Compact image cards linking to services                                  */
/* ------------------------------------------------------------------------ */

export function ServiceTiles({
  services,
  title = "Explore other services",
}: {
  services: Service[];
  title?: string;
}) {
  if (!services.length) return null;
  return (
    <section className="bg-paper">
      <div className="container-site py-16 sm:py-20">
        <h2 className="display-md">{title}</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <Link
              key={s.id}
              href={`/services/${s.slug}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-frame)] bg-ink"
            >
              <Img
                src={serviceImage(s, i)}
                alt=""
                sizes="(max-width: 640px) 100vw, 300px"
                className="opacity-90 transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                <h3 className="text-xl text-white">{s.title}</h3>
                <ArrowUpRight
                  className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
