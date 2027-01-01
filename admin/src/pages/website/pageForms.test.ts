import { describe, expect, it } from "vitest";
import { aboutContent } from "../../../../backend/src/modules/site-page/content/about-content";
import { homeContent } from "../../../../backend/src/modules/site-page/content/home-content";
import { managingDirectorContent } from "../../../../backend/src/modules/site-page/content/managing-director-content";
import { permitsContent } from "../../../../backend/src/modules/site-page/content/permits-content";
import { vehiclesContent } from "../../../../backend/src/modules/site-page/content/vehicles-content";
import { pageForms } from "./pageForms";

const pages = { home: homeContent, about: aboutContent, "managing-director": managingDirectorContent, "permits-and-costs": permitsContent, "exclusive-vehicles": vehiclesContent };

describe("page forms", () => {
  it("cover every page", () => {
    expect(Object.keys(pageForms)).toEqual(Object.keys(pages));
  });

  it.each(Object.entries(pages))("have exactly the sections and fields of the page: %s", (key, { sections }) => {
    const form = pageForms[key]!;
    expect(Object.keys(form.sections)).toEqual(sections.map(({ type }) => type));
    for (const { type, data } of sections) {
      const fields = form.sections[type]!.fields;
      expect(fields.map(({ name }) => name).sort(), type).toEqual(Object.keys(data).sort());
      for (const field of fields) {
        const value = data[field.name]!;
        expect(Array.isArray(value), `${type}.${field.name}`).toBe(field.kind === "items");
        const [first] = Array.isArray(value) ? value : [];
        if (field.kind === "items" && first) expect(field.fields.map(({ name }) => name).sort(), type).toEqual(Object.keys(first).sort());
      }
    }
  });
});
