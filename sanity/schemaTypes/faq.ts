import { defineField, defineType } from "sanity";

export const FAQ_TOPIC_OPTIONS = [
  "Parking",
  "Hours",
  "Accessibility",
  "Events",
  "Transport",
  "Services",
  "Other",
] as const;

export const FAQ_STATUS_OPTIONS = ["Draft", "Published", "Archived"] as const;

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    defineField({
      name: "question",
      title: "Question",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "answer",
      title: "Answer",
      type: "array",
      of: [{ type: "block" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "topicCategory",
      title: "Topic Category",
      type: "string",
      options: { list: [...FAQ_TOPIC_OPTIONS] },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "mall",
      title: "Mall",
      type: "reference",
      to: [{ type: "mall" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: [...FAQ_STATUS_OPTIONS] },
      initialValue: "Draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "question", subtitle: "topicCategory" },
  },
});
