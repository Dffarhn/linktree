import { getIconKind, type IconKind } from "@/lib/links";

const icons: Record<IconKind, { background: string; content: React.ReactNode }> = {
  portfolio: {
    background: "var(--coral)",
    content: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="3" />
        <path d="M9 7V5h6v2M3 13h18" />
      </>
    ),
  },
  article: {
    background: "#9db0ff",
    content: <path d="M5 4h10l4 4v12H5zM9 11h6M9 15h6" />,
  },
  instagram: {
    background: "#ffb3d1",
    content: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="5" />
        <circle cx="12" cy="12" r="3.5" />
        <path d="M16.5 7.5h.01" />
      </>
    ),
  },
  github: {
    background: "var(--acid)",
    content: <path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" />,
  },
  linkedin: {
    background: "#9db0ff",
    content: <path d="M6 10v9M6 5.5h.01M11 19v-9M11 13c0-4 7-4 7 0v6" />,
  },
  maps: {
    background: "var(--coral)",
    content: (
      <>
        <path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  },
  tiktok: {
    background: "#ffb3d1",
    content: <path d="M14 3v12.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 3 2.5 5 6 5" />,
  },
  generic: {
    background: "var(--acid)",
    content: (
      <>
        <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
        <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
      </>
    ),
  },
};

export function LinkIcon({ url }: { url: string }) {
  const icon = icons[getIconKind(url)];
  return (
    <span className="ico" style={{ background: icon.background }}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {icon.content}
      </svg>
    </span>
  );
}

export function MapIllustration() {
  return (
    <svg viewBox="0 0 430 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="M-10 88 C90 70 130 110 220 84 S360 30 440 48" fill="none" stroke="#a9d3d8" strokeWidth="16" />
      <path d="M0 34H430M70 0V120M188 0L150 120M300 0V120M0 104L430 78" stroke="#fff" strokeWidth="9" fill="none" />
      <path d="M70 34L172 52L300 34L362 62" stroke="#161713" strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
      <g stroke="#161713" strokeWidth="2">
        <circle cx="70" cy="34" r="11" fill="#3157ff" />
        <circle cx="300" cy="34" r="11" fill="#3157ff" />
        <path d="M362 24c-13 0-21 9-21 20 0 14 21 30 21 30s21-16 21-30c0-11-8-20-21-20z" fill="#ff6a45" />
      </g>
      <circle cx="362" cy="44" r="7" fill="#fff" />
    </svg>
  );
}
