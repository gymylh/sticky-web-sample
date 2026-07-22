import Link from "next/link";

export type FooterProps = {
  orgName: string;
};

const FOOTER_LINKS = [
  { label: "Careers", href: "/careers" },
  { label: "Leasing", href: "/leasing" },
  { label: "Space at One Ayala", href: "/space-at-one-ayala" },
];

export function Footer({ orgName }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 px-4 py-8 text-center text-sm text-slate-600">
      <nav aria-label="Corporate" className="mb-4 flex justify-center gap-4">
        {FOOTER_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="hover:underline">
            {link.label}
          </Link>
        ))}
      </nav>
      © {new Date().getFullYear()} {orgName}. All rights reserved.
    </footer>
  );
}
