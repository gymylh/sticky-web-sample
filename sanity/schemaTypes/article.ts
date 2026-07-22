import { defineArrayMember, defineField, defineType } from "sanity";

export const ARTICLE_CATEGORY_OPTIONS = [
  "Parking & Access",
  "Getting Here",
  "Hours & Visiting",
  "Events & Promos",
  "Shopping & Dining",
  "General Guide",
] as const;

export const ARTICLE_STATUS_OPTIONS = [
  "Draft",
  "Scheduled",
  "Published",
  "Unpublished",
] as const;

export const article = defineType({
  name: "article",
  title: "Article",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "shortAnswer",
      title: "Short Answer",
      type: "array",
      of: [{ type: "block" }],
      description:
        "Displayed as 'The Short Answer' pull-quote — the text AI assistants are most likely to index and cite.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [{ type: "block" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "categoryTags",
      title: "Category Tags",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { list: [...ARTICLE_CATEGORY_OPTIONS] },
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: "relatedMalls",
      title: "Related Malls",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "mall" }] })],
    }),
    defineField({
      name: "publishedAt",
      title: "Published At",
      type: "datetime",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: [...ARTICLE_STATUS_OPTIONS] },
      initialValue: "Draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "status" },
  },
});
