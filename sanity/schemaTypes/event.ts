import { defineField, defineType } from "sanity";

export const EVENT_STATUS_OPTIONS = ["Draft", "Published", "Archived"] as const;

export const event = defineType({
  name: "event",
  title: "Event",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name" },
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
      name: "startDatetime",
      title: "Start Date/Time",
      type: "datetime",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "endDatetime",
      title: "End Date/Time",
      type: "datetime",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "array",
      of: [{ type: "block" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "registrationEnabled",
      title: "Registration Enabled",
      type: "boolean",
      description: "Controls whether the 'Registration opens soon' section shows.",
      initialValue: false,
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: [...EVENT_STATUS_OPTIONS] },
      initialValue: "Draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "status" },
  },
});
