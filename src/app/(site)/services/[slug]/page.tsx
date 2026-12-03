import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { buildMetadata } from "@/server/seo";
import { getServiceBySlug, listPortfolio, listServices } from "@/server/repos/content";
import { env } from "@/server/env";
import { PageIntro } from "@/components/site/blocks";
import { PHOTOS, serviceImage } from "@/components/site/images";
import { ProcessBand, ServiceTiles } from "@/components/site/home/HomeSections";
import { JsonLd } from "@/components/site/JsonLd";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ContactForm } from "@/components/site/ContactForm";
import { formatMoney } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service not found" };
  return buildMetadata({
    path: `/services/${service.slug}`,
    title: service.seo_title || service.title,
    description: service.seo_description || service.short_description,
    image: service.image,
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const [projects, services] = await Promise.all([listPortfolio(), listServices()]);
  const related = projects.filter((project) => project.service_ids.includes(service.id)).slice(0, 2);
  const others = services.filter((item) => item.id !== service.id).slice(0, 4);

  return (
    <>
      <PageIntro
        crumbs={[{ label: "Services", href: "/services" }, { label: service.title }]}
        title={service.title}
        lede={service.short_description}
        image={serviceImage(service)}
        media={serviceImage(service)}
        mediaAlt={service.title}
      >
        <div className="flex flex-wrap items-center gap-3">
          <a href="#enquire" className="btn btn-primary">
            Discuss your project
          </a>
          <Link href="/pricing" className="btn btn-outline">
            See packages
          </Link>
          {service.starting_price ? <span className="text-sm text-slate">Projects from {formatMoney(service.starting_price)}</span> : null}
        </div>
      </PageIntro>

      <section className="bg-white">
        <div className="container-site grid gap-14 py-16 sm:py-20 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            {service.description ? <div className="prose-alfa" dangerouslySetInnerHTML={{ __html: service.description }} /> : null}
            {service.features.length ? (
              <div className="mt-12">
                <h2 className="text-2xl">What’s included</h2>
                <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex gap-3 border-b border-line pb-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          <aside className="space-y-8">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)]">
              <Image src={PHOTOS.team} alt="Our team planning a project" fill sizes="(max-width: 1024px) 100vw, 35vw" className="object-cover" />
            </div>
            {service.deliverables.length ? (
              <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
                <h2 className="text-lg">You receive</h2>
                <ul className="mt-4 space-y-2.5 text-[0.95rem] text-slate">
                  {service.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {service.technologies.length ? (
              <div>
                <h2 className="text-lg">Typical stack</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {service.technologies.map((tech) => (
                    <li key={tech} className="chip">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      <ProcessBand steps={service.process_steps} kicker="Our process" title="How we deliver it" lede={`Every ${service.title.toLowerCase()} project follows the same clear steps.`} />

      {related.length ? (
        <section className="bg-paper">
          <div className="container-site py-16 sm:py-20">
            <h2 className="display-md">{service.title} we’ve shipped</h2>
            <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2">
              {related.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ServiceTiles services={others} />

      <section id="enquire" className="scroll-mt-24 bg-white">
        <div className="container-site grid gap-12 py-16 sm:py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <div className="relative mb-8 aspect-[16/10] overflow-hidden rounded-[var(--radius-frame)]">
              <Image src={PHOTOS.workspace} alt="Developer working on a client website" fill sizes="(max-width: 1024px) 100vw, 420px" className="object-cover" />
            </div>
            <h2 className="display-md">Tell us about your project</h2>
            <p className="mt-4 text-slate">We reply within one working day with questions, a rough estimate and next steps.</p>
          </div>
          <ContactForm services={services.map((s) => s.title)} defaultService={service.title} source={`service:${service.slug}`} />
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.title,
          description: service.short_description,
          provider: { "@type": "Organization", name: "Alfa Solution", url: env.siteUrl },
          areaServed: "IN",
          url: `${env.siteUrl}/services/${service.slug}`,
          ...(service.starting_price ? { offers: { "@type": "Offer", priceCurrency: "INR", price: service.starting_price } } : {}),
        }}
      />
    </>
  );
}
