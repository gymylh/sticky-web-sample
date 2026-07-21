export type FooterProps = {
  orgName: string;
};

export function Footer({ orgName }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 px-4 py-8 text-center text-sm text-slate-600">
      © {new Date().getFullYear()} {orgName}. All rights reserved.
    </footer>
  );
}
