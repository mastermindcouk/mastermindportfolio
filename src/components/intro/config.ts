/* =====================================================================
   MASTERMIND INTRO: settings
   Colours, font and sizes are CSS variables at the top of ./intro.css
   ===================================================================== */

export const INTRO_CONFIG = {
  WORD: "Mastermind", // the word spelled at the end
  BIG_INDEX: 0, // which letter is the big character (0 = first letter, the "M")
  SMALL_INDEX: 6, // which letter is the little accent character (6 = the "m" in "…ter-m-ind")
  STORAGE_KEY: "mm-intro-seen", // sessionStorage key: the intro plays once per tab

  SPEED: 1, // 1 = normal (about 3 s). 1.25 = faster, 0.8 = slower
  MAX_WAIT: 5, // seconds. The reveal always starts within this time of the page starting to load
  HOLD: 0.25, // seconds to rest on the finished logo before revealing the site
  EXIT: "slide" as "slide" | "split", // 'slide' = loader slides up, 'split' = opens top/bottom
  EXIT_DURATION: 0.9, // seconds for the reveal
  BIG_SCALE_MAX: 3, // how big the "M" gets while playing (relative to the finished word)
  SMALL_SCALE: 1.35, // how big the little "m" is while playing (shrinks back to 1 at the end)
  FAILSAFE_MS: 4000, // if the intro script hasn't started by then, show the site anyway
};

/** Fired when the loader starts revealing the page (or straight away if the intro doesn't play). */
export const INTRO_REVEAL_EVENT = "mastermind:intro-reveal";
/** Fired when the loader is completely gone. */
export const INTRO_DONE_EVENT = "mastermind:intro-done";

/**
 * Inline script for <head>. It runs before the first paint and decides whether the
 * intro plays on this visit, so the homepage never flashes before the loader.
 */
export const introHeadScript = `(function () {
  var html = document.documentElement;
  try { if (sessionStorage.getItem(${JSON.stringify(INTRO_CONFIG.STORAGE_KEY)})) return; } catch (e) {}
  html.classList.add('mm-intro-on', 'mm-intro-lock', 'mm-intro-cover');
  setTimeout(function () {
    if (!window.MM_INTRO_RUNNING) html.classList.remove('mm-intro-on', 'mm-intro-lock', 'mm-intro-cover');
  }, ${INTRO_CONFIG.FAILSAFE_MS});
})();`;
