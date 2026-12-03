import type { Metadata } from "next";
import { getSetting } from "@/server/settings";
import { buildMetadata } from "@/server/seo";
import { listFaqs, listPortfolio, listServices, listTestimonials } from "@/server/repos/content";
import { listLatestPosts } from "@/server/repos/blog";
import { Testimonials } from "@/components/site/Testimonials";
import { FaqList } from "@/components/site/blocks";
import { IntroGate } from "@/components/site/home/IntroGate";
import {
  FaqWithImage,
  HomeHero,
  ImageCta,
  InsightsGrid,
  ProcessBand,
  ProjectStrip,
  ServicesShowcase,
  WhyUs,
  WorkBento,
} from "@/components/site/home/HomeSections";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ path: "/" });
}

export default async function HomePage() {
  const [home, general, services, projects, testimonials, posts, faqs] = await Promise.all([
    getSetting("site.home"),
    getSetting("site.general"),
    listServices(),
    listPortfolio(),
    listTestimonials(),
    listLatestPosts(3),
    listFaqs(),
  ]);
  const featured = projects.filter((p) => p.is_featured);
  const showcase = featured.length >= 3 ? featured : projects;

  return (
    <>
      <IntroGate />

      <HomeHero
        headline={home.heroHeadline}
        subheadline={home.heroSubheadline}
        primary={{ label: home.heroPrimaryLabel || "Start a project", href: home.heroPrimaryHref || "/contact" }}
        secondary={{ label: home.heroSecondaryLabel || "See our work", href: home.heroSecondaryHref || "/work" }}
        stats={home.stats}
        liveCount={projects.filter((p) => p.live_url).length}
      />

      <ProjectStrip projects={projects} />

      <ServicesShowcase services={services} />

      <WhyUs title={home.introTitle} body={home.introBody} highlight={home.stats[1] ?? home.stats[0]} />

      <WorkBento projects={showcase} />

      <ProcessBand steps={home.process} />

      {/* Testimonials — only real, published reviews */}
      <Testimonials items={testimonials} />

      <InsightsGrid posts={posts} />

      {faqs.length ? (
        <FaqWithImage phone={general.phone} email={general.email}>
          <FaqList items={faqs.slice(0, 6)} />
        </FaqWithImage>
      ) : null}

      <ImageCta
        title={home.ctaTitle}
        body={home.ctaBody}
        label={home.ctaLabel || "Start a project"}
        href={home.ctaHref || "/contact"}
        projects={showcase}
      />
    </>
  );
}
