import { type SchemaTypeDefinition } from "sanity";
import { siteSettings } from "./siteSettings";
import { mall } from "./mall";
import { store } from "./store";
import { article } from "./article";
import { event } from "./event";
import { faq } from "./faq";
import { formRouting } from "./formRouting";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [siteSettings, mall, store, article, event, faq, formRouting],
};
