import type { ReactNode } from "react";

type Tone = "orange" | "leaf" | "brown" | "neutral" | "red";

const tones: Record<Tone, string> = {
  orange: "bg-orange/10 text-orange",
  leaf: "bg-leaf-soft text-leaf",
  brown: "bg-brown/10 text-brown",
  neutral: "bg-brown/5 text-brown/60",
  red: "bg-red-100 text-red-700",
};

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
