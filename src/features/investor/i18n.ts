import i18n from "i18next";
import en from "./locales/en.json";

/**
 * Registers the investor-area copy (login, KYC, funds, invest, portfolio, Sakhi...) on the `en`
 * bundle. Hindi and Marathi fall back to English until translated. Imported for its side effect by
 * every investor page via `./components/hooks`.
 */
if (!i18n.hasResourceBundle("en", "translation") || !i18n.exists("login.title", { lng: "en" })) {
  i18n.addResourceBundle("en", "translation", en, true, false);
}
