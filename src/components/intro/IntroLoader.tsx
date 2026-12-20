"use client";
/* =====================================================================
   MASTERMIND INTRO: full-screen loader where a big "M" and a little "m"
   play together, spell the word, then reveal the site.
   Settings: ./config.ts · Colours/font: ./intro.css
   ===================================================================== */
import { useEffect, useRef, useState } from "react";
import type { gsap as GSAP } from "gsap";
import { INTRO_CONFIG as CONFIG, INTRO_DONE_EVENT, INTRO_REVEAL_EVENT } from "./config";
import "./intro.css";

declare global {
  interface Window {
    MM_INTRO_RUNNING?: boolean;
  }
}

type Gsap = typeof GSAP;
type Timeline = ReturnType<Gsap["timeline"]>;

const LETTERS = Array.from(CONFIG.WORD);

export function IntroLoader() {
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    const word = wordRef.current;
    if (!root || !word) return;

    // Not playing on this visit (already seen, or the failsafe gave up): just unmount.
    if (!html.classList.contains("mm-intro-on")) {
      const id = requestAnimationFrame(() => setGone(true));
      return () => cancelAnimationFrame(id);
    }

    window.MM_INTRO_RUNNING = true;
    try {
      sessionStorage.setItem(CONFIG.STORAGE_KEY, "1");
    } catch {
      /* storage blocked: it'll just play again next time */
    }
    html.classList.remove("mm-intro-cover"); // the real loader covers the page now

    const letters = Array.from(word.children) as HTMLElement[];
    const big = letters[CONFIG.BIG_INDEX];
    const small = letters[CONFIG.SMALL_INDEX];
    const rest = letters.filter((l) => l !== big && l !== small);
    const stage = root.querySelector<HTMLElement>(".mm-intro__stage")!;
    const hint = root.querySelector<HTMLElement>(".mm-intro__hint")!;
    const panelTop = root.querySelector<HTMLElement>(".mm-intro__panel--top")!;
    const panelBottom = root.querySelector<HTMLElement>(".mm-intro__panel--bottom")!;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let reduced = reduceMotion;
    let gsap: Gsap | null = null;
    let ctx: ReturnType<Gsap["context"]> | null = null;
    let tl: Timeline | null = null;
    let idle: Timeline | null = null;
    let loaded = document.readyState === "complete";
    let leaving = false;
    let finished = false;
    let disposed = false;
    const shownAt = performance.now();
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, Math.max(0, ms)));
    };

    /* ---------- Finish: unlock the page and unmount ---------- */
    function finish() {
      if (finished) return;
      finished = true;
      teardown();
      root!.style.display = "none"; // hide now; React removes it on the next render
      html.classList.remove("mm-intro-on", "mm-intro-lock", "mm-intro-cover", "mm-intro-revealing");
      window.MM_INTRO_RUNNING = false;
      document.dispatchEvent(new CustomEvent(INTRO_DONE_EVENT));
      setGone(true);
    }

    function announceReveal() {
      html.classList.add("mm-intro-revealing");
      document.dispatchEvent(new CustomEvent(INTRO_REVEAL_EVENT));
    }

    /* ---------- Skip / load / time-limit wiring ---------- */
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") skip();
    };
    const startWidth = window.innerWidth;
    const onResize = () => {
      if (Math.abs(window.innerWidth - startWidth) > 40) skip();
    };
    const onLoad = () => {
      loaded = true;
      maybeLeave();
    };
    root.addEventListener("pointerdown", skip);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onLoad);

    const untilCap = CONFIG.MAX_WAIT * 1000 - performance.now(); // performance.now() counts from page start
    later(skip, untilCap); // hard limit
    later(finish, untilCap + 3000); // last resort if an animation can't finish

    function teardown() {
      timers.forEach(clearTimeout);
      root!.removeEventListener("pointerdown", skip);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      tl?.kill();
      idle?.kill();
    }

    /* ---------- Reduced motion (or GSAP failed to load): simple fade ---------- */
    function startSimple() {
      reduced = true;
      root!.classList.add("mm-intro--simple");
      requestAnimationFrame(() => requestAnimationFrame(() => root!.classList.add("is-in")));
      maybeLeave();
    }
    function simpleLeave() {
      if (leaving || finished) return;
      leaving = true;
      announceReveal();
      root!.style.transition = "opacity 0.5s ease";
      root!.style.opacity = "0";
      later(finish, 550);
    }

    function maybeLeave() {
      if (!loaded) return;
      if (reduced) {
        // Show the logo for at least 1.2 s, then fade out.
        later(simpleLeave, 1200 - (performance.now() - shownAt));
      } else if (tl && tl.progress() === 1) {
        leave(CONFIG.HOLD);
      }
    }

    // Click/tap, Escape, a big resize or the time limit → jump to the logo and reveal.
    function skip() {
      if (leaving || finished) return;
      if (reduced || !gsap) return simpleLeave();
      tl?.progress(1, true);
      leave(0.05);
    }

    /* ---------- Reveal the homepage ---------- */
    function leave(delay: number) {
      if (leaving || finished || !gsap || !ctx) return;
      leaving = true;
      const g = gsap;
      ctx.add(() => {
        if (idle) {
          idle.kill();
          g.to(small, { y: 0, scaleX: 1, scaleY: 1, duration: 0.15 });
        }
        const out = g.timeline({ delay, onStart: announceReveal, onComplete: finish });
        out.to(hint, { autoAlpha: 0, duration: 0.2 }, 0);
        if (CONFIG.EXIT === "split") {
          out
            .to(stage, { scale: 0.92, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, 0)
            .to(panelTop, { yPercent: -100, duration: CONFIG.EXIT_DURATION, ease: "power4.inOut" }, 0.2)
            .to(panelBottom, { yPercent: 100, duration: CONFIG.EXIT_DURATION, ease: "power4.inOut" }, 0.2);
        } else {
          out
            .to(stage, { y: -window.innerHeight * 0.08, autoAlpha: 0, duration: CONFIG.EXIT_DURATION * 0.6, ease: "power2.in" }, 0)
            .to(root, { yPercent: -100, duration: CONFIG.EXIT_DURATION, ease: "power4.inOut" }, 0.05);
        }
      });
    }

    /* ---------- After the animation: wait for the page if needed ---------- */
    function onTimelineDone() {
      if (!loaded && !leaving && gsap && ctx) {
        const g = gsap;
        const fs = parseFloat(getComputedStyle(word!).fontSize);
        ctx.add(() => {
          // Still loading → the little m keeps bouncing gently until the page is ready.
          idle = g
            .timeline({ repeat: -1, repeatDelay: 0.15 })
            .to(small, { y: -fs * 0.18, duration: 0.22, ease: "power2.out" })
            .to(small, { y: 0, duration: 0.22, ease: "power2.in" })
            .to(small, { scaleX: 1.12, scaleY: 0.88, duration: 0.06, yoyo: true, repeat: 1 });
        });
      }
      maybeLeave();
    }

    /* ---------- The full animation ---------- */
    function buildTimeline(g: Gsap) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cs = getComputedStyle(word!);
      const fs = parseFloat(cs.fontSize);

      // Measure glyphs: cap height of the big letter.
      const c2d = document.createElement("canvas").getContext("2d");
      let capH = fs * 0.7;
      if (c2d) {
        c2d.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
        capH = c2d.measureText(big.textContent || "M").actualBoundingBoxAscent || capH;
      }

      // Where the baseline sits inside each letter box (so squashes pivot on the floor).
      const probe = document.createElement("i");
      probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      big.appendChild(probe);
      const bR = big.getBoundingClientRect();
      const baseOff = probe.getBoundingClientRect().top - bR.top;
      big.removeChild(probe);
      const sR = small.getBoundingClientRect();

      // Scene geometry (px). X is from screen centre, Y from the "floor" (negative = up).
      const S = Math.max(1, Math.min(CONFIG.BIG_SCALE_MAX, (0.36 * vh) / capH, (0.4 * vw) / bR.width));
      const MS = CONFIG.SMALL_SCALE;
      const hw = (bR.width * S) / 2; // half width of the big M while playing
      const topY = -capH * S; // top of the big M
      const wm = sR.width * MS;
      const room = vw / 2 - hw - wm / 2 - vw * 0.04; // free space to the right of the M
      const u = Math.max(wm * 0.3, Math.min(wm * 1.1, room / 2.2));
      const floorScreenY = vh / 2 + (capH * S) / 2;
      const shift = floorScreenY - (bR.top + baseOff); // move the word so the M is centred
      const cx = vw / 2;
      const bigX = (X: number) => cx + X - (bR.left + bR.width / 2);
      const smallX = (X: number) => cx + X - (sR.left + sR.width / 2);

      const P = {
        // little m positions
        hide: smallX(hw - wm * 0.5), // tucked behind the right leg
        peek: smallX(hw + wm * 0.3),
        top: smallX(hw - wm * 0.55),
        slide: smallX(hw + u * 0.9),
        b1: smallX(hw + u * 1.6),
        b2: smallX(hw + u * 2.1),
      };

      g.set(letters, { transformOrigin: `50% ${baseOff}px` });
      g.set(word, { y: shift });
      g.set(big, { autoAlpha: 1, x: bigX(0), y: -(floorScreenY + 40), scaleX: S * 0.88, scaleY: S * 1.14 });
      g.set(small, { autoAlpha: 0, x: P.hide, y: 0, zIndex: 1, scale: MS });
      g.set(rest, { autoAlpha: 0, y: fs * 0.3, scale: 0.3 });

      const t = g.timeline({ onComplete: onTimelineDone });
      t.timeScale(CONFIG.SPEED);

      // Squash on landing, then spring back to `base` scale over `settle` seconds.
      const squash = (el: Element, base: number, at: number, amt: number, settle = 0.35) => {
        t.to(el, { scaleX: base * (1 + amt), scaleY: base * (1 - amt), duration: 0.07, ease: "power2.out" }, at).to(
          el,
          { scaleX: base, scaleY: base, duration: settle, ease: "elastic.out(1, 0.45)" },
          at + 0.07,
        );
      };
      // Jump in an arc from fromY to toY, peaking `height` px above the higher point.
      const hop = (el: Element, toX: number, fromY: number, toY: number, height: number, dur: number, at: number) => {
        const peak = Math.min(fromY, toY) - height;
        t.to(el, { x: toX, duration: dur, ease: "power1.inOut" }, at)
          .to(el, { y: peak, duration: dur * 0.5, ease: "power2.out" }, at)
          .to(el, { y: toY, duration: dur * 0.5, ease: "power2.in" }, at + dur * 0.5);
      };

      // 1. THE BIG M DROPS IN and lands with squash & stretch (0 – 0.75s)
      t.to(big, { y: 0, duration: 0.42, ease: "power3.in" }, 0)
        .to(big, { scaleX: S * 1.2, scaleY: S * 0.78, duration: 0.08, ease: "power2.out" }, 0.42)
        .to(big, { scaleX: S * 0.96, scaleY: S * 1.05, y: topY * 0.07, duration: 0.14, ease: "power2.out" }, 0.5)
        .to(big, { y: 0, duration: 0.12, ease: "power2.in" }, 0.64);
      squash(big, S, 0.76, 0.06);

      // 2. LITTLE m PEEKS OUT from behind, then hops onto the top (0.6 – 1.3s)
      t.to(small, { autoAlpha: 1, duration: 0.14, ease: "power1.in" }, 0.62) // fades in as it emerges
        .to(small, { x: P.peek, rotation: 12, duration: 0.22, ease: "power2.out" }, 0.62)
        .to(small, { rotation: -6, duration: 0.12, ease: "sine.inOut" }, 0.86) // "looks around"
        .to(small, { scaleX: MS * 1.12, scaleY: MS * 0.85, rotation: 0, duration: 0.08, ease: "power2.out" }, 0.98) // crouch
        .set(small, { zIndex: 3 }, 1.04)
        .to(small, { scaleX: MS * 0.92, scaleY: MS * 1.1, duration: 0.1 }, 1.04);
      hop(small, P.top, 0, topY, fs * 0.6, 0.26, 1.04);
      squash(small, MS, 1.3, 0.18);

      // 3. BIG M WOBBLES, little m slides down its side and bounces away (1.35 – 2.0s)
      t.to(
        big,
        {
          keyframes: [
            { rotation: 7, duration: 0.12, ease: "power2.out" },
            { rotation: -5, duration: 0.14, ease: "sine.inOut" },
            { rotation: 3, duration: 0.12, ease: "sine.inOut" },
            { rotation: 0, duration: 0.14, ease: "sine.out" },
          ],
        },
        1.36,
      )
        .to(small, { x: P.slide, y: 0, rotation: 28, duration: 0.26, ease: "power2.in" }, 1.42)
        .to(small, { rotation: 0, duration: 0.2, ease: "back.out(3)" }, 1.68);
      squash(small, MS, 1.68, 0.2);
      hop(small, P.b1, 0, 0, fs * 0.4, 0.17, 1.72);
      squash(small, MS, 1.89, 0.15);
      hop(small, P.b2, 0, 0, fs * 0.18, 0.12, 1.91);

      // 4. BOUNCE IN RHYTHM: M, m, M (2.0 – 2.35s)
      hop(big, bigX(0), 0, 0, capH * S * 0.07, 0.14, 1.98);
      squash(big, S, 2.12, 0.06, 0.2);
      hop(small, P.b2, 0, 0, fs * 0.32, 0.14, 2.06);
      squash(small, MS, 2.2, 0.14, 0.13);
      hop(big, bigX(0), 0, 0, capH * S * 0.07, 0.14, 2.2);

      // 5. ENDING: everyone to their seat, the rest of the letters pop in (2.4 – 3.25s)
      t.to(small, { scaleX: MS * 1.15, scaleY: MS * 0.85, duration: 0.07 }, 2.4).to(
        small,
        { scaleX: 1, scaleY: 1, rotation: -360, duration: 0.42, ease: "power2.inOut" },
        2.47,
      );
      hop(small, 0, 0, 0, fs * 0.9, 0.42, 2.47);
      squash(small, 1, 2.89, 0.15);
      t.to(big, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, duration: 0.4, ease: "power3.inOut" }, 2.4)
        .to(word, { y: 0, duration: 0.4, ease: "power3.inOut" }, 2.4)
        .to(rest, { autoAlpha: 1, y: 0, scale: 1, duration: 0.36, ease: "back.out(2.6)", stagger: 0.025 }, 2.72);

      return t;
    }

    /* ---------- Start ---------- */
    if (reduceMotion) {
      startSimple();
    } else {
      // Load GSAP only when the intro actually plays, and wait briefly for the brand font.
      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      Promise.all([
        import("gsap"),
        Promise.race([fontsReady, new Promise((r) => setTimeout(r, 700))]),
      ])
        .then(([mod]) => {
          if (disposed || leaving || finished) return;
          gsap = mod.gsap;
          const g = gsap;
          ctx = g.context(() => {
            tl = buildTimeline(g);
          }, root);
        })
        .catch(() => {
          if (!disposed && !leaving && !finished) startSimple();
        });
    }

    // Unmount without finishing (e.g. React Strict Mode's dev re-run): undo everything,
    // but leave the page locked because the effect is about to run again.
    return () => {
      disposed = true;
      if (finished) return;
      teardown();
      ctx?.revert();
      root.classList.remove("mm-intro--simple", "is-in");
      root.style.transition = "";
      root.style.opacity = "";
      window.MM_INTRO_RUNNING = false;
    };
  }, []);

  if (gone) return null;

  return (
    <div id="mm-intro" ref={rootRef} role="status" aria-label={`Loading ${CONFIG.WORD}`}>
      <div className="mm-intro__panel mm-intro__panel--top" />
      <div className="mm-intro__panel mm-intro__panel--bottom" />
      <div className="mm-intro__stage">
        <div className="mm-intro__word" ref={wordRef} aria-hidden="true">
          {LETTERS.map((ch, i) => (
            <span
              key={i}
              className={
                "mm-intro__ch" +
                (i === CONFIG.BIG_INDEX ? " mm-intro__ch--big" : "") +
                (i === CONFIG.SMALL_INDEX ? " mm-intro__ch--small" : "")
              }
            >
              {ch}
            </span>
          ))}
        </div>
      </div>
      <span className="mm-intro__hint" aria-hidden="true">
        Click or tap to skip
      </span>
    </div>
  );
}
