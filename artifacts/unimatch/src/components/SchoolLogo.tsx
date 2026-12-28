import { useEffect, useState } from "react";
import { getDomain, getLogoUrl } from "@/lib/schoolPhotos";

type Props = {
  id: string;
  name: string;
  color?: string;
  size?: number;
  rounded?: "md" | "lg" | "xl" | "full";
  className?: string;
};

const ROUND: Record<NonNullable<Props["rounded"]>, string> = {
  md: "rounded-md", lg: "rounded-lg", xl: "rounded-xl", full: "rounded-full",
};

export default function SchoolLogo({ id, name, color = "#7C3AED", size = 32, rounded = "lg", className = "" }: Props) {
  // Try each source in order; on error move to the next, then fall back to a monogram.
  const override = getLogoUrl(id);
  const domain = getDomain(id);
  const icon = domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128` : undefined;
  const sources = [...new Set([override, icon].filter((x): x is string => !!x))];

  const [idx, setIdx] = useState(0);
  // A new school starts again from its best source.
  useEffect(() => setIdx(0), [id]);
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  const dim = { width: size, height: size };

  if (idx < sources.length) {
    return (
      <div
        className={`${ROUND[rounded]} flex-shrink-0 bg-white border border-border/60 overflow-hidden flex items-center justify-center ${className}`}
        style={dim}
      >
        <img
          src={sources[idx]}
          alt={`${name} logo`}
          width={size}
          height={size}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
          style={{ padding: Math.max(3, Math.round(size * 0.1)) }}
          onError={() => setIdx((i) => i + 1)}
        />
      </div>
    );
  }

  return (
    <div
      className={`${ROUND[rounded]} flex-shrink-0 flex items-center justify-center text-white font-black ${className}`}
      style={{ ...dim, backgroundColor: color, fontSize: Math.max(10, Math.round(size * 0.45)) }}
      aria-label={`${name} logo`}
    >
      {initial}
    </div>
  );
}
