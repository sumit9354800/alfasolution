import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { projectImage } from "@/components/site/images";
import { buildMetadata } from "@/server/seo";
import { env } from "@/server/env";
import { canEmbed, getProjectBySlug, listPortfolio, listServices } from "@/server/repos/content";
import { Breadcrumbs, CtaBand } from "@/components/site/blocks";
import { JsonLd } from "@/components/site/JsonLd";
import { LiveBrowser } from "@/components/site/LiveBrowser";
import { hostOf, canOptimizeImage } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return buildMetadata({
    path: `/work/${project.slug}`,
    title: project.seo_title || `${project.title} — case study`,
    description: project.seo_description || project.summary,
    image: project.cover_image,
  });
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const [all, services] = await Promise.all([listPortfolio(), listServices()]);
  const projectServices = project.service_ids
    .map((id) => services.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const heroImage = projectImage(project, 0);
  const position = all.findIndex((p) => p.id === project.id);
  const next = all.length > 1 ? all[(position + 1) % all.length] : null;

  const facts: [string, React.ReactNode][] = [
    ["Client", project.client_name || (project.project_type === "independent" ? "Studio project" : "Confidential")],
    ["Year", project.year ?? "—"],
    ["Our role", project.role ?? "—"],
    [
      projectServices.length > 1 ? "Services" : "Service",
      projectServices.length
        ? projectServices.map((s, i) => (
            <span key={s.id}>
              {i > 0 ? ", " : null}
              <Link href={`/services/${s.slug}`} className="link">{s.title}</Link>
            </span>
          ))
        : project.category,
    ],
  ];

  const story: [string, string | null][] = [
    ["The challenge", project.challenge],
    ["What we built", project.solution],
    ["The outcome", project.results],
  ];

  return (
    <>
      <section className="page-hero relative overflow-hidden bg-ink text-white">
        <Image src={heroImage} alt="" fill priority sizes="100vw" className="object-cover object-top opacity-25 blur-[2px]" unoptimized={!canOptimizeImage(heroImage)} />
        <div className="absolute inset-0 bg-[radial-gradient(50%_80%_at_85%_30%,rgb(154_91_40/0.4),transparent_70%),linear-gradient(90deg,var(--color-ink)_30%,rgb(25_29_39/0.75))]" aria-hidden="true" />
        <div className="container-site relative pb-14 pt-10 sm:pt-14">
          <Breadcrumbs items={[{ label: "Work", href: "/work" }, { label: project.title }]} dark />
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <div>
              <p className="text-accent-light">{project.category}</p>
              <h1 className="display-lg mt-2 text-white">{project.title}</h1>
              <p className="lede mt-5 !text-white/70">{project.summary}</p>
            </div>
            {project.live_url ? (
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn btn-dark">
                  Visit {hostOf(project.live_url)} <ExternalLink size={15} aria-hidden="true" />
                </a>
                <Link href={`/work/${project.slug}/preview`} className="btn btn-outline">
                  Full-screen preview
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="container-site py-10 sm:py-14">
          {project.live_url ? (
            <LiveBrowser
              sites={[{ slug: project.slug, title: project.title, url: project.live_url, cover: project.cover_image, embeddable: canEmbed(project) }]}
              height={680}
            />
          ) : project.cover_image ? (
            <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-frame)] border border-line">
              <Image src={project.cover_image} alt={`${project.title} screenshot`} fill priority sizes="(max-width: 1280px) 100vw, 1200px" className="object-cover object-top" unoptimized={!canOptimizeImage(project.cover_image)} />
            </div>
          ) : null}
        </div>
      </section>

      <section className="bg-white">
        <div className="container-site grid gap-14 py-16 sm:py-20 lg:grid-cols-[0.55fr_1.45fr] lg:gap-20">
          <aside>
            <dl className="divide-y divide-line border-y border-line">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-3.5 text-[0.95rem]">
                  <dt className="text-slate">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {project.technologies.length ? (
              <div className="mt-8">
                <h2 className="text-sm font-semibold text-slate">Built with</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <li key={tech} className="chip">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>

          <div className="space-y-14">
            {story
              .filter(([, body]) => body)
              .map(([title, body]) => (
                <div key={title}>
                  <h2 className="display-md">{title}</h2>
                  <p className="mt-5 max-w-[65ch] text-[1.1rem] leading-relaxed text-slate">{body}</p>
                </div>
              ))}
            {project.features.length ? (
              <div>
                <h2 className="display-md">Key features</h2>
                <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <li key={feature} className="flex gap-3 border-b border-line pb-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {next ? (
        <section className="bg-paper">
          <div className="container-site py-14 sm:py-16">
            <Link href={`/work/${next.slug}`} className="group relative block overflow-hidden rounded-[var(--radius-frame)] bg-ink">
              <div className="relative aspect-[16/9] sm:aspect-[21/8]">
                <Image
                  src={projectImage(next, position + 1)}
                  alt=""
                  fill
                  sizes="(max-width: 1280px) 100vw, 1200px"
                  className="object-cover object-top opacity-70 transition-transform duration-700 group-hover:scale-105"
                  unoptimized={!canOptimizeImage(projectImage(next, position + 1))}
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white sm:p-10">
                <div>
                  <p className="text-sm text-white/70">Next project, {next.category}</p>
                  <p className="display-md mt-2 text-white">{next.title}</p>
                </div>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </div>
        </section>
      ) : null}

      <CtaBand title="Want results like this?" body="Tell us about your project and we’ll show you how we’d approach it." label="Start a project" href="/contact" />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.summary,
          url: `${env.siteUrl}/work/${project.slug}`,
          image: project.cover_image ?? undefined,
          creator: { "@type": "Organization", name: "Alfa Solution" },
          dateCreated: project.year ? String(project.year) : undefined,
          keywords: project.technologies.join(", "),
        }}
      />
    </>
  );
}
