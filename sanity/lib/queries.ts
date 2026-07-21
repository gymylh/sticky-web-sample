import { safeFetch } from "./fetch";

export type NavLink = {
  label: string;
  href: string;
};

export type SiteSettings = {
  orgName: string;
  logoText: string;
  navLinks: NavLink[];
  socialLinks?: string[];
};

const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  orgName,
  logoText,
  navLinks,
  socialLinks
}`;

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  orgName: "Ayala Malls",
  logoText: "Ayala Malls",
  navLinks: [
    { label: "Malls", href: "/malls" },
    { label: "Stores", href: "/stores" },
    { label: "Events", href: "/events" },
    { label: "Plan Your Visit", href: "/plan-your-visit" },
    { label: "Articles", href: "/articles" },
  ],
};

export async function getSiteSettings(): Promise<SiteSettings> {
  return safeFetch<SiteSettings>(SITE_SETTINGS_QUERY, {}, DEFAULT_SITE_SETTINGS);
}
