import { type SchemaTypeDefinition } from "sanity";
import { siteSettings } from "./siteSettings";
import { mall } from "./mall";
import { store } from "./store";
import { article } from "./article";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [siteSettings, mall, store, article],
};
