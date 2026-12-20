import i18n from "i18next";
import HttpBackend, { type HttpBackendOptions } from "i18next-http-backend";
import { initReactI18next } from "react-i18next";

i18n
  .use(HttpBackend)
  .use(initReactI18next)
  .init<HttpBackendOptions>({
    fallbackLng: "nl",
    interpolation: {
      escapeValue: false,
    },
    react: {
      // Edit mode replaces whole bundles; re-render when it does.
      bindI18nStore: "added",
    },
    backend: {
      loadPath: "/locales/{{lng}}/{{ns}}.json",
    },
  });

export default i18n;
