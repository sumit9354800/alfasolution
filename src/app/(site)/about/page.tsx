import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { canOptimizeImage } from "@/lib/format";
import { getSetting } from "@/server/settings";
import { buildMetadata } from "@/server/seo";
import { env } from "@/server/env";
import { listServices, listTeam } from "@/server/repos/content";
import { CtaBand, PageIntro } from "@/components/site/blocks";
import { JsonLd } from "@/components/site/JsonLd";
import { PHOTOS } from "@/components/site/images";
import { ServiceTiles } from "@/components/site/home/HomeSections";

const FALLBACK_DESCRIPTION =
  "Alfa Solution is a web design and development agency building fast websites, web apps and mobile apps for businesses across India.";

// Descriptive alt text for the about photos (in the order set in Admin → About us).
const IMAGE_ALTS = [
  "The Alfa Solution team at work",
  "Our web development workspace",
  "UI design work in progress",
];

export async function generateMetadata(): Promise<Metadata> {
  const about = await getSetting("site.about");
  // An entry for /about in Admin → SEO → Page titles & descriptions takes priority over these.
  return buildMetadata({
    path: "/about",
    title: "About Our Web Development Agency in India",
    description: about.intro || FALLBACK_DESCRIPTION,
  });
}

export default async function AboutPage() {
  const [about, home, general, team, services] = await Promise.all([
    getSetting("site.about"),
    getSetting("site.home"),
    getSetting("site.general"),
    listTeam(),
    listServices(),
  ]);
  const paragraphs = about.story.split(/\n\s*\n/).filter(Boolean);
  const own = about.images.filter(Boolean);
  // Admin photos first, studio photos to fill the mosaic.
  const images = [
    ...own,
    ...[PHOTOS.team, PHOTOS.workspace, PHOTOS.design].filter(
      (src) => !own.includes(src),
    ),
  ].slice(0, 3);

  return (
    <>
      <PageIntro
        crumbs={[{ label: "About" }]}
        title={about.headline}
        lede={about.intro}
        image="/about/about-hero.png"
        media="/about/hero-card.png"
        mediaAlt="A miniature model of our design and development studio"
      >
        <div className="flex flex-wrap gap-3">
          <Link href="/work" className="btn btn-dark">
            See our work
          </Link>
          <Link href="/team" className="btn btn-outline">
            Meet the team
          </Link>
        </div>
      </PageIntro>

      {images.length ? (
        <section className="bg-white">
          <div className="container-site grid gap-4 pb-4 pt-12 sm:grid-cols-[1.4fr_1fr]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-frame)] sm:row-span-2 sm:aspect-auto">
              <Image
                src={images[0]}
                alt={IMAGE_ALTS[0]}
                fill
                priority
                sizes="(max-width: 640px) 100vw, 58vw"
                className="object-cover"
                unoptimized={!canOptimizeImage(images[0])}
              />
            </div>
            {images.slice(1, 3).map((src, i) => (
              <div
                key={src}
                className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-frame)]"
              >
                <Image
                  src={src}
                  alt={IMAGE_ALTS[i + 1]}
                  fill
                  sizes="(max-width: 640px) 100vw, 40vw"
                  className="object-cover"
                  unoptimized={!canOptimizeImage(src)}
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="bg-white">
        <div className="container-site grid gap-10 py-20 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <h2 className="display-md max-w-md">{about.storyTitle}</h2>
            <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[var(--radius-frame)] lg:block">
              <Image
                src={'/about/values.png'}
                alt="Brand and interface design in progress"
                fill
                sizes="480px"
                className="object-cover"
              />
            </div>
          </div>
          <div className="space-y-5 text-[1.1rem] leading-relaxed text-slate">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {home.stats.length ? (
        <section className="relative overflow-hidden bg-ink text-white">
          <Image
            src={PHOTOS.hero}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-30"
          />
          <div
            className="absolute inset-0 bg-[radial-gradient(50%_90%_at_50%_50%,rgb(154_91_40/0.35),transparent_70%)]"
            aria-hidden="true"
          />
          <dl className="container-site relative grid grid-cols-2 gap-8 py-16 md:grid-cols-4">
            {home.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <dt className="text-sm text-white/60">{stat.label}</dt>
                <dd className="order-first font-display text-5xl font-semibold tracking-tight text-accent-light">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {about.values.length ? (
        <section className="bg-white">
          <div className="container-site grid gap-12 py-20 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-frame)] lg:sticky lg:top-28">
              <Image
                src={PHOTOS.team}
                alt="Our team reviewing designs together"
                fill
                sizes="(max-width: 1024px) 100vw, 460px"
                className="object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent"
                aria-hidden="true"
              />
              <h2 className="display-md absolute inset-x-0 bottom-0 p-7 text-white">
                What guides our work
              </h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {about.values.map((value) => (
                <div
                  key={value.title}
                  className="rounded-[var(--radius-card)] border border-line bg-paper p-6"
                >
                  <span
                    className="block h-1 w-10 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  <h3 className="mt-5 text-xl">{value.title}</h3>
                  <p className="mt-2.5 leading-relaxed text-slate">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Internal links to every service page — helps those pages rank */}
      <ServiceTiles
        services={services}
        title="What we do for businesses across India"
      />

      {team.length ? (
        <section className="bg-white">
          <div className="container-site py-16 sm:py-20">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <h2 className="display-md">The people behind the work</h2>
                <p className="mt-3 text-slate">
                  {team.length} designers, engineers and strategists.
                </p>
              </div>
              <Link href="/team" className="btn btn-outline">
                Meet the team
              </Link>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {team.slice(0, 4).map((member) => (
                <li
                  key={member.id}
                  className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-paper"
                >
                  {member.photo ? (
                    <Image
                      src={member.photo}
                      alt={`${member.name}, ${member.role}`}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover"
                      unoptimized={!canOptimizeImage(member.photo)}
                    />
                  ) : null}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <p className="font-display font-semibold">{member.name}</p>
                    <p className="text-sm text-white/70">{member.role}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand
        title={home.ctaTitle}
        body={home.ctaBody}
        label={home.ctaLabel || "Start a project"}
        href={home.ctaHref || "/contact"}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: `About ${general.companyName}`,
          url: `${env.siteUrl}/about`,
          description: about.intro || FALLBACK_DESCRIPTION,
          inLanguage: "en-IN",
          mainEntity: {
            "@type": "Organization",
            name: general.companyName,
            url: env.siteUrl,
            logo: `${env.siteUrl}/images/logo-black.png`,
            email: general.email || undefined,
            telephone: general.phone || undefined,
            areaServed: { "@type": "Country", name: "India" },
            knowsAbout: services.map((service) => service.title),
            ...(team.length
              ? {
                  employee: team.map((member) => ({
                    "@type": "Person",
                    name: member.name,
                    jobTitle: member.role,
                    ...(member.linkedin_url
                      ? { sameAs: member.linkedin_url }
                      : {}),
                  })),
                }
              : {}),
          },
        }}
      />
    </>
  );
}
