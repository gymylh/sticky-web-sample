import Link from "next/link";

export const SUGGESTION_CHIPS = [
  "What time do the malls open?",
  "Where can I park at Glorietta?",
  "What events are happening this weekend?",
];

export type SuggestionChipsProps = {
  variant?: "light" | "dark";
};

export function SuggestionChips({ variant = "light" }: SuggestionChipsProps) {
  const chipClassName =
    variant === "dark"
      ? "rounded-full border border-white/40 px-3 py-1 text-sm"
      : "rounded-full border border-slate-300 px-3 py-1 text-sm text-slate-700";

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {SUGGESTION_CHIPS.map((chip) => (
        <Link key={chip} href={`/search?q=${encodeURIComponent(chip)}`} className={chipClassName}>
          {chip}
        </Link>
      ))}
    </div>
  );
}
