"use client";

import { useTypewriter } from "@/lib/hooks";

interface TypedProps {
  text: string;
  active: boolean;
  className?: string;
  speed?: number;
  cursor?: boolean;
}

// Types text out char-by-char when `active`. Shows a block cursor until done.
export default function Typed({
  text,
  active,
  className,
  speed,
  cursor = true,
}: TypedProps) {
  const { shown, done } = useTypewriter(text, active, { speed });
  return (
    <span className={className}>
      {shown}
      {cursor && active && !done && <span className="type-cursor" />}
    </span>
  );
}
