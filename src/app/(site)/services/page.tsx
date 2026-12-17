import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { buildMetadata } from "@/server/seo";
import { env } from "@/server/env";
import { listServices } from "@/server/repos/content";
import { CtaBand, EmptyState, PageIntro } from "@/components/site/blocks";
import { JsonLd } from "@/components/site/JsonLd";
import { PHOTOS, serviceImage } from "@/components/site/images";
import { formatMoney, canOptimizeImage } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  // An entry for /services in Admin → SEO → Page titles & descriptions takes priority over these.
  return buildMetadata({
    path: "/services",
    title: "Web & App Development Services in India",
    description:
      "Website development, ecommerce, web applications, mobile apps, UI/UX design and SEO for businesses across India — planned, built and supported by one team.",
  });
}

const HOW_WE_WORK = [
  ["Anywhere in India", "We work with clients across India over video calls, WhatsApp and shared project boards — no office visits needed."],
  ["Fixed scope and price", "You get a written proposal with deliverables, timeline and cost before any work starts."],
  ["Pay securely online", "Advance and milestone payments by UPI, card or net banking, with a GST invoice for every payment."],
];

export default async function ServicesPage() {
  const services = await listServices();

  return (
    <>
      <PageIntro
        image={PHOTOS.workspace}
        media={PHOTOS.app}
        mediaAlt="Mobile app and dashboard designs"
        crumbs={[{ label: "Services" }]}
        title="Website, app & software development services in India"
        lede="Everything a business needs to run online — designed and built properly. Pick one service or bring us the whole product: every engagement starts with a fixed scope, a clear timeline and one team accountable for the result."
      />
      <section className="bg-white">
        <div className="container-site py-16 sm:py-24">
          {services.length ? (
            <ul className="space-y-16 sm:space-y-24">
              {services.map((service, index) => (
                <li key={service.id} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0">
                  <Link
                    href={`/services/${service.slug}`}
                    className={`group relative block aspect-[16/10] overflow-hidden rounded-[var(--radius-frame)] ${index % 2 ? "lg:order-2" : ""}`}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <Image
                      src={serviceImage(service, index)}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 100vw, 600px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      unoptimized={!canOptimizeImage(serviceImage(service, index))}
                    />
                  </Link>
                  <div>
                    <h2 className="display-md">
                      <Link href={`/services/${service.slug}`} className="hover:text-accent">
                        {service.title}
                      </Link>
                    </h2>
                    {service.starting_price ? <p className="mt-3 text-sm font-semibold text-accent">Projects from {formatMoney(service.starting_price)}</p> : null}
                    <p className="mt-4 text-[1.05rem] leading-relaxed text-slate">{service.short_description}</p>
                    {service.features.length ? (
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {service.features.slice(0, 6).map((feature) => (
                          <li key={feature} className="chip">
                            {feature}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <Link href={`/services/${service.slug}`} className="btn btn-dark mt-8 max-w-full !whitespace-normal text-center">
                      Explore {service.title.toLowerCase()}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Services are being updated" body="Tell us what you need and we'll tell you how we can help." action={<Link href="/contact" className="btn btn-dark">Contact us</Link>} />
          )}
        </div>
      </section>

      <section className="bg-paper">
        <div className="container-site grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-frame)]">
            <Image src={PHOTOS.team} alt="Our team planning a client project" fill sizes="(max-width: 1024px) 100vw, 520px" className="object-cover" />
          </div>
          <div>
            <h2 className="display-md max-w-2xl">Working with clients across India</h2>
            <div className="mt-8 space-y-6">
              {HOW_WE_WORK.map(([title, body]) => (
                <div key={title} className="border-l-2 border-accent pl-5">
                  <h3 className="text-lg">{title}</h3>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-slate">{body}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-slate">
              See <Link href="/pricing" className="link">packages and prices</Link>, or browse <Link href="/work" className="link">projects we’ve delivered</Link>.
            </p>
          </div>
        </div>
      </section>

      <CtaBand title="Not sure which service you need?" body="Describe the problem. We'll recommend the smallest thing that solves it." label="Talk to us" href="/contact" />

      {services.length ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Alfa Solution services",
            itemListElement: services.map((service, index) => ({
              "@type": "ListItem",
              position: index + 1,
              item: {
                "@type": "Service",
                name: service.title,
                description: service.short_description,
                url: `${env.siteUrl}/services/${service.slug}`,
                areaServed: { "@type": "Country", name: "India" },
                provider: { "@type": "Organization", name: "Alfa Solution", url: env.siteUrl },
              },
            })),
          }}
        />
      ) : null}
    </>
  );
}