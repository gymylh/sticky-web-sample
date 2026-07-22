import type { PortableTextBlock } from "@/sanity/lib/queries";

export type ArticleBodyProps = {
  blocks: PortableTextBlock[];
};

export function ArticleBody({ blocks }: ArticleBodyProps) {
  return (
    <div className="mt-6 max-w-none space-y-4">
      {blocks.map((block, index) => (
        <p key={block._key ?? index}>
          {(block.children ?? []).map((child) => child.text).join("")}
        </p>
      ))}
    </div>
  );
}
