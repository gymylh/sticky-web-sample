import { defineField, defineType } from "sanity";

export const STORE_CATEGORY_OPTIONS = [
  "Dining",
  "Retail",
  "Services",
  "Entertainment",
] as const;

export const STORE_STATUS_OPTIONS = ["Draft", "Published", "Archived"] as const;

export const store = defineType({
  name: "store",
  title: "Store",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: { list: [...STORE_CATEGORY_OPTIONS] },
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
      name: "floorLocation",
      title: "Floor / Location",
      type: "string",
    }),
    defineField({
      name: "mappedinId",
      title: "MappedIn Store ID",
      type: "string",
      description: "MappedIn store identifier for indoor navigation context.",
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: [...STORE_STATUS_OPTIONS] },
      initialValue: "Draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "category" },
  },
});
