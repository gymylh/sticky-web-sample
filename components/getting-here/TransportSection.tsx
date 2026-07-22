import type { PortableTextBlock } from "@/sanity/lib/queries";
import { renderPlainText } from "@/components/shared/PortableText";

export type TransportSectionProps = {
  title: string;
  blocks: PortableTextBlock[] | null;
};

export function TransportSection({ title, blocks }: TransportSectionProps) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="mt-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-slate-600">{renderPlainText(blocks)}</p>
    </div>
  );
}
