import type { PortableTextBlock } from "@/sanity/lib/queries";

export function renderPlainText(
  blocks: PortableTextBlock[] | null | undefined
): string {
  if (!blocks || blocks.length === 0) return "";
  return blocks
    .map((block) => (block.children ?? []).map((child) => child.text).join(""))
    .join("\n\n");
}
