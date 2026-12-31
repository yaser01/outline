import i18n from "i18next";
import de_DE from "../../shared/i18n/locales/de_DE/translation.json";
import en_GB from "../../shared/i18n/locales/en_GB/translation.json";
import en_US from "../../shared/i18n/locales/en_US/translation.json";
import fa_IR from "../../shared/i18n/locales/fa_IR/translation.json";
import fr_FR from "../../shared/i18n/locales/fr_FR/translation.json";
import he_IL from "../../shared/i18n/locales/he_IL/translation.json";
import pl_PL from "../../shared/i18n/locales/pl_PL/translation.json";
import pt_PT from "../../shared/i18n/locales/pt_PT/translation.json";
import uk_UA from "../../shared/i18n/locales/uk_UA/translation.json";

// i18n is already initialized globally via app/test/setup.ts — only add
// test resources here, without re-initializing the singleton.
beforeAll(() => {
  i18n
    .addResources("en-US", "translation", en_US)
    .addResources("de-DE", "translation", de_DE)
    .addResources("pt-PT", "translation", pt_PT);
});

describe("i18n env is unset", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en-US");
  });

  it("translation of key should match", () =>
    expect(i18n.t("Saving")).toBe("Saving"));

  it("translation if changed to de-DE", async () => {
    await i18n.changeLanguage("de-DE");
    expect(i18n.t("Saving")).toBe("Speichert");
  });

  it("translation if changed to pt-PT", async () => {
    await i18n.changeLanguage("pt-PT");
    expect(i18n.t("Saving")).toBe("A guardar");
  });
});

describe("i18n env is en-US", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en-US");
  });

  it("translation of key should match", () =>
    expect(i18n.t("Saving")).toBe("Saving"));

  it("translation if changed to de-DE", async () => {
    await i18n.changeLanguage("de-DE");
    expect(i18n.t("Saving")).toBe("Speichert");
  });

  it("translation if changed to pt-PT", async () => {
    await i18n.changeLanguage("pt-PT");
    expect(i18n.t("Saving")).toBe("A guardar");
  });
});

describe("i18n env is de-DE", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("de-DE");
  });

  it("translation of key should match", () =>
    expect(i18n.t("Saving")).toBe("Speichert"));

  it("translation if changed to en-US", async () => {
    await i18n.changeLanguage("en-US");
    expect(i18n.t("Saving")).toBe("Saving");
  });

  it("translation if changed to pt-PT", async () => {
    await i18n.changeLanguage("pt-PT");
    expect(i18n.t("Saving")).toBe("A guardar");
  });
});

describe("i18n env is pt-PT", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("pt-PT");
  });

  it("translation of key should match", () =>
    expect(i18n.t("Saving")).toBe("A guardar"));

  it("translation if changed to en-US", async () => {
    await i18n.changeLanguage("en-US");
    expect(i18n.t("Saving")).toBe("Saving");
  });

  it("translation if changed to de-DE", async () => {
    await i18n.changeLanguage("de-DE");
    expect(i18n.t("Saving")).toBe("Speichert");
  });
});

describe("translations without entries that match their key", () => {
  beforeAll(async () => {
    i18n.addResources(
      "en-GB",
      "translation",
      Object.fromEntries(
        Object.entries(en_GB).filter(([key, value]) => key !== value)
      )
    );
    await i18n.changeLanguage("en-GB");
  });

  it("should show the key", () => expect(i18n.t("Saving")).toBe("Saving"));

  it("should keep plurals", () => {
    expect(i18n.t("{{ count }} document starred", { count: 1 })).toBe(
      "1 document marked with a star"
    );
    expect(i18n.t("{{ count }} document starred", { count: 2 })).toBe(
      "2 documents marked with a star"
    );
  });
});

describe("plurals", () => {
  const key = "{{ count }} document pinned";
  const pluralKey = "{{ count }} document pinned_plural";
  const format = (text: string, count: number) =>
    text.replace("{{ count }}", String(count));

  it.each([
    { language: "de-DE", catalog: de_DE, singular: [1], plural: [0, 2, 21] },
    { language: "fr-FR", catalog: fr_FR, singular: [0, 1], plural: [2, 21] },
    { language: "he-IL", catalog: he_IL, singular: [1], plural: [0, 2, 20] },
    { language: "pl-PL", catalog: pl_PL, singular: [1], plural: [0, 2, 5, 21] },

    // Ukrainian uses the singular for numbers that end in 1, except 11.
    {
      language: "uk-UA",
      catalog: uk_UA,
      singular: [1, 21, 101],
      plural: [0, 2, 5, 11],
    },
  ])(
    "should use the plural translation in $language",
    async ({ language, catalog, singular, plural }) => {
      i18n.addResources(language, "translation", catalog);
      await i18n.changeLanguage(language);

      expect(singular.map((count) => i18n.t(key, { count }))).toEqual(
        singular.map((count) => format(catalog[key], count))
      );
      expect(plural.map((count) => i18n.t(key, { count }))).toEqual(
        plural.map((count) => format(catalog[pluralKey], count))
      );
    }
  );

  // A Persian noun stays singular after a number.
  it("should use the singular translation in a language with one plural form", async () => {
    i18n.addResources("fa-IR", "translation", fa_IR);
    await i18n.changeLanguage("fa-IR");

    const groupKey = "Delete {{ count }} group";
    expect(i18n.t(groupKey, { count: 5 })).toBe(format(fa_IR[groupKey], 5));
  });

  it("should use the singular translation when there is no plural", async () => {
    const testKey = "{{ count }} test";
    i18n.addResources("pl-PL", "translation", {
      [testKey]: "{{ count }} próba",
    });
    await i18n.changeLanguage("pl-PL");

    expect(i18n.t(testKey, { count: 5 })).toBe("5 próba");
  });
});
