import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  fields: [
    defineField({
      name: "orgName",
      title: "Organization Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "logoText",
      title: "Logo Text",
      type: "string",
      description:
        "Text rendered as the logo in the header until a real logo asset is added.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "navLinks",
      title: "Navigation Links",
      type: "array",
      of: [
        defineField({
          name: "navLink",
          title: "Nav Link",
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "href",
              title: "Href",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "href" },
          },
        }),
      ],
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: "socialLinks",
      title: "Social Links",
      type: "array",
      of: [{ type: "url" }],
      description: "Used for the Organization JSON-LD sameAs field.",
    }),
  ],
  preview: {
    select: { title: "orgName" },
  },
});
