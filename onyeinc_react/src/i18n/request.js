import { getRequestConfig } from "next-intl/server";
import { getUserLocale } from "../service/locale";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";

const messages = {
  en,
  fr,
};

export default getRequestConfig(async () => {
  const locale = await getUserLocale();

  return {
    locale,
    messages: messages[locale] || messages.en,
  };
});
