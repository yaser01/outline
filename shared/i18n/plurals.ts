import type { i18n } from "i18next";
import { unicodeCLDRtoBCP47 } from "../utils/date";
import { languages } from "./index";

interface PluralRule {
  /** An example number for each plural form of the language. */
  numbers: number[];
  /** Returns the index in `numbers` of the plural form for a count. */
  plurals: (count: number) => number;
}

/**
 * Makes i18next use the `key` and `key_plural` translations in languages with
 * more than two plural forms. The translation files contain only these two, but
 * by default i18next looks for `key_0`, `key_1`, and so on in these languages,
 * and then shows the singular for every count.
 *
 * @param instance The i18n instance to update, after `init` is called.
 */
export function addPluralRules(instance: i18n) {
  const { pluralResolver } = instance.services;

  for (const language of languages.map(unicodeCLDRtoBCP47)) {
    const rule: PluralRule | undefined = pluralResolver.getRule(language);

    if (!rule || rule.numbers.length <= 2) {
      continue;
    }

    // Compare with the form for 1, as some languages also use the singular for
    // other numbers, such as 21 in Ukrainian.
    const twoFormRule: PluralRule = {
      numbers: [1, 2],
      plurals: (count) => (rule.plurals(count) === rule.plurals(1) ? 0 : 1),
    };
    pluralResolver.addRule(language, twoFormRule);
  }
}
