"use client";

import { useTypewriter } from "@/lib/hooks";

// Types text out char-by-char when `active`, with a block cursor until done.
export default function Typed({
  text,
  active,
  speed,
  cursor = true,
}: {
  text: string;
  active: boolean;
  speed?: number;
  cursor?: boolean;
}) {
  const { shown, done } = useTypewriter(text, active, { speed });
  return (
    <>
      {shown}
      {cursor && active && !done && <span className="type-cursor" />}
    </>
  );
}
