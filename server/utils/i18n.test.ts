import i18n from "i18next";
import pl_PL from "../../shared/i18n/locales/pl_PL/translation.json";
import { initI18n } from "./i18n";

describe("initI18n", () => {
  beforeAll(async () => {
    await initI18n();
  });

  it("should use the plural translation in a language with many plural forms", () => {
    const key = "{{ count }} document pinned";
    const translate = (count: number) => i18n.t(key, { count, lng: "pl-PL" });

    expect(translate(1)).toBe(pl_PL[key].replace("{{ count }}", "1"));
    expect(translate(5)).toBe(
      pl_PL[`${key}_plural`].replace("{{ count }}", "5")
    );
  });
});
