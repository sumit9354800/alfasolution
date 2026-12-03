import type { PortfolioProject, Service } from "@/server/repos/content";

/** Studio photos and project screenshots shipped in /public, used as fallbacks. */
export const PHOTOS = {
  hero: "/hero-bg/home-hero.png",
  web: "/service/web.png",
  app: "/service/app.png",
  design: "/about/about-design.jpeg",
  workspace: "/about/about-workspace.jpeg",
  team: "/about/about-team.jpeg",
};
export const PROJECT_FALLBACKS = ["/project/project-01.avif", "/project/project-02.avif", "/project/project-03.avif", "/project/techcool.avif"];
export const STUDIO_FALLBACKS = [PHOTOS.web, PHOTOS.app, PHOTOS.design, PHOTOS.workspace, PHOTOS.team];

/** A service's own image, or a matching studio photo. */
export function serviceImage(service: Pick<Service, "image" | "slug">, index = 0) {
  if (service.image) return service.image;
  const slug = service.slug;
  if (/app|mobile/.test(slug) && !/web-app/.test(slug)) return PHOTOS.app;
  if (/ui|ux|design/.test(slug)) return PHOTOS.design;
  if (/web-app|application|portal|crm/.test(slug)) return PHOTOS.workspace;
  if (/website|web/.test(slug)) return PHOTOS.web;
  if (/commerce|shop|store/.test(slug)) return PROJECT_FALLBACKS[1];
  if (/seo|marketing|growth/.test(slug)) return PHOTOS.team;
  return STUDIO_FALLBACKS[index % STUDIO_FALLBACKS.length];
}

export const projectImage = (p: Pick<PortfolioProject, "cover_image">, i: number) => p.cover_image || PROJECT_FALLBACKS[i % PROJECT_FALLBACKS.length];
