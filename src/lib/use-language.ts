"use client";

import { useSyncExternalStore } from "react";
import { translate, type Language } from "./i18n";

function subscribe(callback: () => void) {
  window.addEventListener("lt-preferences", callback);
  return () => window.removeEventListener("lt-preferences", callback);
}

function snapshot(): Language {
  return document.documentElement.lang === "en" ? "en" : "id";
}

function serverSnapshot(): Language {
  return "id";
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return {
    language,
    locale: language === "en" ? "en-US" : "id-ID",
    t: (text: string) => translate(text, language),
  };
}
