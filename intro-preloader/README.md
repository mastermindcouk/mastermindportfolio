# Mastermind intro / preloader

A full-screen intro where a big **M** and a little accent **m** play together, then spell **Mastermind**, then slide away to reveal the site.

| File | What it is | Where it goes |
|---|---|---|
| `1-head.html` | Font link, a tiny "should it play?" script, and all the CSS | Inside `<head>`, as high as possible |
| `2-body-top.html` | The loader's HTML shell | Right after `<body>` opens |
| `3-before-body-close.html` | GSAP (from a CDN) plus the animation script | Just before `</body>` |
| `demo.html` | All three parts on a dummy page | Open it in a browser to preview |

**To preview:** open `demo.html` in a browser. Use the "Replay intro" button to see it again.

## What happens

| Time (approx.) | Beat |
|---|---|
| 0.0–0.8 s | The big M drops in and lands with a squash-and-stretch bounce |
| 0.6–1.3 s | The little m peeks out from behind it, looks around, and hops onto its top |
| 1.35–2.0 s | The M wobbles. The m slides down its side and bounces along the floor |
| 2.0–2.35 s | They bounce in rhythm: M, m, M |
| 2.4–3.25 s | The M shrinks into place, the m flips back into its seat, and the other letters pop in |
| then | A short hold, then the loader slides up (or splits open) |

The little m's "seat" is the **m** in maste**r-m-i**nd. That's why the finished logo keeps an orange m.

**Behaviour:**
- **Waits for the page.** If the page is still loading when the animation ends, the little m keeps bouncing gently until it has loaded.
- **5-second cap.** The reveal always starts within 5 seconds of the page starting to load.
- **Once per visit.** It uses `sessionStorage`, so it plays once per browser tab and not on every page. A new tab or a new visit plays it again.
- **Skippable.** A click or tap anywhere skips it. So do the Esc, Enter and Space keys.
- **Reduced motion.** If the visitor has "reduce motion" switched on, the logo simply fades in, then fades out.
- **Scroll lock.** Scrolling is locked while the intro plays and unlocked afterwards.
- **No flash.** The head part paints the background before anything else, so the homepage never flashes first. It also doesn't shift the page layout.
- **Fail-safe.** If GSAP fails to load, you get the simple fade instead. If the script never runs at all, the site shows normally after 4 seconds. With JavaScript turned off, there is no loader at all.
- **Lightweight.** It uses no images or video. The letters are live text, so they stay sharp at any size. GSAP is about 70 KB minified (about 28 KB over the network).

## Customising

**Colours and font:** edit the top of the `<style>` block in `1-head.html`:

```css
--mm-bg: #0A0A0A;      /* background */
--mm-ink: #FFFFFF;     /* big M + letters */
--mm-accent: #FF4D00;  /* little m */
--mm-font: "Clash Display", ...;
--mm-weight: 700;
--mm-size: clamp(44px, 13vw, 168px);  /* size of the finished word */
```

To use your own brand font, delete the two Fontshare `<link>` lines in part 1. Then put your font name first in `--mm-font`. Your site must already load that font.

**Text, timing and exit style:** edit the `CONFIG` block at the top of part 3:

```js
WORD: 'Mastermind',   // the word spelled at the end
BIG_INDEX: 0,         // which letter is the big character
SMALL_INDEX: 6,       // which letter is the little accent character
SPEED: 1,             // 1.25 = faster, 0.8 = slower
MAX_WAIT: 5,          // seconds, hard limit
HOLD: 0.25,           // pause on the final logo
EXIT: 'slide',        // or 'split'
EXIT_DURATION: 0.9,
BIG_SCALE_MAX: 3,     // how big the M gets while playing
SMALL_SCALE: 1.35     // how big the m is while playing
```

**Skip hint:** the "Click or tap to skip" text is in part 2. Delete that `<span>` to remove it.

**Replay for testing:** open a new tab, or run this in the browser console:

```js
sessionStorage.removeItem('mm-intro-seen')
```

