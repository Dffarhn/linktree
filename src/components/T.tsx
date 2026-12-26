import { toEnglish } from "@/lib/i18n";

export function Bi({ id, en }: { id: string; en: string }) {
  if (id === en) return <>{id}</>;
  return (
    <>
      <span className="lang-id">{id}</span>
      <span className="lang-en">{en}</span>
    </>
  );
}

export function T({ children }: { children: string }) {
  return <Bi id={children} en={toEnglish(children)} />;
}
