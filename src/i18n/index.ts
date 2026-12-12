import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import hi from "./locales/hi.json";
import mr from "./locales/mr.json";
import { DEFAULT_LANGUAGE, detectLanguage, LANGUAGE_STORAGE_KEY, LANGUAGES, PREFERRED_LANGUAGE_KEY } from "./languages";

function savedLanguage(): string | null {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch {
    return null;
  }
}

const initial = detectLanguage(savedLanguage(), typeof navigator === "undefined" ? [] : navigator.languages);

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    mr: { translation: mr },
  },
  lng: initial,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: LANGUAGES.map((l) => l.code),
  interpolation: { escapeValue: false }, // React already escapes
  returnNull: false,
  load: "languageOnly",
});

function applyLanguage(lng: string) {
  document.documentElement.lang = lng;
}

applyLanguage(i18n.language);
i18n.on("languageChanged", (lng) => {
  applyLanguage(lng);
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
    if (lng !== DEFAULT_LANGUAGE) localStorage.setItem(PREFERRED_LANGUAGE_KEY, lng);
  } catch {
    // ignore
  }
});

export default i18n;
export { LANGUAGES, type LanguageCode } from "./languages";