If you rename the storage key, change it in **both** part 1 and part 3.

**Start your own homepage animations after the intro:**

```js
document.addEventListener('mastermind:intro-done', () => { /* start hero animation */ });
```

## Installing it

Paste the three parts **in order**, site-wide (all pages), so the intro plays on whichever page a visitor lands on first.

### WordPress
1. Install and activate the free **WPCode** plugin ("Insert Headers and Footers").
2. Go to **Code Snippets → Header & Footer**.
3. Paste part 1 into **Header**, part 2 into **Body**, and part 3 into **Footer**. Save.
4. If you use a caching or optimisation plugin (WP Rocket, Autoptimize, LiteSpeed and so on):
   - Exclude the part 1 inline script from "delay JS" and "defer JS".
   - Make sure `gsap.min.js` still loads before the part 3 script.
   - Then clear the cache.

   If GSAP gets deferred, you'll only see the simple fade.
5. Older themes without `wp_body_open` may drop the Body box. In that case, paste part 2 into **Footer**, above part 3. The head script already covers the screen, so this still works.

### Webflow (paid site plan needed for custom code)
1. Go to **Site settings → Custom code**.
2. Paste part 1 into **Head code**.
3. Paste part 2, then part 3 underneath it, into **Footer code**. Webflow has no "start of body" box, and this works fine because the head part covers the screen first.
4. Save, then **Publish**. Custom code only runs on the published site, not in the Designer.

### Wix (Premium plan plus a connected domain)
1. Go to **Settings → Advanced → Custom Code → + Add Custom Code**.
2. Add three snippets:
   - Part 1 → place in **Head**
   - Part 2 → **Body – start**
   - Part 3 → **Body – end**
3. For each one, choose **All pages** and **Load code once**.
4. Publish.

### Framer (custom code may need a paid plan)
1. Go to **Site Settings → General → Custom Code**.
2. Paste part 1 into **Start of `<head>` tag**.
3. Paste part 2 into **Start of `<body>` tag**.
4. Paste part 3 into **End of `<body>` tag**.
5. Publish.

### Squarespace (Business plan or higher)
1. Go to **Settings → Advanced → Code Injection**.
2. Paste part 1 into **Header**.
3. Paste part 2, then part 3, into **Footer**.
4. Save.

### Custom HTML
1. Paste part 1 inside `<head>`.
2. Paste part 2 right after `<body>`.
3. Paste part 3 right before `</body>`.

Do this on every page, or in your shared header/footer include.

### The live site (`index.html` at the repo root)
Vercel serves the repo root as a static site (`vercel.json`: `framework: null`, `outputDirectory: "."`), so the live homepage is `index.html`. The three parts are pasted into it already, with these changes:
- No Fontshare link: it uses **Sora**, which the page already loads.
- Colours match the page: background `#101217`, letters `#FFFFFF`, little m `#b0255f` (the page's accent).

To change them, edit the `--mm-*` variables near the top of `index.html`.

### Next.js (this repo: already installed)
This site already uses a React version of the same intro, in `src/components/intro/`:

| File | What it does |
|---|---|
| `config.ts` | Word, timing, exit style and storage key, plus the tiny head script |
| `intro.css` | Colours, font, size and all loader styles |
| `IntroLoader.tsx` | The loader component and the animation (GSAP loads only when the intro plays) |
| `useIntroReveal.ts` | A hook that returns `true` once the loader starts revealing the page |

It's wired into `src/app/layout.tsx`:
- The head script and the font link sit in `<head>`.
- `<IntroLoader />` sits at the top of `<body>`.
- `suppressHydrationWarning` is on `<html>`, because the head script adds classes to it before React loads.

`HeroSection` uses `useIntroReveal()`, so the hero's fade-up plays as the curtain lifts instead of hidden behind it. Use the same hook for any other entrance animation:

```tsx
const ready = useIntroReveal();
<motion.div initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : { opacity: 0 }} />
```
