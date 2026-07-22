import { defineArrayMember, defineField, defineType } from "sanity";

export const REGION_OPTIONS = [
  "Makati",
  "Quezon City",
  "Diliman",
  "Manila Bay",
] as const;

export const MALL_STATUS_OPTIONS = ["Draft", "Published", "Archived"] as const;

export const mall = defineType({
  name: "mall",
  title: "Mall",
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
      name: "location",
      title: "Location",
      type: "string",
      description: "City / area description.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "region",
      title: "Region",
      type: "string",
      options: { list: [...REGION_OPTIONS] },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "weekdayHours",
      title: "Weekday Hours",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "weekendHours",
      title: "Weekend Hours",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "parkingSummary",
      title: "Parking Summary",
      type: "array",
      of: [{ type: "block" }],
      description: "Short answer block for the Parking page.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "geoCoordinates",
      title: "Geo Coordinates",
      type: "geopoint",
      description: "Required for the map embed on the Getting Here page.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "heroImage",
      title: "Hero Image",
      type: "image",
    }),
    defineField({
      name: "parkingEntrances",
      title: "Parking Entrances",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "parkingEntryPoint",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "direction",
              title: "Direction",
              type: "string",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "parkingExits",
      title: "Parking Exits",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "parkingExitPoint",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "direction",
              title: "Direction",
              type: "string",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "parkingZones",
      title: "Parking Zones",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "parkingZone",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "description",
              title: "Description",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "parkingNotes",
      title: "Parking Good to Know Notes",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: "E.g. peak-hour advisories, PWD/senior/family bays.",
    }),
    defineField({
      name: "byTrain",
      title: "By Train",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "byBus",
      title: "By Bus",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "rideHailing",
      title: "Ride-hailing",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "mainAccessPoints",
      title: "Main Access Points",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: [...MALL_STATUS_OPTIONS] },
      initialValue: "Draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "location" },
  },
});
