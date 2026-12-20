"use client";
import { useEffect, useState } from "react";
import { INTRO_REVEAL_EVENT } from "./config";

/**
 * Returns false while the intro loader covers the page, and true once it starts
 * revealing it (or straight away if the intro isn't playing on this visit).
 * Use it to hold back entrance animations so they don't play hidden behind the loader.
 */
export function useIntroReveal() {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const reveal = () => setRevealed(true);
    if (!html.classList.contains("mm-intro-on") || html.classList.contains("mm-intro-revealing")) {
      // Not playing (or already revealing): schedule rather than set synchronously.
      const id = requestAnimationFrame(reveal);
      return () => cancelAnimationFrame(id);
    }
    document.addEventListener(INTRO_REVEAL_EVENT, reveal);
    return () => document.removeEventListener(INTRO_REVEAL_EVENT, reveal);
  }, []);

  return revealed;
}
