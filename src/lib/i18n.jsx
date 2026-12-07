import { useState, useEffect, useRef } from "react";
import { Globe, Moon, Sun, Palette, Check } from "lucide-react";
import { loadKey, saveKey } from "./storage.js";
import { LangCtx, ThemeCtx, useLang, useTheme, PALETTES } from "./contexts.js";

/* ============================================================
   JUNOONIAS — fonts, brand chrome, language and theme.
   Every screen pulls its copy from here so a wording change is
   made once, in both languages.
   ============================================================ */

function useBrandChrome() {
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (!document.getElementById("junoon-fonts")) {
      const pre1 = document.createElement("link");
      pre1.rel = "preconnect"; pre1.href = "https://fonts.googleapis.com";
      document.head.appendChild(pre1);
      const pre2 = document.createElement("link");
      pre2.rel = "preconnect"; pre2.href = "https://fonts.gstatic.com"; pre2.crossOrigin = "anonymous";
      document.head.appendChild(pre2);
      const l = document.createElement("link");
      l.id = "junoon-fonts";
      l.rel = "stylesheet";
      // Fraunces (display) + Inter (body) + Noto Serif Devanagari, per the
      // agreed design direction. Fraunces is a variable optical-size serif, so
      // headings stay characterful at 48px without turning mushy at 16px.
      l.href = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700;800&family=Marcellus&family=Cormorant+Garamond:ital,wght@0,600;1,400;1,500;1,600&family=Tiro+Devanagari+Hindi:ital@0;1&family=Noto+Serif+Devanagari:wght@500;700&family=Rozha+One&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap";
      document.head.appendChild(l);
    }
    if (!document.getElementById("junoon-base")) {
      const s = document.createElement("style");
      s.id = "junoon-base";
      s.textContent = `
        html,body,#root{margin:0;background:#fdf6e3}
        *{ -webkit-tap-highlight-color: transparent; }
        :root{
          --font-display:"Fraunces",Georgia,serif;
          /* Calligraphic italic, for the half-line of a headline that should
             feel written rather than set, and for pull quotes. */
          --font-quote:"Cormorant Garamond",Georgia,serif;
          /* Classical Roman capitals — used only for small tracked-out labels,
             where its lack of a lowercase companion does not matter. */
          --font-roman:"Marcellus",Georgia,serif;
          --font-deva:"Noto Serif Devanagari",serif;
          /* Headline Devanagari. Noto Serif Devanagari is a text face and sets
             headlines flat; Rozha One is the display cut -- high contrast, a
             heavy shirorekha -- and it is what Fraunces is for the Latin side.
             Fraunces carries no Devanagari at all, so a Hindi heading was
             falling through to whatever serif the device happened to have. */
          --font-deva-display:"Rozha One","Noto Serif Devanagari",serif;
          /* A true Devanagari text serif for the shloka. Noto is the safe
             choice for Hindi UI; this is the one worth looking at. */
          --font-shloka:"Tiro Devanagari Hindi","Noto Serif Devanagari",serif;
          --font-body:"Inter",system-ui,-apple-system,sans-serif;

          /* ---- BRAND SCALE ----------------------------------------------
             The brand ramp is a variable, not a fixed colour: data-palette
             on <html> swaps it. Ember (maroon + gold) is the default because
             it is the identity that already existed in the login screen, but
             the whole site re-grades cleanly to any of the alternates below.

             Gold, cream and ink stay constant across palettes — they are what
             make every variant still feel like the same product.           */
          --brand-900:#3d0d16; --foot-ground:#250e10; --brand-800:#4a0f19; --brand-700:#631322;
          --brand-600:#7d1a28; --brand-500:#9b2a38;

          --gold-600:#b5871f;  --gold-500:#c9a227;  --gold-300:#e3c877; --gold-100:#f5e6bd;
          --cream-50:#fbf6ec;  --cream-100:#f3ead8; --cream-200:#eadfc7;
          /* Foreground for surfaces that are dark in BOTH themes — the hero,
             the free-resources band, the buttons sitting on them. Those used
             --cream-50, which the dark palettes flip to a near-black: in dark
             mode the hero headline was rendering #1a0f0b on a #150609
             gradient, i.e. invisible. Deliberately never redefined below. */
          --on-dark:#fbf6ec;
          --on-dark-soft:#e6d8be;
          --ink-900:#241a15;   --ink-600:#5a4a3f;   --ink-400:#8a7a6c;
          --line:#e7dcc4;
          --ok-600:#1f7a4c;    --warn-600:#b5871f;  --bad-600:#a3312a;

          /* Illustration-only ramps. The flame must stay warm and bright in
             every palette — a blue flame on a blue page disappears — and the
             lamp stays terracotta so the two never merge into one shape. */
          --flame-hi:#FFF1C4; --flame-mid:#F7C948; --flame-lo:#EE9A2E; --flame-base:#C9521F;
          --clay-hi:#C9814E;  --clay-mid:#93502A;  --clay-lo:#5C2C15;
          --clay-rim:#A8632F; --clay-rim-hi:#DFA06A;

          --radius-lg:22px; --radius-md:14px; --radius-sm:10px;
          --shadow-soft:0 24px 48px -24px rgba(61,13,22,.35);
          --shadow-card:0 10px 30px -12px rgba(61,13,22,.18);
          --shadow-lift:0 22px 44px -18px rgba(61,13,22,.28);
        }

        /* ---- PALETTE VARIANTS -------------------------------------------
           Each one re-grades the brand ramp and the neutrals it sits on.
           Cream/ink shift slightly with the hue so the page reads as one
           designed thing rather than a maroon layout wearing a purple hat. */

        /* Indigo — the most "classic exam hall" of the set. */
        [data-palette="indigo"]{
          --brand-900:#141a3a; --foot-ground:#14131f; --brand-800:#1b2350; --brand-700:#2b3a76;
          --brand-600:#3a4c92; --brand-500:#5162ac;
          --cream-50:#f7f6f0; --cream-100:#eeecdf; --cream-200:#e2dfcd;
          --ink-900:#1b1c28; --ink-600:#4b4c5c; --ink-400:#7c7d8e;
          --line:#ddd9c8;
          --shadow-soft:0 24px 48px -24px rgba(20,26,58,.36);
          --shadow-card:0 10px 30px -12px rgba(20,26,58,.20);
          --shadow-lift:0 22px 44px -18px rgba(20,26,58,.30);
        }
        /* Sapphire — the आसमानी / sky variant. */
        [data-palette="sapphire"]{
          --brand-900:#07293f; --foot-ground:#0f1921; --brand-800:#0a3552; --brand-700:#0f5079;
          --brand-600:#1a6b9c; --brand-500:#2f8bbd;
          --gold-600:#c08a1c; --gold-500:#d8a92a; --gold-300:#eed189; --gold-100:#f7ead0;
          --cream-50:#f6f8f6; --cream-100:#e9efee; --cream-200:#dbe4e3;
          --ink-900:#12222a; --ink-600:#42555e; --ink-400:#75868f;
          --line:#d3dedd;
          --shadow-soft:0 24px 48px -24px rgba(7,41,63,.34);
          --shadow-card:0 10px 30px -12px rgba(7,41,63,.18);
          --shadow-lift:0 22px 44px -18px rgba(7,41,63,.28);
        }
        /* Amethyst — deep aubergine, still warm enough for the gold. */
        [data-palette="amethyst"]{
          --brand-900:#2a1038; --foot-ground:#1d0f1e; --brand-800:#38154a; --brand-700:#552271;
          --brand-600:#6d3190; --brand-500:#8a4cae;
          --cream-50:#faf6f6; --cream-100:#f0e9ee; --cream-200:#e4dae2;
          --ink-900:#221a25; --ink-600:#524a58; --ink-400:#847b8b;
          --line:#e2d7de;
          --shadow-soft:0 24px 48px -24px rgba(42,16,56,.36);
          --shadow-card:0 10px 30px -12px rgba(42,16,56,.20);
          --shadow-lift:0 22px 44px -18px rgba(42,16,56,.30);
        }
        /* Forest — quieter, for a calmer look. */
        [data-palette="forest"]{
          --brand-900:#0f2a1e; --foot-ground:#121a13; --brand-800:#153626; --brand-700:#215139;
          --brand-600:#2d6b4b; --brand-500:#438a64;
          --cream-50:#f8f7ee; --cream-100:#edeedd; --cream-200:#dfe2cd;
          --ink-900:#1a2119; --ink-600:#47533f; --ink-400:#79856f;
          --line:#d9ddc6;
          --shadow-soft:0 24px 48px -24px rgba(15,42,30,.34);
          --shadow-card:0 10px 30px -12px rgba(15,42,30,.18);
          --shadow-lift:0 22px 44px -18px rgba(15,42,30,.28);
        }

        /* index.html offers "light dark", so without this the browser drew
           native checkboxes, selects and scrollbars in the OS theme rather
           than the app's: dark controls on the light app, and the reverse. */
        [data-theme="light"]:root{ color-scheme:light; }
        [data-theme="dark"]:root{ color-scheme:dark; }

        [data-theme="dark"]:root{
          --brand-900:#1c0a0e; --foot-ground:#100407; --brand-800:#2a0d13; --brand-700:#c4566a;
          --brand-600:#d4707f; --brand-500:#e08a95;
          --gold-600:#d4a63a;  --gold-500:#e0b652;  --gold-300:#f0d68f; --gold-100:#3a2c12;
          --cream-50:#1a0f0b;  --cream-100:#241611; --cream-200:#2e1c15;
          --ink-900:#f6ece0;   --ink-600:#c4ab94;   --ink-400:#96806c;
          --line:#3b2a20;
          --ok-600:#5cc98a;    --warn-600:#e0b652;  --bad-600:#f08a7a;
          --shadow-soft:0 24px 48px -24px rgba(0,0,0,.6);
          --shadow-card:0 10px 30px -12px rgba(0,0,0,.5);
          --shadow-lift:0 22px 44px -18px rgba(0,0,0,.55);
          /* The grounds of the dark bands (hero, catalogue, resources, the
             close): darkest, deep, a step up, and the lift around a light. */
          --dk-0:#0e0307; --dk-1:#150609; --dk-2:#210c11; --dk-lift:#3a1110;
        }

        /* Dark is a genuine re-grade, not an inversion: the cream becomes a
           warm near-black so the gold still reads as firelight.

           These come AFTER the default dark block above, and must stay after
           it. Both are two attribute selectors deep, so whichever is written
           later wins: written first, as they used to be, the Ember dark block
           overrode every palette and dark mode was always maroon whatever
           colour theme was picked. */
        [data-theme="dark"] [data-palette="indigo"],
        [data-theme="dark"][data-palette="indigo"]{
          --brand-900:#0b0f22; --foot-ground:#070a18; --brand-800:#121737; --brand-700:#8f9ede; --brand-600:#a3b0e6;
          --brand-500:#b8c2ee;
          --cream-50:#0f1120; --cream-100:#171a2d; --cream-200:#1f2338;
          --ink-900:#eceef8; --ink-600:#a8adc6; --ink-400:#7d829b; --line:#2a2f48;
          --dk-0:#04060e; --dk-1:#080b1a; --dk-2:#0f1429; --dk-lift:#1a2145;
        }
        [data-theme="dark"] [data-palette="sapphire"],
        [data-theme="dark"][data-palette="sapphire"]{
          --brand-900:#04161f; --foot-ground:#020e15; --brand-800:#072230; --brand-700:#5fb3dd; --brand-600:#7cc4e8;
          --brand-500:#9ad3ef;
          --cream-50:#08161c; --cream-100:#0e2028; --cream-200:#152b34;
          --ink-900:#e6f2f6; --ink-600:#9fb6bf; --ink-400:#748a93; --line:#1e333d;
          --dk-0:#01080c; --dk-1:#031118; --dk-2:#071e28; --dk-lift:#0d3043;
        }
        [data-theme="dark"] [data-palette="amethyst"],
        [data-theme="dark"][data-palette="amethyst"]{
          --brand-900:#160a1d; --foot-ground:#0f0614; --brand-800:#221031; --brand-700:#b585d8; --brand-600:#c69ce4;
          --brand-500:#d4b3ea;
          --cream-50:#140d1a; --cream-100:#1d1425; --cream-200:#261c30;
          --ink-900:#f2eaf6; --ink-600:#b6a6c0; --ink-400:#8a7d94; --line:#31243c;
          --dk-0:#08030c; --dk-1:#100716; --dk-2:#190d22; --dk-lift:#2b1539;
        }
        [data-theme="dark"] [data-palette="forest"],
        [data-theme="dark"][data-palette="forest"]{
          --brand-900:#07160f; --foot-ground:#040e09; --brand-800:#0d2118; --brand-700:#6fbf93; --brand-600:#8bd0aa;
          --brand-500:#a6dcbe;
          --cream-50:#0a150f; --cream-100:#101d16; --cream-200:#17261d;
          --ink-900:#e8f3ec; --ink-600:#a3b8ab; --ink-400:#7a8c81; --line:#213026;
          --dk-0:#020805; --dk-1:#05100a; --dk-2:#0a1b12; --dk-lift:#122e20;
        }

        /* Inter carries no Devanagari glyph, so this stack used to hand every
           Hindi sentence straight to system-ui -- Nirmala UI on Windows, Noto on
           Android, Devanagari MT on a Mac. The same paragraph was set in a
           different face on every device, and none of them were chosen. Noto
           Sans Devanagari sits in front of that fallback now. Inter stays first
           because font fallback is per glyph: Latin and digits still come from
           Inter, and only the Devanagari is served by Noto. */
        [lang="hi"] body, [data-applang="hi"]{
          --font-body:"Inter","Noto Sans Devanagari",system-ui,sans-serif;
        }
        .deva{ font-family:var(--font-deva); }

        /* ---- DEVANAGARI DISPLAY HEADINGS --------------------------------
           Rozha One with a brand gradient washed through the letterforms, for
           page and section titles when the site is in Hindi.

           Two things make this safe rather than clever:

           - The transparent fill lives inside @supports. background-clip:text
             is what makes the gradient visible AT ALL; where it is missing,
             -webkit-text-fill-color:transparent on its own does not degrade to
             plain text, it degrades to INVISIBLE text. So the solid colour is
             the base rule and the gradient is the enhancement on top.
           - font-weight is pinned to 400. Rozha One ships one weight, and the
             600/700 our headings ask for would be synthesised -- a fake bold
             smeared across an already high-contrast face.

           .on-dark is the same treatment for a heading standing on the maroon:
           the light gradient's tail is a gold that only reads against cream. */
        .deva-display{
          font-family:var(--font-deva-display);
          font-weight:400;
          letter-spacing:0;
          color:var(--brand-700);
          background-image:linear-gradient(100deg,
            var(--brand-800) 0%, var(--brand-700) 38%, var(--gold-600) 92%);
        }
        .deva-display.on-dark{
          color:var(--on-dark);
          background-image:linear-gradient(100deg,
            var(--on-dark) 0%, var(--gold-100) 46%, var(--gold-300) 100%);
        }
        @supports (background-clip:text) or (-webkit-background-clip:text){
          .deva-display{
            -webkit-background-clip:text; background-clip:text;
            -webkit-text-fill-color:transparent; color:transparent;
          }
        }

        /* Applied by language, not by hand. data-applang sits on <html>, so one
           rule reaches every title on every screen and no heading can be
           forgotten -- which is the whole point of asking for this everywhere
           rather than in the two places it started. The selectors below are the
           page- and section-level titles: the public hero and section heads,
           legal page titles, and the auth screens' headings.

           Deliberately NOT the dashboard and admin panel headers. Those are
           data ("12 tests", "All referrals"), sized as UI at 15-19px, and a
           display gradient on a row counter reads as a mistake. */
        [data-applang="hi"] .pb-h1,
        [data-applang="hi"] .pb-h2,
        [data-applang="hi"] .lg-head h1,
        [data-applang="hi"] .jn-h,
        [data-applang="hi"] .pb-h1 em,
        [data-applang="hi"] .pb-h2 em{
          font-family:var(--font-deva-display);
          font-weight:400;
          letter-spacing:0;
        }
        /* The italic runs are set in a Latin quote face that carries no
           Devanagari, and Rozha One has no italic to slant to. */
        [data-applang="hi"] .pb-h1 em,
        [data-applang="hi"] .pb-h2 em{ font-style:normal; font-size:1em; }

        /* The gradient goes on whatever element actually holds the text.

           For most headings that is the heading itself. NOT for the hero: its
           two lines are child spans carrying the swoosh's clip-path, and a
           clipped child paints in its own context -- the parent's text-clipped
           gradient never reaches it, while the transparent fill inherits into
           it regardless. The headline came out invisible. So the hero's lines
           each carry their own gradient, and the h1 carries none. */
        [data-applang="hi"] .pb-h2,
        [data-applang="hi"] .lg-head h1,
        [data-applang="hi"] .jn-h{
          background-image:linear-gradient(100deg,
            var(--brand-800) 0%, var(--brand-700) 38%, var(--gold-600) 92%);
        }
        [data-applang="hi"] .pb-h1-l1,
        [data-applang="hi"] .pb-h1-l2,
        [data-applang="hi"] .pb-res .pb-h2,
        [data-applang="hi"] .pb-ess-band .pb-h2,
        [data-applang="hi"] .pb-fin .pb-h2,
        [data-applang="hi"] .pb-hk-sec .pb-h2{
          background-image:linear-gradient(100deg,
            var(--on-dark) 0%, var(--gold-100) 46%, var(--gold-300) 100%);
        }
        @supports (background-clip:text) or (-webkit-background-clip:text){
          [data-applang="hi"] .pb-h2,
          [data-applang="hi"] .lg-head h1,
          [data-applang="hi"] .jn-h,
          [data-applang="hi"] .pb-h1-l1,
          [data-applang="hi"] .pb-h1-l2{
            -webkit-background-clip:text; background-clip:text;
            -webkit-text-fill-color:transparent; color:transparent;
          }
        }

        /* The dashboard, the profile and the result screens take the same face
           and NOT the gradient. Their headings are UI-scale -- 15 to 21px --
           and a wash of maroon-into-gold across sixteen pixels of type stops
           being a treatment and starts being a legibility problem; the gradient
           belongs to the display sizes it was drawn for. The face still carries
           across, which is what makes the two halves of the site look related.
           Weight 400 because Rozha One has no other, and 800 would be faked. */
        [data-applang="hi"] .sd-root h1,
        [data-applang="hi"] .sd-root h2,
        [data-applang="hi"] .sd-root .sec-head h2,
        [data-applang="hi"] .ee-root h1,
        [data-applang="hi"] .ee-root h2{
          font-family:var(--font-deva-display);
          font-weight:400;
          letter-spacing:0;
        }
        .display{ font-family:var(--font-display); font-optical-sizing:auto; }

        /* Shared motion. Every animation below is disabled for anyone who has
           asked their system for reduced motion. */
        @keyframes jn-breathe { 0%,100%{ transform:scale(1); opacity:.92 } 50%{ transform:scale(1.06); opacity:1 } }
        @keyframes jn-shimmer { 0%{ background-position:100% 50% } 100%{ background-position:0 50% } }
        @keyframes jn-spin    { to { transform: rotate(360deg) } }
        @keyframes jn-rise    { from { opacity:0; transform: translateY(10px) } to { opacity:1; transform:none } }
        .jn-spin { animation: jn-spin .9s linear infinite; }

        /* Visible focus for keyboard users, invisible for mouse users. */
        :focus-visible { outline: 2px solid #b8923a; outline-offset: 2px; border-radius: 6px; }

        /* ---- ILLUSTRATION MOTION ---------------------------------------
           Every animation here is decorative and every one of them stops
           under prefers-reduced-motion (handled globally further down).   */
        /* The flame breathes and leans from its foot, never jumps. */
        @keyframes ill-flicker{
          0%,100%{ transform:rotate(0deg) scale(1,1); opacity:1 }
          18%    { transform:rotate(-1.6deg) scale(.985,1.03); opacity:.95 }
          37%    { transform:rotate(1deg) scale(1.01,.985); opacity:1 }
          55%    { transform:rotate(-.6deg) scale(.99,1.045); opacity:.96 }
          76%    { transform:rotate(1.5deg) scale(1.015,.99); opacity:1 }
        }
        @keyframes ill-core{
          0%,100%{ opacity:1; transform:scale(1) }
          40%    { opacity:.86; transform:scale(.96,1.04) }
          70%    { opacity:.95; transform:scale(1.02,.97) }
        }
        @keyframes ill-aura{ 0%,100%{ opacity:.85; transform:scale(1) } 50%{ opacity:1; transform:scale(1.05) } }
        /* The flame's light on everything near it: uneven, like a real wick. */
        @keyframes ill-lit{ 0%,100%{ opacity:.9 } 14%{ opacity:.7 } 29%{ opacity:1 } 46%{ opacity:.78 }
                             61%{ opacity:.96 } 79%{ opacity:.74 } 90%{ opacity:.92 } }
        @keyframes ill-rays{ 0%,100%{ transform:rotate(-4deg); opacity:.7 } 50%{ transform:rotate(4deg); opacity:1 } }
        @keyframes ill-rise-l{ 0%{ opacity:0; transform:translate(0,6px) scale(.6) } 25%{ opacity:.9 }
                               100%{ opacity:0; transform:translate(-9px,-40px) scale(1.1) } }
        @keyframes ill-rise-r{ 0%{ opacity:0; transform:translate(0,6px) scale(.6) } 25%{ opacity:.9 }
                               100%{ opacity:0; transform:translate(10px,-38px) scale(1.1) } }

        /* The hero lamp is three stacked drawings (see Illustrations.jsx). The
           two that move get their own layers, so the still one -- the one with
           the clay grain and the soft shading -- is painted once. */
        .ill-diya{ position:relative; display:block; flex:none; width:var(--d,340px); height:var(--d,340px) }
        .ill-diya > svg{ position:absolute; inset:0; width:100%; height:100%; overflow:visible }
        .ill-diya-back, .ill-diya-fire{ will-change:transform }
        .ill-diya-fire{ mix-blend-mode:screen }
        .ill-litflick, .ill-pool{ animation:ill-lit 3.4s ease-in-out infinite }
        .ill-pool{ animation-delay:-.4s }
        .ill-rays{ transform-origin:120px 118px; animation:ill-rays 18s ease-in-out infinite }
        .ill-gust{ transform-origin:120px 153px }
        /* Dust in the lamp's light: rises slowly, drifts aside, fades. */
        @keyframes ill-mote{ 0%{ transform:translate(0,10px); opacity:0 } 18%{ opacity:.85 }
                             70%{ opacity:.55 } 100%{ transform:translate(7px,-34px); opacity:0 } }
        .ill-mote{ animation:ill-mote 12s ease-in-out infinite }
        @keyframes ill-spin{ to{ transform:rotate(360deg) } }
        @keyframes ill-spin-rev{ to{ transform:rotate(-360deg) } }
        @keyframes ill-rise{
          0%  { opacity:0; transform:translateY(6px) scale(.6) }
          25% { opacity:.9 }
          100%{ opacity:0; transform:translateY(-34px) scale(1.15) }
        }
        @keyframes ill-draw{ to{ stroke-dashoffset:0 } }
        @keyframes ill-glow{ 0%,100%{ opacity:.85 } 50%{ opacity:1 } }

        .ill-flame{ transform-origin:120px 152px; animation:ill-flicker 4.4s ease-in-out infinite; }
        .ill-flame-core{ transform-origin:120px 146px; animation:ill-core 1.9s ease-in-out infinite; }
        .ill-aura{ transform-origin:120px 140px; animation:ill-aura 3.4s ease-in-out infinite; }
        .ill-glow{ animation:ill-lit 4.6s ease-in-out infinite; }
        .ill-ring{ transform-origin:120px 112px; }
        .ill-ring-a{ animation:ill-spin 52s linear infinite; }
        .ill-ring-b{ animation:ill-spin-rev 74s linear infinite; }
        .ill-ring-c{ animation:ill-spin 120s linear infinite; }
        .ill-ember{ animation:ill-rise 3.6s ease-out infinite; }
        .ill-ember-2{ animation-delay:.9s; animation-duration:4.2s }
        .ill-ember-3{ animation-delay:1.8s; animation-duration:3.1s }
        .ill-ember-4{ animation-delay:2.6s; animation-duration:4.6s }
        .ill-ember-5{ animation-delay:1.3s; animation-duration:5s }
        .ill-ember-6{ animation-delay:3.2s; animation-duration:3.8s }
        .ill-ember-2, .ill-ember-5{ animation-name:ill-rise-l }
        .ill-ember-3, .ill-ember-6{ animation-name:ill-rise-r }
        .ill-mandala{ color:var(--gold-300); }
        .ill-divider{ color:var(--gold-600); width:120px; height:20px; }

        /* Chart strokes draw themselves in once, when revealed. */
        .in .ill-line-draw{ stroke-dasharray:600; stroke-dashoffset:600; animation:ill-draw 1.6s .2s ease-out forwards; }
        .in .ill-ring-draw{ animation:ill-draw 1.3s .2s ease-out forwards; }

        /* ---- SCROLL REVEAL ----------------------------------------------
           Used sparingly — section headers and cards, not every element. */
        /* ---- SEGMENTED CHROME (mobile header) ---- */
        /* Visually 34px, but every segment still answers to a 44px finger —
           the ::after below extends the hit area past the drawn edge. Sizing
           the control itself at 44px is what made the row feel stuffed; a
           touch target does not have to be a visible box.

           Squircle rather than a full pill: at this size a 100px radius reads
           as a lozenge and fights the round brand mark next to it.

           Glass, because the header behind it is already translucent — a solid
           cream block sat on top of that looked pasted on. */
        .jn-seg{
          display:inline-flex; align-items:stretch; flex:0 0 auto;
          height:34px; box-sizing:border-box; border-radius:11px; overflow:visible;
          background:color-mix(in srgb,var(--cream-50) 62%,transparent);
          border:1px solid color-mix(in srgb,var(--line) 78%,transparent);
          -webkit-backdrop-filter:blur(10px) saturate(1.5);
          backdrop-filter:blur(10px) saturate(1.5);
          box-shadow:inset 0 1px 0 rgba(255,255,255,.5), 0 1px 3px rgba(70,40,20,.07);
        }
        .jn-seg .jn-seg-btn{ min-height:0; height:100% }
        .jn-seg .jn-seg-btn:first-child{ border-radius:10px 0 0 10px }
        .jn-seg .jn-seg-btn:last-child{ border-radius:0 10px 10px 0 }
        .jn-seg-btn{
          position:relative;
          display:inline-flex; align-items:center; justify-content:center; gap:4px;
          background:none; border:0; cursor:pointer; font:inherit;
          padding:0 9px; color:var(--ink-600);
          transition:background .16s, color .16s;
        }
        /* Hit area only — invisible, and it reaches the 44px floor from a 34px
           control. */
        .jn-seg-btn::after{ content:""; position:absolute; left:0; right:0; top:-5px; bottom:-5px }
        .jn-seg-btn:hover{ background:color-mix(in srgb,var(--gold-300) 26%,transparent); color:var(--brand-700) }
        .jn-seg-btn:active{ background:color-mix(in srgb,var(--gold-300) 38%,transparent) }
        .jn-seg-btn:focus-visible{ outline:2px solid var(--gold-500); outline-offset:-2px }
        .jn-seg-icon{ padding:0 8px }
        .jn-seg-label{ font-size:11.5px; font-weight:800; letter-spacing:.02em; line-height:1 }
        .jn-seg-div{ width:1px; background:color-mix(in srgb,var(--line) 70%,transparent);
          flex:0 0 auto; align-self:stretch }

        .jn-pill-short{ display:none }
        @media (max-width:560px){
          .jn-pill-long{ display:none }
          .jn-pill-short{ display:inline }
        }

        .reveal{ opacity:0; transform:translateY(16px); }
        .reveal.in{ opacity:1; transform:none;
          transition:opacity .62s cubic-bezier(.22,.7,.3,1), transform .62s cubic-bezier(.22,.7,.3,1); }
        .reveal-d1.in{ transition-delay:.07s } .reveal-d2.in{ transition-delay:.14s }
        .reveal-d3.in{ transition-delay:.21s } .reveal-d4.in{ transition-delay:.28s }
        @media (prefers-reduced-motion: reduce){
          .reveal{ opacity:1 !important; transform:none !important; }
          /* Everything decorative stops: the button sheen, the lift on hover,
             the arrow nudge, the drawn chart strokes. Nothing that carries
             meaning depends on any of them. */
          .pb-btn::after{ display:none !important; }
          .pb-btn, .pb-card, .pb-btn svg{ transition:none !important; }
          .pb-btn:hover, .pb-card:hover, .pb-btn:active{ transform:none !important; }
          .pb-nav .link::after{ transition:none !important; }
          .in .ill-line-draw, .in .ill-ring-draw{ animation:none !important;
            stroke-dashoffset:0 !important; }
        }

        /* Language / theme pills, shared by every shell. */
        .jn-pill{
          display:inline-flex; align-items:center; justify-content:center; gap:5px;
          min-height:34px; padding:6px 12px; border-radius:999px;
          font-size:12.5px; font-weight:700; line-height:1; white-space:nowrap;
          cursor:pointer; backdrop-filter:blur(8px); font-family:inherit;
        }
        .jn-pill-icon{ padding:6px 10px; min-width:34px; }

        /* Colour-theme picker */
        .jn-pal-wrap{ position:relative; }
        .jn-palettes{
          position:absolute; right:0; top:calc(100% + 8px); z-index:80;
          background:var(--cream-50,#fff); border:1px solid var(--line,#e7dcc4);
          border-radius:14px; padding:8px; min-width:216px;
          box-shadow:0 18px 40px -16px rgba(0,0,0,.32);
        }
        .jn-palettes-t{
          font-size:10.5px; font-weight:800; letter-spacing:.12em; text-transform:uppercase;
          color:var(--ink-400,#8a7a6c); padding:6px 10px 8px;
        }
        .jn-pal{
          display:flex; align-items:center; gap:11px; width:100%; text-align:left;
          background:none; border:0; font-family:inherit; cursor:pointer;
          padding:9px 10px; border-radius:10px; color:var(--ink-900,#241a15);
        }
        .jn-pal:hover{ background:var(--cream-100,#f3ead8); }
        .jn-pal.on{ background:var(--cream-200,#eadfc7); }
        .jn-pal b{ display:block; font-size:13.5px; font-weight:700; line-height:1.2; }
        .jn-pal em{ display:block; font-style:normal; font-size:11.5px; color:var(--ink-400,#8a7a6c); margin-top:2px; }
        .jn-pal-sw{
          width:24px; height:24px; border-radius:50%; flex:0 0 auto;
          border:2.5px solid; box-shadow:0 2px 6px rgba(0,0,0,.18);
        }
        .jn-pal svg{ margin-left:auto; color:var(--brand-700,#631322); }

        /* On a phone the trigger sits inside a narrow dropdown column, so a
           right-anchored menu ran off the left edge.

           Note the trap: the public header carries backdrop-filter, and any
           of transform / filter / backdrop-filter on an ancestor makes THAT
           element the containing block for position:fixed — not the viewport.
           So a "fixed bottom sheet" here resolved against the header and
           landed above the fold. Anchoring left/right instead, under the
           header, is both correct and simpler. */
        @media (max-width:860px){
          /* Dropping the wrapper out of the positioning chain lets the menu
             anchor to the full-width nav panel instead of a 38px button. */
          .jn-pal-wrap{ position:static; }
          .jn-palettes{
            left:12px; right:12px; min-width:0; width:auto;
            border-radius:18px; padding:10px;
          }
          .jn-pal{ padding:12px; }
          .jn-pal-sw{ width:28px; height:28px; }
        }

        /* ================= RESPONSIVE BASELINE =========================
           Applies to every screen, public and authenticated. Written once
           here rather than per-shell, because the failures below were
           identical on all five shells.                                  */

        /* iOS Safari zooms the whole page whenever you focus an input whose
           font-size is under 16px. Every input in this app was 13–14.5px,
           which is why the site "didn't render at proper size" on a phone —
           one tap on any field and the viewport was left zoomed in. 16px is
           the only reliable prevention; desktop keeps the tighter sizing. */
        /* Triggered on pointer, not width: an iPad in landscape is 1024px wide
           and still zooms on focus, so a max-width rule would miss it. */
        @media (pointer: coarse) {
          .jn-root input, .jn-root select, .jn-root textarea,
          .pb-root input, .pb-root select, .pb-root textarea,
          .sd-root input, .sd-root select, .sd-root textarea,
          .ad-root input, .ad-root select, .ad-root textarea,
          .ee-root input, .ee-root select, .ee-root textarea {
            font-size: 16px;
          }
        }

        /* Touch targets. On a touch device the WCAG floor is 44px; the audit
           found controls at 23–38px throughout. Only padding and min-height
           are raised, so nothing re-flows on a mouse-driven screen. */
        @media (pointer: coarse) {
          .jn-root button, .pb-root button, .sd-root button,
          .ad-root button, .ee-root button,
          .jn-root a[role="button"], .pb-root a[role="button"] {
            min-height: 44px;
          }
          .jn-root a, .pb-root a, .sd-root a, .ad-root a, .ee-root a {
            padding-block: 4px;
          }
          .pb-root .pb-nav button.link,
          .pb-root .pb-foot button.flink,
          .sd-root .sd-foot button.flink { min-height: 44px; }
          .jn-pill { min-height: 44px; }
          .jn-pill-icon { min-width: 44px; }
          /* Search boxes wrap a bare input in a styled div; the wrapper is the
             real tap target, so it is the one that has to clear 44px. */
          .sd-root .lb-search, .ad-root .search, .pb-root .pb-search { min-height: 44px; }
          .sd-root .lb-search input, .ad-root .search input { min-height: 40px; }
        }

        /* The student/admin topbar is a non-wrapping flex row carrying a
           hamburger, a title, the bell, the language + theme pills, logout and
           an avatar. Adding the pills made it tight on a phone, so on small
           screens the descriptive sub-line is dropped and the title is allowed
           to shrink rather than shove the controls off-screen. */
        @media (max-width: 620px) {
          .sd-root .topbar, .ad-root .topbar { padding-inline: 14px; gap: 8px; }
          .sd-root .topbar .sub, .ad-root .topbar .sub { display: none; }
          .sd-root .topbar h1, .ad-root .topbar h1 {
            font-size: 17px; min-width: 0;
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
          }
          .ad-root .tb-admin-name, .ad-root .tb-admin-role { display: none; }
          .sd-root .tb-right, .ad-root .tb-right { gap: 6px; flex: 0 0 auto; }
          .sd-root .jn-pill-label, .ad-root .jn-pill-label { display: none; }
          .sd-root .jn-pill, .ad-root .jn-pill { padding-inline: 10px; }
        }

        /* A flex item defaults to min-width:auto, which means it refuses to
           shrink below its content. Setting min-width:0 down the topbar's left
           branch is what actually lets a long page title ellipsis instead of
           shoving the whole right-hand cluster off the screen — the h1 alone
           was not enough, because its two ancestors were still unshrinkable. */
        .sd-root .topbar > *, .ad-root .topbar > *,
        .sd-root .topbar > * > *, .ad-root .topbar > * > * { min-width: 0; }
        .sd-root .topbar .tb-right, .ad-root .topbar .tb-right { flex: 0 0 auto; }
        .sd-root .topbar h1, .ad-root .topbar h1 {
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }

        /* Grid blowout guard.
           grid-template-columns:1fr is really minmax(auto, 1fr), and auto
           resolves to min-content. A child with white-space:nowrap therefore
           forces its whole track to the width of the un-wrapped string — the
           admin dashboard's single column computed to 1286px on a 375px screen
           because one "Recently added" question title was nowrap + ellipsis.
           min-width:0 on the children is what lets the track shrink and the
           ellipsis do its job. Same root cause as the topbar above. */
        :where(.pb-root, .sd-root, .ad-root, .ee-root, .jn-root)
        :where(.cols, .stats, .grid2, .grid2b, .test-grid, .mat-grid, .sw-grid,
               .ach-grid, .field-row, .pb-grid, .pb-feat, .pb-detail, .res-grid,
               .foot-grid, .bd-row, .lb-row, .toggle-row, .prof-head,
               .exam-body, .res-grid, .picked-q, .picker-item) > * {
          min-width: 0;
        }

        /* Long unbroken strings — an email, a URL, a Devanagari compound —
           were the one thing that could still push a card past the viewport.
           :where() keeps specificity at zero so no existing rule is
           disturbed. */
        :where(.jn-root, .pb-root, .sd-root, .ad-root, .ee-root)
        :where(p, h1, h2, h3, h4, h5, li, td, th, span, div, a, label) {
          overflow-wrap: anywhere;
        }

        /* Media never outgrows its column. */
        :where(.jn-root, .pb-root, .sd-root, .ad-root, .ee-root)
        :where(img, svg, video, canvas, iframe) { max-width: 100%; }

        /* Stop iOS inflating text in landscape. */
        html { -webkit-text-size-adjust: 100%; }

        /* Respect notches and home indicators. Each selector keeps its own
           horizontal padding as the floor, so nothing shifts on a device
           without insets. */
        @supports (padding: max(0px)) {
          .pb-head-in, .pb-sec, .pb-foot-bottom {
            padding-left: max(22px, env(safe-area-inset-left));
            padding-right: max(22px, env(safe-area-inset-right));
          }
          /* .pb-foot-in belonged in the list above until it was measured. The
             others each carry their own horizontal padding, so max() only
             ever preserves it. This one has none -- it is a bare grid whose
             two children do the padding -- so max() was not protecting a
             floor, it was inventing 22px that the design never had, on top of
             the 22px its children already apply. On a 375px phone that put
             88px of a 375px screen into margins and squeezed the footer's
             link columns to 122px, which is why "Previous year papers" could
             not fit on one line. Invisible on desktop, where the card is
             capped at 1180px and 22px is a rounding error.

             It still needs the inset itself, for a notched phone held
             sideways -- but as the inset, with no floor under it. */
          .pb-foot-in {
            padding-left: env(safe-area-inset-left);
            padding-right: env(safe-area-inset-right);
          }
          .sd-root .content, .ad-root .content, .sd-foot {
            padding-left: max(26px, env(safe-area-inset-left));
            padding-right: max(26px, env(safe-area-inset-right));
          }
          .sd-root, .ad-root, .ee-root, .pb-root {
            padding-bottom: env(safe-area-inset-bottom);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: .001ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .001ms !important;
            scroll-behavior: auto !important;
          }
        }
      `;
      document.head.appendChild(s);
    }
  }, []);
}

const STR = {
  brand: { en: "JUNOONIAS", hi: "जुनूनIAS" },
  tagline: { en: "An Academy of Inner Fire", hi: "अंतर्ज्वाला की अकादमी" },
  shloka_en: { en: "Lead me from darkness, unto light.", hi: "मुझे अंधकार से प्रकाश की ओर ले चलो।" },
  intro_sub: { en: "Your complete preparation platform for the civil services.", hi: "सिविल सेवा की तैयारी का आपका पूरा प्लेटफ़ॉर्म।" },
  feat_tests: { en: "Real exam-style mock tests", hi: "असली परीक्षा जैसे मॉक टेस्ट" },
  feat_analytics: { en: "Deep performance analytics", hi: "गहराई से प्रदर्शन विश्लेषण" },
  feat_rank: { en: "Rank, percentile & leaderboard", hi: "रैंक, पर्सेंटाइल और लीडरबोर्ड" },
  feat_material: { en: "Expert study material", hi: "विशेषज्ञों की अध्ययन सामग्री" },
  welcome_back: { en: "Welcome back", hi: "फिर से स्वागत है" },
  signin_sub: { en: "Sign in to continue your preparation", hi: "तैयारी जारी रखने के लिए साइन इन करें" },
  create_acc: { en: "Create your account", hi: "अपना खाता बनाएँ" },
  create_sub: { en: "Begin your journey today — it's free", hi: "आज ही अपनी यात्रा शुरू करें — निःशुल्क" },
  phone_login: { en: "Login with phone", hi: "फ़ोन से लॉगिन" },
  phone_sub: { en: "We'll send a one-time code to your phone", hi: "हम आपके फ़ोन पर एक OTP भेजेंगे" },
  verify_otp: { en: "Verify OTP", hi: "OTP सत्यापित करें" },
  tab_signin: { en: "Sign In", hi: "साइन इन" },
  tab_signup: { en: "Sign Up", hi: "साइन अप" },
  full_name: { en: "Full name", hi: "पूरा नाम" },
  email_addr: { en: "Email address", hi: "ईमेल पता" },
  password: { en: "Password", hi: "पासवर्ड" },
  min8: { en: "Minimum 8 characters", hi: "कम से कम 8 अक्षर" },
  pwd_hint: { en: "At least 8 characters, including a number or symbol.", hi: "कम से कम 8 अक्षर, जिनमें एक अंक या चिह्न हो।" },
  phone_no: { en: "Phone number", hi: "फ़ोन नंबर" },
  phone_hint: { en: "+91 is added automatically if omitted.", hi: "यदि न लिखें तो +91 स्वतः जुड़ जाएगा।" },
  otp_code: { en: "6-digit code", hi: "6-अंकों का कोड" },
  btn_signin: { en: "Sign in", hi: "साइन इन करें" },
  btn_create: { en: "Create account", hi: "खाता बनाएँ" },
  btn_send_otp: { en: "Send OTP", hi: "OTP भेजें" },
  btn_verify: { en: "Verify & Login", hi: "सत्यापित करें और लॉगिन" },
  or: { en: "or", hi: "या" },
  google: { en: "Continue with Google", hi: "Google से जारी रखें" },
  use_phone: { en: "Login with phone OTP", hi: "फ़ोन OTP से लॉगिन करें" },
  use_email: { en: "Back to email login", hi: "ईमेल लॉगिन पर वापस" },
  resend: { en: "Resend code", hi: "कोड पुनः भेजें" },
  admin_console: { en: "Admin console", hi: "एडमिन कंसोल" },
  please_wait: { en: "Please wait…", hi: "कृपया प्रतीक्षा करें…" },
  contact_us: { en: "Contact us", hi: "संपर्क करें" },
  need_help: { en: "Need help?", hi: "मदद चाहिए?" },
  help_sub: { en: "Our team usually replies within a few hours.", hi: "हमारी टीम आमतौर पर कुछ घंटों में जवाब दे देती है।" },
  close: { en: "Close", hi: "बंद करें" },
  // validation / auth messages
  err_email_req: { en: "Please enter your email.", hi: "कृपया अपना ईमेल भरिए।" },
  err_pwd_req: { en: "Please enter your password.", hi: "कृपया अपना पासवर्ड भरिए।" },
  err_name_req: { en: "Please enter your name.", hi: "कृपया अपना नाम भरिए।" },
  err_pwd_short: { en: "Password must be at least 8 characters.", hi: "पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।" },
  err_phone: { en: "Please enter a valid phone number.", hi: "कृपया सही फ़ोन नंबर भरिए।" },
  err_otp: { en: "Please enter a valid code.", hi: "कृपया सही कोड भरिए।" },
  err_bad_login: { en: "Email or password is incorrect.", hi: "ईमेल या पासवर्ड ग़लत है।" },
  err_bad_otp: { en: "The code is invalid or has expired.", hi: "कोड ग़लत है या उसकी मियाद ख़त्म हो गई।" },
  ok_acc_created: { en: "Account created! Please sign in.", hi: "खाता बन गया! कृपया साइन इन करें।" },
  ok_otp_sent: { en: "Code sent to", hi: "कोड भेजा गया" },
  // ----- join / paywall -----
  join_hi: { en: "Hello", hi: "नमस्ते" },
  join_title: { en: "One step left to begin", hi: "शुरू करने के लिए बस एक कदम" },
  join_sub: { en: "Unlock the full test series and start preparing today.", hi: "पूरी टेस्ट सीरीज़ अनलॉक करें और आज ही तैयारी शुरू करें।" },
  plan_name: { en: "Prelims Test Series 2026", hi: "प्रीलिम्स टेस्ट सीरीज़ 2026" },
  plan_tests: { en: "30 full-length mock tests", hi: "30 फ़ुल-लेंथ मॉक टेस्ट" },
  plan_analytics: { en: "Detailed performance analytics", hi: "विस्तृत प्रदर्शन विश्लेषण" },
  plan_solutions: { en: "Solutions & explanations for every question", hi: "हर प्रश्न का हल और व्याख्या" },
  plan_rank: { en: "All-India rank & percentile", hi: "अखिल भारतीय रैंक और पर्सेंटाइल" },
  plan_validity: { en: "Valid till the 2026 exam", hi: "2026 परीक्षा तक मान्य" },
  plan_best: { en: "BEST VALUE", hi: "सबसे फ़ायदेमंद" },
  pay_join: { en: "Pay & Join now", hi: "भुगतान करें और जुड़ें" },
  secure_pay: { en: "Secure payment via Razorpay · UPI, cards, netbanking", hi: "Razorpay से सुरक्षित भुगतान · UPI, कार्ड, नेटबैंकिंग" },
  already_enrolled: { en: "Checking your access…", hi: "आपका एक्सेस जाँच रहे हैं…" },
  pay_failed: { en: "Payment could not be started. Please try again.", hi: "भुगतान शुरू नहीं हो सका। कृपया दोबारा कोशिश कीजिए।" },
  pay_processing: { en: "Confirming your payment…", hi: "आपके भुगतान की पुष्टि हो रही है…" },
  logout: { en: "Log out", hi: "लॉग आउट" },
  one_time: { en: "one-time", hi: "एकमुश्त" },
};

/* Additional copy added for the market build. */
Object.assign(STR, {
  forgot_pwd:      { en: "Forgot password?", hi: "पासवर्ड भूल गए?" },
  reset_title:     { en: "Reset your password", hi: "अपना पासवर्ड रीसेट करें" },
  reset_sub:       { en: "We'll email you a secure link to set a new password.", hi: "हम आपको नया पासवर्ड बनाने के लिए एक सुरक्षित लिंक ईमेल करेंगे।" },
  btn_send_reset:  { en: "Send reset link", hi: "रीसेट लिंक भेजें" },
  ok_reset_sent:   { en: "Check your inbox for the reset link.", hi: "रीसेट लिंक के लिए अपना इनबॉक्स देखें।" },
  ok_check_email:  { en: "Almost there — confirm your email to activate the account.", hi: "बस थोड़ा और — खाता सक्रिय करने के लिए अपना ईमेल सत्यापित करें।" },
  err_pwd_weak:    { en: "Add a number or a symbol to make this password stronger.", hi: "इस पासवर्ड को मज़बूत बनाने के लिए एक अंक या चिह्न जोड़ें।" },
  err_rate:        { en: "Too many attempts. Please wait a minute and try again.", hi: "बहुत ज़्यादा कोशिशें। एक मिनट रुककर दोबारा कोशिश कीजिए।" },
  err_network:     { en: "Network problem. Check your connection and try again.", hi: "नेटवर्क में दिक़्क़त। कनेक्शन जाँचिए और दोबारा कोशिश कीजिए।" },
  agree_terms:     { en: "By continuing you agree to our Terms and Privacy Policy.", hi: "जारी रखकर आप हमारी शर्तों और गोपनीयता नीति से सहमत होते हैं।" },
  pay_success:     { en: "Payment confirmed. Welcome to JUNOONIAS! 🪔", hi: "भुगतान की पुष्टि हुई। JUNOONIAS में आपका स्वागत है! 🪔" },
  pay_pending:     { en: "Payment received — activating your access. This can take a few seconds.", hi: "भुगतान मिल गया — आपका एक्सेस चालू हो रहा है। कुछ पल लग सकते हैं।" },
  loading:         { en: "Loading…", hi: "लोड हो रहा है…" },
  retry:           { en: "Try again", hi: "दोबारा कोशिश करें" },
  refund_note:     { en: "7-day refund if you're not satisfied.", hi: "संतुष्ट न हों तो 7 दिन में रिफ़ंड।" },
});


/* ---------------------------------------------------------------------------
 * Public storefront + student shell.
 *
 * The language toggle shipped working, but only the login and checkout screens
 * were ever translated — every page a Hindi-medium student actually reads was
 * English, so flipping the switch appeared to do nothing. These are the strings
 * that were missing.
 *
 * Written as a Hindi-medium aspirant reads, not as a dictionary translates:
 * ordinary words where they exist, and the English term in Devanagari where
 * that is genuinely what people say (टेस्ट सीरीज़, रैंक, सिलेबस).
 * ------------------------------------------------------------------------ */
Object.assign(STR, {
  /* --- header / nav --- */
  nav_tests:      { en: "Test Series", hi: "टेस्ट सीरीज़" },
  nav_syllabus:   { en: "Syllabus", hi: "सिलेबस" },
  nav_free:       { en: "Free Resources", hi: "निःशुल्क संसाधन" },
  nav_faq:        { en: "FAQ", hi: "सामान्य प्रश्न" },
  nav_pyq:        { en: "PYQ Practice", hi: "PYQ अभ्यास" },
  nav_dashboard:  { en: "Dashboard", hi: "डैशबोर्ड" },
  nav_login:      { en: "Log in", hi: "लॉगिन" },
  nav_start:      { en: "Get started", hi: "शुरू करें" },
  nav_colour:     { en: "Colour theme", hi: "रंग थीम" },
  foot_follow:    { en: "Follow us", hi: "हमें फ़ॉलो करें" },
  nav_colour_change: { en: "Change colour theme", hi: "रंग थीम बदलें" },
  back_home:      { en: "Back to home", hi: "होम पर वापस" },
  free_no_login:  { en: "Free · no login needed", hi: "निःशुल्क · लॉगिन ज़रूरी नहीं" },

  /* --- hero --- */
  hero_eyebrow:   { en: "Real pattern. Real competition. Real progress.",
                    hi: "असली पैटर्न। असली मुक़ाबला। असली प्रगति।" },
  hero_lede_a:    { en: "We don\u2019t just hand you papers.", hi: "हम सिर्फ़ पेपर नहीं थमाते।" },
  hero_lede_b1:   { en: "We show you the ", hi: "हम आपको दिखाते हैं " },
  hero_lede_bh:   { en: "real exam", hi: "असली परीक्षा" },
  hero_lede_b2:   { en: " pattern.", hi: " का पैटर्न।" },
  hero_lede_c:    { en: "Find your weak topics, measure your accuracy, and see where you stand against everyone who sat the same paper.",
                    hi: "अपने कमज़ोर टॉपिक पहचानिए, अपनी सटीकता नापिए, और देखिए कि उसी पेपर को देने वाले सबके बीच आप कहाँ हैं।" },
  /* [[ ]] marks the words the hero underlines in gold. */
  hero_lede_d:    { en: "Every serious aspirant deserves a [[fair measure]] of their preparation.", hi: "हर गंभीर अभ्यर्थी अपनी तैयारी के [[सही आकलन]] का हक़दार है।" },
  hero_h1_a:      { en: "Lead your prep", hi: "अपनी तैयारी को ले चलिए" },
  hero_h1_b:      { en: "from darkness, unto light.", hi: "अंधकार से प्रकाश की ओर।" },
  hero_lede:      { en: "Papers on the real pattern. Analysis that names your weak topics. And a rank measured against everyone who sat the same paper — not invented.",
                    hi: "असली पैटर्न पर पेपर। ऐसा विश्लेषण जो आपके कमज़ोर टॉपिक का नाम बताए। और रैंक जो उसी पेपर को देने वाले हर अभ्यर्थी के सामने नापी जाती है — गढ़ी नहीं।" },
  cta_explore:    { en: "Explore test series", hi: "टेस्ट सीरीज़ देखें" },
  cta_browse_free:{ en: "Browse free resources", hi: "निःशुल्क संसाधन देखें" },
  /* Six things the test series actually is, in the hero strip. Titles kept
     short so they hold one line in a phone's two-column grid; the sub-lines
     show on the wider layouts. */
  tick_pattern:   { en: "Real exam pattern", hi: "असली परीक्षा पैटर्न" },
  tick_pattern_s: { en: "Same sections, same negative marking.", hi: "वही सेक्शन, वही नेगेटिव मार्किंग।" },
  tick_gsca:      { en: "GS + CA, synced", hi: "GS + CA, एक साथ" },
  tick_gsca_s:    { en: "Current affairs woven into every paper.", hi: "हर पेपर में करेंट अफेयर्स घुला हुआ।" },
  tick_csat:      { en: "CSAT integrated", hi: "CSAT भी शामिल" },
  tick_csat_s:    { en: "Paper II practised alongside, not after.", hi: "पेपर II साथ-साथ, बाद में नहीं।" },
  tick_pyq:       { en: "PYQ-driven", hi: "PYQ पर आधारित" },
  tick_pyq_s:     { en: "Modelled on what the exam actually asked.", hi: "जो परीक्षा में सच में पूछा गया, उसी पर बना।" },
  tick_rank:      { en: "All-India rank", hi: "अखिल भारतीय रैंक" },
  tick_rank_s:    { en: "Percentile against everyone who sat it.", hi: "उसी पेपर को देने वालों के बीच पर्सेंटाइल।" },
  tick_secure:    { en: "Authenticated & secure", hi: "प्रमाणित और सुरक्षित" },
  tick_secure_s:  { en: "Genuine results, protected payments.", hi: "असली नतीजे, सुरक्षित भुगतान।" },

  /* --- claim strip --- */
  /* A marketing beat between the hero and the catalogue -- one hook, one line
     -- instead of four small feature columns that echoed the hero's ticks and
     the catalogue heading. Rehearsal ties to the site's own line elsewhere:
     "a mock is not the exam, it is the rehearsal". The accent word carries an
     <em>, so it takes gold on cream the way the section headings do. */
  /* A rotating marketing beat between the hero and the catalogue -- three
     quotes on the same swipe as the coupon/refer carousel. Each has an <em>
     accent that takes gold on cream the way the section headings do; in Hindi
     the hook takes the Rozha One display face, where a literal English tagline
     would have drifted. Three pillars, one each: realism, an honest rank, the
     report that follows. */
  band1_a:  { en: "The exam rewards ", hi: "परीक्षा उम्मीद नहीं, " },
  band1_em: { en: "rehearsal", hi: "अभ्यास" },
  band1_b:  { en: ", not hope.", hi: " को इनाम देती है।" },
  band1_l:  { en: "So every test is a full dress rehearsal — the real pattern, the real clock, and a report that names exactly where your marks went.",
              hi: "इसलिए यहाँ हर टेस्ट पूरी रिहर्सल है — वही पैटर्न, वही घड़ी, और एक रिपोर्ट जो बताए कि आपके अंक ठीक कहाँ गए।" },
  band2_a:  { en: "Not the brilliant. The ", hi: "तेज़ दिमाग़ नहीं, " },
  band2_em: { en: "relentless", hi: "डटे रहने वाला" },
  band2_b:  { en: ".", hi: " जीतता है।" },
  band2_l:  { en: "The rank goes to whoever kept coming back to the desk — one real test, one honest review, again tomorrow.",
              hi: "रैंक उसी की होती है जो रोज़ मेज़ पर लौटता रहा — एक असली टेस्ट, एक ईमानदार समीक्षा, और कल फिर वही।" },
  band3_a:  { en: "Marks tell you where. The report tells you ", hi: "अंक बताते हैं कहाँ। रिपोर्ट बताती है " },
  band3_em: { en: "why", hi: "क्यों" },
  band3_b:  { en: ".", hi: "।" },
  band3_l:  { en: "Which topics leaked marks, which questions ate your clock, and exactly which book to open tonight.",
              hi: "किन टॉपिक में अंक गए, किन सवालों ने घड़ी खा ली, और आज रात कौन-सी किताब खोलनी है।" },
  band4_a:  { en: "Big scores aren't a spark. They're a ", hi: "बड़े नंबर चमक से नहीं, " },
  band4_em: { en: "habit", hi: "आदत" },
  band4_b:  { en: ".", hi: " से बनते हैं।" },
  band4_l:  { en: "Built one ordinary evening at a time — a paper, its honest report, and a reason to sit down again tomorrow.",
              hi: "एक-एक मामूली शाम से — एक पेपर, उसकी ईमानदार रिपोर्ट, और कल फिर बैठने की एक वजह।" },

  /* --- catalogue --- */
  cat_h2:    { en: "One exam. One price. Nothing extra.", hi: "एक परीक्षा। एक क़ीमत। कुछ भी अतिरिक्त नहीं।" },
  tab_all:   { en: "All exams", hi: "सभी परीक्षाएँ" },
  /* --- mains (public site) --- */
  pm_eyebrow:   { en: "UPSC Mains · Essay", hi: "UPSC मेन्स · निबंध" },
  pm_h2_a:      { en: "Two essays. Three hours.", hi: "दो निबंध। तीन घंटे।" },
  pm_h2_em:     { en: "250 marks.", hi: "250 अंक।" },
  pm_sub:       { en: "No syllabus, no single right answer, and 250 marks riding on it. Read how toppers wrote every topic UPSC has set since {y1}, then write yours.",
                  hi: "न कोई सिलेबस, न कोई एक सही उत्तर, और दाँव पर 250 अंक। {y1} से UPSC के हर विषय पर पढ़िए टॉपर्स ने कैसे लिखा, फिर अपना लिखिए।" },
  pm_st_topics: { en: "Essay topics", hi: "निबंध विषय" },
  pm_st_copies: { en: "Topper copies", hi: "टॉपर कॉपियाँ" },
  pm_st_wiki:   { en: "Quotes, stories & data", hi: "उद्धरण, कहानियाँ, आँकड़े" },
  pm_st_words:  { en: "Words by toppers", hi: "टॉपर्स के लिखे शब्द" },
  pm_st_args:   { en: "Model arguments", hi: "आदर्श तर्क" },
  pm_st_ends:   { en: "Openings & endings", hi: "शुरुआत और समापन" },
  pm_lakh:      { en: " lakh+", hi: " लाख+" },
  pm_home_eyebrow:{ en: "UPSC Mains · Essay + GS I to IV", hi: "UPSC मेन्स · निबंध + GS I से IV" },
  pm_home_h_a:  { en: "Think like a topper.", hi: "टॉपर की तरह सोचिए।" },
  pm_home_h_em: { en: "Write like a ranker.", hi: "रैंकर की तरह लिखिए।" },
  pm_home_sub2: { en: "See exactly how: [[{a} essays and answers from {t} toppers' exam-hall copies]], matched to {q} Mains questions, each with a guide to write your own.",
                  hi: "देखिए कैसे: [[{t} टॉपर्स की परीक्षा-हॉल कॉपियों से {a} निबंध और उत्तर]], {q} मेन्स प्रश्नों से जुड़े, हर एक के साथ अपना उत्तर लिखने की गाइड।" },
  pm_st_toppers:{ en: "Toppers", hi: "टॉपर्स" },
  pm_st_hall:   { en: "Exam-hall copies", hi: "परीक्षा-हॉल कॉपियाँ" },
  pm_st_answers:{ en: "Essays & answers", hi: "निबंध और उत्तर" },
  pm_st_guided: { en: "Writing guides", hi: "लेखन गाइड" },
  pm_st_cards:  { en: "Quotes, facts & data", hi: "उद्धरण, तथ्य, आँकड़े" },
  pm_home_sub:  { en: "Real exam-hall copies from {t} toppers, a writing guide for every essay topic UPSC has set since {y1}, and every GS question with toppers' answers and a guide. Built from what toppers actually wrote, not from guesswork.",
                  hi: "{t} टॉपर्स की परीक्षा हॉल की असली कॉपियाँ, {y1} से UPSC के हर निबंध विषय की लेखन गाइड, और हर GS प्रश्न टॉपर्स के उत्तरों व गाइड के साथ। अंदाज़ों से नहीं, टॉपर्स ने जो सच में लिखा उससे बना।" },
  pm_home_sub0: { en: "Every essay topic UPSC has set since {y1}, filed by theme and by year, and every GS question with its guide.",
                  hi: "{y1} से UPSC का हर निबंध विषय, थीम और साल के हिसाब से, और हर GS प्रश्न उसकी गाइड के साथ।" },
  pm_st_themes: { en: "Themes", hi: "थीम" },
  pm_st_years:  { en: "Years of papers", hi: "वर्षों के पेपर" },
  pm_cc_e_sub:  { en: "Essay paper · 250 marks", hi: "निबंध पेपर · 250 अंक" },
  pm_cc_e_t:    { en: "The Essay", hi: "निबंध" },
  pm_cc_e3:     { en: "The spine, the sides, the arguments, the opening and the close", hi: "रीढ़, पक्ष, तर्क, शुरुआत और समापन" },
  pm_cc_e5:     { en: "Every topic filed under the themes it belongs to", hi: "हर विषय अपनी थीम के साथ" },
  pm_cc_g_sub:  { en: "Four papers · 1,000 marks", hi: "चार पेपर · 1,000 अंक" },
  pm_cc_g_t:    { en: "General Studies", hi: "सामान्य अध्ययन" },
  pm_cc_g_badge:{ en: "Free while we build", hi: "बनने तक मुफ़्त" },
  pm_cc_g_open: { en: "Open General Studies", hi: "सामान्य अध्ययन खोलें" },
  pm_gs_free:   { en: "Free", hi: "मुफ़्त" },
  pm_gs_free_s: { en: "For every signed-in student while we build it", hi: "बनने तक हर लॉग-इन छात्र के लिए" },
  pm_gs_badge_free7:{ en: "7 copies + 7 guides free", hi: "7 कॉपियाँ + 7 गाइड मुफ़्त" },
  pm_gs_owned_open:{ en: "You own this · Open GS", hi: "यह आपके पास है · GS खोलें" },
  pm_gs_offer_days:{ en: "Full GS I to IV access for {d} days", hi: "{d} दिन तक GS I से IV का पूरा एक्सेस" },
  pm_gs_combo_in:  { en: "Essay and GS I to IV together", hi: "निबंध और GS I से IV एक साथ" },
  pm_gs_try_free:  { en: "Try 7 free", hi: "7 मुफ़्त देखें" },
  pm_gs_combo_t:   { en: "Essay + GS together", hi: "निबंध + GS एक साथ" },
  pm_gs_combo_go:  { en: "Get both", hi: "दोनों लें" },
  pm_cb_sub:       { en: "Essay + GS · 1,250 marks", hi: "निबंध + GS · 1,250 अंक" },
  pm_cb_t:         { en: "Essay + GS", hi: "निबंध + GS" },
  pm_cb_badge:     { en: "Best value · save {s}", hi: "सबसे किफ़ायती · {s} बचत" },
  pm_cb_badge0:    { en: "Best value", hi: "सबसे किफ़ायती" },
  pm_cb_e_l:       { en: "The Essay", hi: "निबंध" },
  pm_cb_e_t:       { en: "Every essay topic, toppers' copies, guides and the Essay Wiki", hi: "हर निबंध विषय, टॉपर्स की कॉपियाँ, गाइड और निबंध विकी" },
  pm_cb_g_l:       { en: "GS I to IV", hi: "GS I से IV" },
  pm_cb_g_t:       { en: "Every GS question since 2016, toppers' copies, guides and the Fact Bank", hi: "2016 से हर GS प्रश्न, टॉपर्स की कॉपियाँ, गाइड और तथ्य कोश" },
  pm_cb_s_l:       { en: "One plan for both", hi: "दोनों के लिए एक प्लान" },
  pm_cb_s_t:       { en: "Save {s}: {a} if bought one by one", hi: "{s} की बचत: अलग-अलग लेने पर {a}" },
  pm_cb_s_t0:      { en: "The Essay and all four GS papers, one login, one price", hi: "निबंध और चारों GS पेपर, एक लॉगिन, एक कीमत" },
  pm_cb_d_l:       { en: "{d} days", hi: "{d} दिन" },
  pm_cb_d_t:       { en: "Full Essay and GS access from the day you join", hi: "जुड़ने के दिन से निबंध और GS का पूरा एक्सेस" },
  pm_cb_offer_in:  { en: "Essay and GS I to IV together for {d} days", hi: "{d} दिन तक निबंध और GS I से IV एक साथ" },
  pm_cb_offer_apart: { en: "{a} if bought one by one · {d} days", hi: "अलग-अलग लेने पर {a} · {d} दिन" },
  pm_cb_foot:      { en: "Get the Essay and GS together", hi: "निबंध और GS एक साथ लें" },
  pm_cb_open:      { en: "Open General Studies", hi: "सामान्य अध्ययन खोलें" },
  pm_cb_owned:     { en: "You own this · Open GS", hi: "यह आपके पास है · GS खोलें" },
  pm_es_badge_free7:{ en: "7 copies + 7 guides free", hi: "7 कॉपियाँ + 7 गाइड मुफ़्त" },
  gpg_look:      { en: "Look inside General Studies", hi: "सामान्य अध्ययन के अंदर देखें" },
  gpg_eyebrow:   { en: "UPSC Mains · General Studies", hi: "UPSC मेन्स · सामान्य अध्ययन" },
  gpg_h_a:       { en: "Four papers. 1,000 marks.", hi: "चार पेपर। 1,000 अंक।" },
  gpg_h_em:      { en: "Every question, worked out.", hi: "हर प्रश्न, हल के साथ।" },
  gpg_sub:       { en: "All {n} questions UPSC has set in GS I to IV from {y1} to {y2}, answers from {t} toppers, and a guide for every question, filed by syllabus topic and by year.",
                   hi: "{y1} से {y2} तक GS I से IV में UPSC के सभी {n} प्रश्न, {t} टॉपर्स के उत्तर, और हर प्रश्न की गाइड, सिलेबस टॉपिक और साल के हिसाब से।" },
  gpg_sub0:      { en: "All {n} questions UPSC has set in GS I to IV from {y1} to {y2}, filed by syllabus topic and by year.",
                   hi: "{y1} से {y2} तक GS I से IV में UPSC के सभी {n} प्रश्न, सिलेबस टॉपिक और साल के हिसाब से।" },
  gpg_st_q:      { en: "GS questions", hi: "GS प्रश्न" },
  gpg_st_a:      { en: "Topper answers", hi: "टॉपर उत्तर" },
  gpg_st_g:      { en: "Answer guides", hi: "उत्तर गाइड" },
  gpg_st_f:      { en: "Fact cards", hi: "तथ्य कार्ड" },
  gpg_st_c:      { en: "Case studies", hi: "केस स्टडी" },
  gpg_jump_free: { en: "How 7 free works", hi: "7 मुफ़्त कैसे" },
  gpg_jump_all:  { en: "All questions", hi: "सभी प्रश्न" },
  gpg_in_eyebrow:{ en: "What a GS question opens onto", hi: "एक GS प्रश्न में क्या मिलता है" },
  gpg_in_h:      { en: "Answers, a guide, facts and case studies", hi: "उत्तर, गाइड, तथ्य और केस स्टडी" },
  gpg_an_t:      { en: "Topper answers", hi: "टॉपर उत्तर" },
  gpg_an_d:      { en: "{a} answers from {t} toppers, read from {c} exam-hall copies and filed under the syllabus topic they answer.",
                   hi: "{t} टॉपर्स के {a} उत्तर, {c} परीक्षा हॉल कॉपियों से, उसी सिलेबस टॉपिक के अंतर्गत जिसका वे उत्तर देते हैं।" },
  gpg_an_note:   { en: "Open a question and its topic's topper answers sit right under it, page by page.", hi: "कोई प्रश्न खोलिए, उसके टॉपिक के टॉपर उत्तर ठीक नीचे, पन्ना-दर-पन्ना।" },
  gpg_lw_t:      { en: "Learn to Write guides", hi: "लर्न टू राइट गाइड" },
  gpg_lw_d:      { en: "A guide for each of the {g} questions: what it asks, ways to open, the body as headings and points, value-adds, the way forward and the close.",
                   hi: "सभी {g} प्रश्नों की गाइड: प्रश्न क्या माँगता है, शुरुआत के तरीके, शीर्षकों और बिंदुओं में मुख्य भाग, वैल्यू-ऐड, आगे की राह और समापन।" },
  gpg_lw_sample: { en: "Sample · GS {p} · {y}", hi: "नमूना · GS {p} · {y}" },
  gpg_lw_opens:  { en: "Opens with", hi: "शुरुआत" },
  gpg_lw_more:   { en: "+ {v} value-adds, the way forward and the close", hi: "+ {v} वैल्यू-ऐड, आगे की राह और समापन" },
  gpg_fb_t:      { en: "Fact Bank", hi: "तथ्य कोश" },
  gpg_fb_d:      { en: "{n} cards of judgments, schemes, reports, data and examples, matched to the questions they strengthen.",
                   hi: "न्यायिक निर्णयों, योजनाओं, रिपोर्टों, आँकड़ों और उदाहरणों के {n} कार्ड, उन प्रश्नों से जुड़े जिन्हें वे मज़बूत करते हैं।" },
  gpg_fb_pick:   { en: "From the Fact Bank · {k}", hi: "तथ्य कोश से · {k}" },
  gpg_cs_t:      { en: "GS IV case studies", hi: "GS IV केस स्टडी" },
  gpg_cs_d:      { en: "{n} case studies worked out: the facts, the people affected, the ethical issues, the options weighed and a course of action.",
                   hi: "{n} केस स्टडी हल के साथ: तथ्य, प्रभावित लोग, नैतिक मुद्दे, विकल्पों का मूल्यांकन और कार्यवाही।" },
  gpg_cs_sample: { en: "Sample case study · {y}", hi: "नमूना केस स्टडी · {y}" },
  gpg_cs_issues: { en: "Ethical issues", hi: "नैतिक मुद्दे" },
  gpg_cs_more:   { en: "{s} stakeholders · {o} options weighed · a course of action", hi: "{s} हितधारक · {o} विकल्प · कार्यवाही" },
  gpg_lock:      { en: "Opens with the GS plan · 7 copies and 7 guides free", hi: "GS प्लान के साथ खुलता है · 7 कॉपियाँ और 7 गाइड मुफ़्त" },
  gpg_lock_open: { en: "Free for every signed-in student while we build", hi: "बनने तक हर लॉग-इन छात्र के लिए मुफ़्त" },
  gpg_fr_eyebrow:{ en: "Try before you pay", hi: "पैसे देने से पहले आज़माइए" },
  gpg_fr_h_a:    { en: "Seven copies. Seven guides.", hi: "सात कॉपियाँ। सात गाइड।" },
  gpg_fr_h_em:   { en: "Your pick.", hi: "आपकी पसंद।" },
  gpg_fr_s:      { en: "No sample chosen for you: open the questions you care about and judge for yourself.", hi: "कोई तय नमूना नहीं: जो प्रश्न आपके लिए मायने रखते हैं वही खोलिए और खुद परखिए।" },
  gpg_fr1_t:     { en: "Sign in free", hi: "मुफ़्त साइन इन" },
  gpg_fr1_d:     { en: "Make a free account. No card, no trial clock.", hi: "मुफ़्त खाता बनाइए। न कार्ड, न ट्रायल की घड़ी।" },
  gpg_fr2_t:     { en: "Pick any 7 of each", hi: "हर एक में से कोई 7 चुनिए" },
  gpg_fr2_d:     { en: "Open any 7 topper copies and any 7 guides you choose. They stay open for you.", hi: "अपनी पसंद की कोई 7 टॉपर कॉपियाँ और कोई 7 गाइड खोलिए। वे आपके लिए खुली रहेंगी।" },
  gpg_fr3_t:     { en: "See every other guide's shape", hi: "बाकी हर गाइड का ढाँचा देखिए" },
  gpg_fr3_d:     { en: "Every other guide shows its question and headings with the text blurred, so you know what the plan opens.", hi: "बाकी हर गाइड में प्रश्न और शीर्षक दिखते हैं, पाठ धुंधला, ताकि पता रहे कि प्लान क्या खोलता है।" },
  gpg_fr_go:     { en: "Start with 7 free", hi: "7 मुफ़्त से शुरू कीजिए" },
  gpg_ex_eyebrow:{ en: "GS · question index", hi: "GS · प्रश्न सूची" },
  gpg_ex_h:      { en: "Browse every question", hi: "हर प्रश्न देखिए" },
  gpg_ex_s:      { en: "Pick a paper, then a syllabus topic or a year. Each question opens with the topper answers filed under it and its guide.",
                   hi: "कोई पेपर चुनिए, फिर सिलेबस टॉपिक या साल। हर प्रश्न उसके टॉपर उत्तरों और गाइड के साथ खुलता है।" },
  gpg_by_topic:  { en: "By topic", hi: "टॉपिक से" },
  gpg_n_q:       { en: "{n} questions", hi: "{n} प्रश्न" },
  gpg_q_one:     { en: "1 question", hi: "1 प्रश्न" },
  gpg_ans:       { en: "{n} topper answers", hi: "{n} टॉपर उत्तर" },
  gpg_ans_one:   { en: "1 topper answer", hi: "1 टॉपर उत्तर" },
  gpg_fin_eyebrow:{ en: "All four GS papers", hi: "चारों GS पेपर" },
  gpg_fin_h_a:   { en: "Write GS answers", hi: "GS उत्तर लिखिए" },
  gpg_fin_h_em:  { en: "the way toppers do.", hi: "टॉपर्स की तरह।" },
  gpg_fin_s:     { en: "{q} questions, {a} topper answers, a guide for every question and {f} fact cards. One place, one price.",
                   hi: "{q} प्रश्न, {a} टॉपर उत्तर, हर प्रश्न की गाइड और {f} तथ्य कार्ड। एक जगह, एक कीमत।" },
  gpg_fin_s0:    { en: "All {q} GS questions UPSC has set, filed by syllabus topic and by year.", hi: "UPSC के सभी {q} GS प्रश्न, सिलेबस टॉपिक और साल के हिसाब से।" },
  gpg_fin_combo: { en: "Or get the Essay with it: Essay + GS for {p}", hi: "या साथ में निबंध भी: निबंध + GS {p} में" },
  cbp_look:      { en: "See what Essay + GS includes", hi: "निबंध + GS में क्या है, देखिए" },
  cbp_eyebrow:   { en: "UPSC Mains · Essay + GS", hi: "UPSC मेन्स · निबंध + GS" },
  cbp_h_a:       { en: "Five papers you write.", hi: "पाँच पेपर जो आप लिखते हैं।" },
  cbp_h_em:      { en: "One plan.", hi: "एक प्लान।" },
  cbp_sub:       { en: "The Essay and all four GS papers together for {d} days: {e} essay topics and {q} GS questions, toppers' copies, a guide for every one, the Essay Wiki and the GS Fact Bank.",
                   hi: "{d} दिन तक निबंध और चारों GS पेपर एक साथ: {e} निबंध विषय और {q} GS प्रश्न, टॉपर्स की कॉपियाँ, हर एक की गाइड, निबंध विकी और GS तथ्य कोश।" },
  cbp_st_e:      { en: "Essay topics", hi: "निबंध विषय" },
  cbp_st_q:      { en: "GS questions", hi: "GS प्रश्न" },
  cbp_st_a:      { en: "Topper essays & answers", hi: "टॉपर निबंध और उत्तर" },
  cbp_st_g:      { en: "Writing guides", hi: "लेखन गाइड" },
  cbp_st_w:      { en: "Wiki & fact cards", hi: "विकी और तथ्य कार्ड" },
  cbp_sv_eyebrow:{ en: "The arithmetic", hi: "हिसाब" },
  cbp_sv_h:      { en: "Both together save you {s}", hi: "दोनों साथ लेने पर {s} की बचत" },
  cbp_sv_h0:     { en: "Both papers, one price", hi: "दोनों पेपर, एक कीमत" },
  cbp_sv_aria:   { en: "Bought one by one {a}; together {c}", hi: "अलग-अलग {a}; साथ में {c}" },
  cbp_sv_apart:  { en: "One by one", hi: "अलग-अलग" },
  cbp_sv_save:   { en: "You save {s}", hi: "आपकी बचत {s}" },
  cbp_cmp_eyebrow:{ en: "Side by side", hi: "आमने-सामने" },
  cbp_cmp_h:     { en: "Which plan opens what", hi: "कौन-सा प्लान क्या खोलता है" },
  cbp_cmp_feat:  { en: "What it opens", hi: "क्या खुलता है" },
  cbp_yes:       { en: "Included", hi: "शामिल" },
  cbp_no:        { en: "Not included", hi: "शामिल नहीं" },
  cbp_r_e1:      { en: "Every essay topic, with toppers' essays", hi: "हर निबंध विषय, टॉपर्स के निबंधों के साथ" },
  cbp_r_e2:      { en: "Essay Learn to Write guides", hi: "निबंध लर्न टू राइट गाइड" },
  cbp_r_e3:      { en: "Essay Wiki: quotes, stories and data", hi: "निबंध विकी: उद्धरण, कहानियाँ, आँकड़े" },
  cbp_r_g1:      { en: "Every GS I to IV question, with topper answers", hi: "GS I से IV का हर प्रश्न, टॉपर उत्तरों के साथ" },
  cbp_r_g2:      { en: "GS answer guides and GS IV case studies", hi: "GS उत्तर गाइड और GS IV केस स्टडी" },
  cbp_r_g3:      { en: "GS Fact Bank", hi: "GS तथ्य कोश" },
  cbp_r_d:       { en: "Access", hi: "एक्सेस" },
  cbp_r_f:       { en: "Free to try first", hi: "पहले मुफ़्त में आज़माइए" },
  cbp_f7:        { en: "7 copies + 7 guides", hi: "7 कॉपियाँ + 7 गाइड" },
  cbp_fall:      { en: "7 + 7 in each", hi: "हर एक में 7 + 7" },
  cbp_wiki:      { en: "Wiki entries", hi: "विकी प्रविष्टियाँ" },
  cbp_owned:     { en: "You own this", hi: "आपके पास है" },
  cbp_in_eyebrow:{ en: "What you get", hi: "आपको क्या मिलता है" },
  cbp_in_h:      { en: "Everything in both sections", hi: "दोनों सेक्शन की हर चीज़" },
  cbp_e_d:       { en: "The paper with no syllabus: every topic UPSC has set, how toppers wrote it, and a guide to write your own.",
                   hi: "बिना सिलेबस वाला पेपर: UPSC का हर विषय, टॉपर्स ने कैसे लिखा, और अपना लिखने की गाइड।" },
  cbp_g_d:       { en: "Four papers by syllabus topic: every question, the toppers' answers to it, a guide and the facts that lift an answer.",
                   hi: "सिलेबस टॉपिक से चार पेपर: हर प्रश्न, उसके टॉपर उत्तर, गाइड और वे तथ्य जो उत्तर को ऊँचा उठाते हैं।" },
  cbp_fin_eyebrow:{ en: "Essay + GS", hi: "निबंध + GS" },
  cbp_fin_h_a:   { en: "Prepare every paper you write", hi: "हर लिखित पेपर की तैयारी" },
  cbp_fin_h_em:  { en: "in one place.", hi: "एक ही जगह।" },
  cbp_fin_s:     { en: "One login, one price, {d} days of full access to the Essay and GS I to IV.", hi: "एक लॉगिन, एक कीमत, निबंध और GS I से IV का {d} दिन का पूरा एक्सेस।" },
  pm_gs_start:  { en: "Start reading", hi: "पढ़ना शुरू करें" },
  pm_gs1_t:     { en: "GS Paper I", hi: "सामान्य अध्ययन I" },
  pm_gs1:       { en: "Indian heritage and culture, history, and the geography of the world and society", hi: "भारतीय विरासत और संस्कृति, इतिहास, विश्व और समाज का भूगोल" },
  pm_gs2_t:     { en: "GS Paper II", hi: "सामान्य अध्ययन II" },
  pm_gs2:       { en: "Governance, Constitution, polity, social justice and international relations", hi: "शासन, संविधान, राजव्यवस्था, सामाजिक न्याय और अंतरराष्ट्रीय संबंध" },
  pm_gs3_t:     { en: "GS Paper III", hi: "सामान्य अध्ययन III" },
  pm_gs3:       { en: "Technology, economic development, environment, security and disaster management", hi: "प्रौद्योगिकी, आर्थिक विकास, पर्यावरण, सुरक्षा और आपदा प्रबंधन" },
  pm_gs4_t:     { en: "GS Paper IV", hi: "सामान्य अध्ययन IV" },
  pm_gs4:       { en: "Ethics, integrity and aptitude, with case studies", hi: "नीतिशास्त्र, सत्यनिष्ठा और अभिवृत्ति, केस स्टडी के साथ" },
  pm_ex_eyebrow:{ en: "Essay · topic index", hi: "निबंध · विषय सूची" },
  pm_ex_s:      { en: "Pick a theme or a year. Every topic opens with the topper essays written around it and its guide.", hi: "कोई थीम या साल चुनें। हर विषय उससे जुड़े टॉपर निबंधों और अपनी गाइड के साथ खुलता है।" },
  pm_cc_e_foot: { en: "Browse the topics free", hi: "विषय मुफ़्त में देखें" },
  pm_offer_in:  { en: "Comes with {name}", hi: "{name} के साथ शामिल" },
  pm_owned_open:{ en: "You own this · Open Essay", hi: "यह आपके पास है · निबंध खोलें" },
  pm_hk_eyebrow:{ en: "Try it now", hi: "अभी आज़माइए" },
  pm_hk_h_a:    { en: "One topic. Sixty seconds.", hi: "एक विषय। साठ सेकंड।" },
  pm_hk_h_em:   { en: "Your opening line.", hi: "आपकी पहली पंक्ति।" },
  pm_hk_s:      { en: "An essay is won or lost in its first lines. Draw a real UPSC topic and write the line you would open with.",
                  hi: "निबंध अपनी पहली पंक्तियों में ही जीता या हारा जाता है। UPSC का एक असली विषय निकालिए और वह पंक्ति लिखिए जिससे आप शुरू करेंगे।" },
  pm_hk_lbl:    { en: "Your topic", hi: "आपका विषय" },
  pm_hk_idle:   { en: "Press draw. A real UPSC topic lands here.", hi: "विषय निकालें दबाइए। UPSC का एक असली विषय यहाँ आएगा।" },
  pm_hk_draw:   { en: "Draw a topic", hi: "विषय निकालें" },
  pm_hk_again:  { en: "Draw another", hi: "दूसरा विषय" },
  pm_hk_sheet:  { en: "Your opening line", hi: "आपकी पहली पंक्ति" },
  pm_hk_yours:  { en: "You opened with", hi: "आपने शुरुआत की" },
  pm_hk_ph:     { en: "Begin here. The clock starts with your first word…", hi: "यहाँ से शुरू करें। घड़ी आपके पहले शब्द के साथ चलेगी…" },
  pm_hk_ph0:    { en: "Draw a topic first", hi: "पहले एक विषय निकालें" },
  pm_hk_tip1:   { en: "Open with a scene, not a definition.", hi: "परिभाषा से नहीं, किसी दृश्य से शुरू करें।" },
  pm_hk_tip2:   { en: "A sharp question can do a paragraph's work.", hi: "एक धारदार सवाल पूरे अनुच्छेद का काम कर सकता है।" },
  pm_hk_tip3:   { en: "Name a real person, place or year.", hi: "किसी असली व्यक्ति, जगह या साल का नाम लें।" },
  pm_hk_words:  { en: "{n} words", hi: "{n} शब्द" },
  pm_hk_done:   { en: "Done", hi: "हो गया" },
  pm_hk_time:   { en: "{w} words in {s} seconds", hi: "{s} सेकंड में {w} शब्द" },
  pm_hk_res_h:  { en: "That's your opening. Now see how toppers opened this one.", hi: "यह रही आपकी शुरुआत। अब देखिए टॉपर्स ने इसे कैसे शुरू किया।" },
  pm_hk_guide:  { en: "Full writing guide", hi: "पूरी लेखन गाइड" },
  pm_fin_eyebrow:{ en: "The whole Essay paper", hi: "पूरा निबंध पेपर" },
  pm_fin_h_a:   { en: "Write your next essay", hi: "अपना अगला निबंध लिखिए" },
  pm_fin_h_em:  { en: "like a topper.", hi: "टॉपर की तरह।" },
  pm_fin_s:     { en: "Every topic UPSC has set, {c} topper copies, a guide for each topic and {w} quotes, stories and examples. One place, one price.",
                  hi: "UPSC का हर विषय, {c} टॉपर कॉपियाँ, हर विषय की गाइड और {w} उद्धरण, कहानियाँ और उदाहरण। एक जगह, एक क़ीमत।" },
  pm_fin_s0:    { en: "All {n} essay topics UPSC has set, filed by theme and by year.", hi: "UPSC के सभी {n} निबंध विषय, थीम और साल के हिसाब से।" },
  pm_cc_e_foot2:{ en: "Look inside the Essay catalogue", hi: "निबंध कैटलॉग के अंदर देखें" },
  // The rolling lines in each card's foot: the action first, then what is inside.
  cc_tk_e1:     { en: "Step inside the Essay", hi: "निबंध के अंदर चलिए" },
  cc_tk_e2:     { en: "Read a topper's real essay copy", hi: "टॉपर की असली निबंध कॉपी पढ़िए" },
  cc_tk_e3:     { en: "Every topic since 2014, by theme", hi: "2014 से हर विषय, थीम के हिसाब से" },
  cc_tk_g1:     { en: "Step inside General Studies", hi: "सामान्य अध्ययन के अंदर चलिए" },
  cc_tk_g2:     { en: "Toppers' answers to every question", hi: "हर प्रश्न पर टॉपर्स के उत्तर" },
  cc_tk_g3:     { en: "GS I to IV, every paper since 2016", hi: "2016 से GS I से IV का हर पेपर" },
  cc_tk_c1:     { en: "See what Essay + GS includes", hi: "निबंध + GS में क्या है, देखिए" },
  cc_tk_c2:     { en: "Both papers, one plan", hi: "दोनों पेपर, एक प्लान" },
  cc_tk_c3:     { en: "Save {s} over buying apart", hi: "अलग-अलग लेने से {s} कम" },
  cc_tk_c3b:    { en: "Less than buying both apart", hi: "अलग-अलग लेने से कम में" },
  pm_back:      { en: "Back", hi: "वापस" },
  pm_jump_in:   { en: "What's inside", hi: "अंदर क्या है" },
  pm_jump_try:  { en: "Try it in 60 seconds", hi: "60 सेकंड में आज़माइए" },
  pm_jump_all:  { en: "All topics", hi: "सभी विषय" },
  pm_r1_l:      { en: "essay topics", hi: "निबंध विषय" },
  pm_r1_t:      { en: "Every one UPSC has set since {y1}. Nothing skipped, filed by theme and by year.", hi: "{y1} से UPSC का हर विषय। कुछ नहीं छूटा, थीम और साल के हिसाब से।" },
  pm_r2_l:      { en: "topper copies", hi: "टॉपर कॉपियाँ" },
  pm_r2_t:      { en: "Real exam-hall pages from {t} toppers, read exactly as they were written.", hi: "{t} टॉपर्स के परीक्षा हॉल के असली पन्ने, ठीक वैसे जैसे लिखे गए।" },
  pm_r3_l:      { en: "model arguments", hi: "आदर्श तर्क" },
  pm_r3g_l:     { en: "writing guides", hi: "लेखन गाइड" },
  pm_r3_t:      { en: "Inside {g} topic guides: the spine, both sides, the opening and the close.", hi: "{g} विषय गाइडों में: रीढ़, दोनों पक्ष, शुरुआत और समापन।" },
  pm_r4_l:      { en: "wiki entries", hi: "विकी प्रविष्टियाँ" },
  pm_r4_t:      { en: "Quotes, stories and data, already matched to the topic you are writing.", hi: "उद्धरण, कहानियाँ और आँकड़े, आपके विषय से पहले से जुड़े।" },
  pm_r5_l:      { en: "themes", hi: "थीम" },
  pm_offer_days:{ en: "Full Essay access for {d} days", hi: "{d} दिन तक निबंध का पूरा एक्सेस" },
  pm_offer_life:{ en: "Full Essay access, no expiry", hi: "निबंध का पूरा एक्सेस, बिना समय सीमा" },
  pm_ex_h:      { en: "Browse every topic", hi: "हर विषय देखें" },
  pm_by_theme:  { en: "By theme", hi: "थीम से" },
  pm_by_year:   { en: "By year", hi: "साल से" },
  pm_topics:    { en: "{n} topics", hi: "{n} विषय" },
  pm_topics_one:{ en: "1 topic", hi: "1 विषय" },
  pm_copies:    { en: "{n} topper essays", hi: "{n} टॉपर निबंध" },
  pm_copies_one:{ en: "1 topper essay", hi: "1 टॉपर निबंध" },
  pm_guides:    { en: "{n} guides", hi: "{n} गाइड" },
  pm_guides_one:{ en: "1 guide", hi: "1 गाइड" },
  pm_guide:     { en: "Guide", hi: "गाइड" },
  pm_row_aria:  { en: "Open “{q}” in the Essay section", hi: "निबंध सेक्शन में “{q}” खोलें" },
  pm_in_eyebrow:{ en: "Look inside", hi: "अंदर झाँकिए" },
  pm_in_h:      { en: "What opens behind every topic", hi: "हर विषय के पीछे क्या खुलता है" },
  pm_cp_t:      { en: "Topper copies", hi: "टॉपर्स की कॉपियाँ" },
  pm_cp_d:      { en: "{c} essays by {t} toppers, page by page, in their own hand from the exam hall.",
                  hi: "{t} टॉपर्स के {c} निबंध, पन्ना-दर-पन्ना, परीक्षा हॉल की उनकी अपनी लिखावट में।" },
  pm_cp_marks:  { en: "Essay scores up to {m}/250", hi: "निबंध में {m}/250 तक अंक" },
  pm_seal:      { en: "Topper copy", hi: "टॉपर कॉपी" },
  pm_lw_t:      { en: "Learn to Write", hi: "लिखना सीखें" },
  pm_lw_d:      { en: "A guide for each of the {g} topics: the spine of the essay, its three sides, the arguments, openings, conclusions and the traps to avoid.",
                  hi: "सभी {g} विषयों के लिए गाइड: निबंध की रीढ़, उसके तीन पक्ष, तर्क, शुरुआत, निष्कर्ष और बचने लायक गलतियाँ।" },
  pm_lw_sample: { en: "Sample guide · {y}", hi: "नमूना गाइड · {y}" },
  pm_lw_spine:  { en: "The spine", hi: "रीढ़" },
  pm_lw_more:   { en: "+{n} more arguments, with model openings and conclusions", hi: "+{n} और तर्क, आदर्श शुरुआत और निष्कर्ष के साथ" },
  pm_wk_t:      { en: "Essay Wiki", hi: "निबंध विकी" },
  pm_wk_d:      { en: "{n} openings, closings, quotes, stories, examples and data points, each filed under the topics it fits.",
                  hi: "{n} शुरुआत, समापन, उद्धरण, कहानियाँ, उदाहरण और आँकड़े, हर एक उन विषयों के साथ जिनमें वह फिट बैठता है।" },
  pm_wk_pick:   { en: "Editor's pick", hi: "संपादक की पसंद" },
  pm_lock:      { en: "Included with Mains access", hi: "मेन्स एक्सेस के साथ शामिल" },
  pm_cta:       { en: "Open the Essay section", hi: "निबंध सेक्शन खोलें" },
  pm_tile_aria: { en: "Open {name} in the Essay section", hi: "निबंध सेक्शन में {name} खोलें" },
  cat_empty: { en: "No test series published for this exam yet.", hi: "इस परीक्षा के लिए अभी कोई टेस्ट सीरीज़ नहीं आई है।" },

  /* --- cards --- */
  card_enroll:     { en: "Enroll now", hi: "अभी जुड़ें" },
  card_details:    { en: "Details", hi: "विवरण" },
  card_owned:      { en: "You own this", hi: "यह आपके पास है" },
  card_soon:       { en: "Coming soon", hi: "जल्द आ रहा है" },
  card_papers_soon:{ en: "Papers being finalised", hi: "पेपर तैयार हो रहे हैं" },
  card_brochure:      { en: "Brochure", hi: "ब्रोशर" },
  card_brochure_view: { en: "View test brochure", hi: "टेस्ट ब्रोशर देखें" },
  card_brochure_aria: { en: "Open the brochure for {name} in a new tab", hi: "{name} का ब्रोशर नए टैब में खोलें" },
  card_brochure_err:  { en: "Couldn't open the brochure. Please try again.", hi: "ब्रोशर नहीं खुल सका। दोबारा कोशिश कीजिए।" },
  card_mock_one:   { en: "mock test", hi: "मॉक टेस्ट" },
  card_mock_many:  { en: "mock tests", hi: "मॉक टेस्ट" },
  card_free_try:   { en: "free to try", hi: "मुफ़्त आज़माने को" },
  card_months:     { en: "months", hi: "महीने" },
  card_lifetime:   { en: "lifetime", hi: "आजीवन" },
  card_included:   { en: "What's included", hi: "इसमें क्या शामिल है" },
  card_tests_in:   { en: "Tests in this series", hi: "इस सीरीज़ के टेस्ट" },
  card_free_sample:{ en: "Free sample", hi: "मुफ़्त सैंपल" },
  bd_tests_many:   { en: "{n} tests published", hi: "{n} टेस्ट प्रकाशित" },
  bd_tests_one:    { en: "1 test published", hi: "1 टेस्ट प्रकाशित" },
  bd_tests_short:  { en: "{n} tests", hi: "{n} टेस्ट" },
  bd_tests_one_short: { en: "1 test", hi: "1 टेस्ट" },
  bd_tests_soon:   { en: "Tests for this series are being finalised. Enrolling now locks in the current price and gives you every test as it is released.", hi: "इस सीरीज़ के टेस्ट अंतिम रूप में तैयार किए जा रहे हैं। अभी नामांकन करने पर मौजूदा कीमत तय हो जाती है और हर टेस्ट जारी होते ही आपको मिल जाता है।" },
  bd_tmeta:        { en: "{q} questions · {m} min", hi: "{q} प्रश्न · {m} मिनट" },
  bd_marks:        { en: "{k} marks", hi: "{k} अंक" },
  bd_opens:        { en: "opens {d}", hi: "{d} से उपलब्ध" },
  card_goto_dash:  { en: "Go to your dashboard", hi: "अपने डैशबोर्ड पर जाएँ" },

  /* --- how it works --- */
  how_eyebrow: { en: "How it works", hi: "यह कैसे काम करता है" },
  how_h2:      { en: "Sit. Read. Fix. Again.", hi: "दीजिए। पढ़िए। सुधारिए। फिर दीजिए।" },
  how_sub:     { en: "A mock is not the exam — it is the rehearsal. What you do in the hour after it is where the marks actually come from.",
                 hi: "मॉक परीक्षा नहीं है — वह रिहर्सल है। असली अंक उस एक घंटे से आते हैं जो आप उसके बाद लगाते हैं।" },
  step1_t: { en: "Choose without signing up", hi: "बिना साइन-अप चुनिए" },
  step1_d: { en: "Every series, every price, every test list — open. Make the decision first, create the account after.",
             hi: "हर सीरीज़, हर क़ीमत, हर टेस्ट सूची — खुली हुई। पहले फ़ैसला कीजिए, खाता बाद में बनाइए।" },
  step2_t: { en: "Write it like the real thing", hi: "असली की तरह दीजिए" },
  step2_d: { en: "Same sections, same clock, same negative marking. A mock that is easier than the exam teaches you nothing.",
             hi: "वही सेक्शन, वही घड़ी, वही नेगेटिव मार्किंग। परीक्षा से आसान मॉक कुछ नहीं सिखाता।" },
  step3_t: { en: "Find out what went wrong", hi: "जानिए कहाँ चूक हुई" },
  step3_d: { en: "Which topics leaked marks, which questions ate your clock, and what to open tonight.",
             hi: "किन टॉपिक में अंक गए, किन सवालों ने घड़ी खा ली, और आज रात कौन-सी किताब खोलनी है।" },

  /* --- report showcase --- */
  rep_eyebrow: { en: "After every test", hi: "हर टेस्ट के बाद" },
  rep_h2:      { en: "A diagnosis, not a scoreboard", hi: "निदान, न कि स्कोरबोर्ड" },
  rep_sub:     { en: "Any site can hand you a number. The useful part is knowing which twenty minutes of tonight's revision will earn the most marks next time.",
                 hi: "नंबर तो कोई भी साइट दे देगी। काम की बात यह जानना है कि आज रात की बीस मिनट की रिवीज़न कहाँ लगाई जाए ताकि अगली बार सबसे ज़्यादा अंक मिलें।" },
  /* The sample report card beside it: one aspirant over eight mocks. */
  rp_mock:    { en: "Mock {n}", hi: "मॉक {n}" },
  rp_air:     { en: "AIR", hi: "रैंक" },
  rp_top:     { en: "Top 10", hi: "टॉप 10" },
  rp_secA:    { en: "Sec A", hi: "खंड A" },
  rp_secB:    { en: "Sec B", hi: "खंड B" },
  rp_secC:    { en: "Sec C", hi: "खंड C" },
  rp_time:    { en: "Time per question", hi: "प्रति प्रश्न समय" },
  rp_time_n:  { en: "{n} ran long", hi: "{n} में ज़्यादा समय" },
  rp_subj:    { en: "By subject", hi: "विषयवार" },
  rp_s1:      { en: "Polity", hi: "राजव्य." },
  rp_s2:      { en: "History", hi: "इतिहास" },
  rp_s3:      { en: "Geog.", hi: "भूगोल" },
  rp_s4:      { en: "Economy", hi: "अर्थव्य." },
  rp_s5:      { en: "Env.", hi: "पर्याव." },
  rp_s6:      { en: "Science", hi: "विज्ञान" },
  rp_sol:     { en: "Q23: why (b) tempts, why (c) is right", hi: "प्र.23: (b) क्यों लुभाता है, (c) क्यों सही है" },
  rp_sol_n:   { en: "100/100 explained", hi: "100/100 की व्याख्या" },
  rp_c0w:     { en: "{s} {v}% · weak", hi: "{s} {v}% · कमज़ोर" },
  rp_c0g:     { en: "{s} {v}% · rising", hi: "{s} {v}% · सुधार पर" },
  rp_c1:      { en: "Slow questions: {n}", hi: "धीमे प्रश्न: {n}" },
  rp_c2up:    { en: "{s} strongest · {v}%", hi: "{s} सबसे मज़बूत · {v}%" },
  rp_c2dn:    { en: "{s} slipped · {v}%", hi: "{s} फिसला · {v}%" },
  rp_c3:      { en: "Every answer reasoned", hi: "हर उत्तर तर्क सहित" },
  rp_v0:      { en: "Subjects", hi: "विषय" },
  rp_v1:      { en: "Time", hi: "समय" },
  rp_v2:      { en: "Sections", hi: "खंड" },
  rp_v3:      { en: "Trend", hi: "रुझान" },
  rp_this:    { en: "This mock", hi: "यह मॉक" },
  rp_last:    { en: "Last mock", hi: "पिछला मॉक" },
  rp_mshort:  { en: "M{n}", hi: "मॉ.{n}" },
  rp_trend:   { en: "Rank trend", hi: "रैंक का रुझान" },
  rep1_t: { en: "Topic-level accuracy", hi: "टॉपिक-स्तर की सटीकता" },
  rep1_d: { en: "Polity strong, Economy weak — graded from your attempts, not a guess.",
            hi: "पॉलिटी मज़बूत, इकोनॉमी कमज़ोर — आपके ही प्रयासों से निकाला गया, अंदाज़े से नहीं।" },
  rep2_t: { en: "Time per question", hi: "प्रति प्रश्न समय" },
  rep2_d: { en: "The four questions that quietly cost you the last section, named.",
            hi: "वे चार सवाल जिन्होंने चुपचाप आपका आख़िरी सेक्शन छीन लिया — नाम के साथ।" },
  rep3_t: { en: "Section-wise split", hi: "सेक्शन-वार ब्योरा" },
  rep3_d: { en: "Where the marks came from — and exactly where they drained out.",
            hi: "अंक कहाँ से आए — और ठीक कहाँ बह गए।" },
  rep4_t: { en: "Full solutions", hi: "पूरे हल" },
  rep4_d: { en: "Every answer reasoned out, including why the tempting wrong option is wrong.",
            hi: "हर उत्तर तर्क सहित — यह भी कि लुभाने वाला ग़लत विकल्प ग़लत क्यों है।" },

  /* --- free resources band --- */
  res_eyebrow: { en: "No login needed", hi: "लॉगिन ज़रूरी नहीं" },
  res_h2:      { en: "Take what's free first", hi: "पहले वह लीजिए जो मुफ़्त है" },
  res_sub:     { en: "Syllabus, past papers, NCERTs, daily current affairs — all of it open, no account, no email. Judge us on this before you judge us on the price.",
                 hi: "सिलेबस, पिछले पेपर, NCERT, रोज़ के करेंट अफेयर्स — सब खुला, न खाता, न ईमेल। क़ीमत पर राय बनाने से पहले इस पर बनाइए।" },
  res_published:   { en: "published across", hi: "प्रकाशित, कुल" },
  res_series_word: { en: "series", hi: "सीरीज़ में" },
  res_free_try:    { en: "free to try without paying", hi: "बिना भुगतान आज़माने को मुफ़्त" },

  /* --- coupon ticket --- */
  coupon_h4:  { en: "Have a coupon code?", hi: "कूपन कोड है?" },
  coupon_p:   { en: "Enter it on the payment screen. The reduced price appears before you pay — never a surprise afterwards.",
                hi: "भुगतान वाली स्क्रीन पर डालिए। घटी हुई क़ीमत भुगतान से पहले दिखती है — बाद में कोई चौंकाने वाली बात नहीं।" },
  /* The short line the phone shows in place of the one above — the strip is a
     thin band there and has room for a clause, not a sentence. */
  coupon_p_s: { en: "Use it at payment.", hi: "भुगतान के समय लगाइए।" },
  coupon_cta: { en: "See test series", hi: "टेस्ट सीरीज़ देखें" },

  /* --- refer & earn ticket, alongside the coupon one ---
     Every claim here is one the code actually keeps: the bonus is the ₹99 in
     app_settings.referral_bonus_paise, it is credited only once the invited
     friend's payment goes through, it lands in the wallet rather than in hand,
     and nothing anywhere limits how many people you invite. */
  refer_h4:   { en: "Refer a friend, get ₹99", hi: "साथी को बुलाइए, ₹99 पाइए" },
  refer_p:    { en: "Share your invite link. Every friend who buys a test series puts ₹99 cashback in your wallet — and there is no cap on how many you invite.",
                hi: "अपना इनवाइट लिंक भेजिए। जो भी साथी टेस्ट सीरीज़ खरीदे, ₹99 कैशबैक आपके वॉलेट में — और कितने लोगों को बुलाएँ, इसकी कोई सीमा नहीं।" },
  /* The title already carries the number, so the phone's second line spends
     itself on the condition instead of repeating it. */
  refer_p_s:  { en: "When a friend buys.", hi: "जब कोई साथी ख़रीदे।" },
  refer_cta:  { en: "Start earning", hi: "कमाना शुरू करें" },

  /* --- footer --- */
  foot_blurb:   { en: "UPSC, BPSC and UPPCS \u2014 papers on the real pattern, honest analysis, and an All-India rank. In Hindi and English, both.",
                  hi: "UPSC, BPSC और UPPCS — असली पैटर्न पर पेपर, ईमानदार विश्लेषण और अखिल भारतीय रैंक। हिन्दी और अंग्रेज़ी, दोनों में।" },
  foot_explore: { en: "Explore", hi: "एक्सप्लोर" },
  foot_free:    { en: "Free resources", hi: "निःशुल्क संसाधन" },
  foot_support: { en: "Support", hi: "सहायता" },
  foot_pyq:     { en: "PYQ Practice", hi: "PYQ अभ्यास" },
  foot_mydash:  { en: "My dashboard", hi: "मेरा डैशबोर्ड" },
  foot_material:{ en: "Study material", hi: "अध्ययन सामग्री" },
  foot_ncert:   { en: "NCERT books", hi: "NCERT किताबें" },
  foot_news:    { en: "Daily current affairs", hi: "रोज़ाना करेंट अफेयर्स" },
  foot_help:    { en: "Help & refunds", hi: "सहायता और रिफ़ंड" },
  foot_refunds: { en: "Refunds & access", hi: "रिफ़ंड और एक्सेस" },
  foot_rights:  { en: "All rights reserved.", hi: "सर्वाधिकार सुरक्षित।" },
  foot_made:    { en: "Made for aspirants, in India.", hi: "अभ्यर्थियों के लिए, भारत में बना।" },
});


/* Free-resources hub: card labels and the standalone page headers. */
Object.assign(STR, {
  res_syllabus_l:  { en: "Syllabus", hi: "सिलेबस" },
  res_syllabus_b:  { en: "Full UPSC / BPSC / UPPCS syllabus, topic by topic.", hi: "UPSC / BPSC / UPPCS का पूरा सिलेबस, टॉपिक दर टॉपिक।" },
  res_pyq_l:       { en: "PYQ Practice", hi: "PYQ अभ्यास" },
  res_pyq_b:       { en: "Previous-year Prelims questions by topic, year and exam. Some free.", hi: "प्रीलिम्स के पिछले वर्षों के प्रश्न टॉपिक, वर्ष और परीक्षा के अनुसार। कुछ मुफ़्त।" },
  res_materials_l: { en: "Free Materials", hi: "निःशुल्क सामग्री" },
  res_materials_b: { en: "Notes and PDFs, free to download.", hi: "नोट्स और PDF, मुफ़्त डाउनलोड।" },
  res_ncert_l:     { en: "NCERT Books", hi: "NCERT किताबें" },
  res_ncert_b:     { en: "Class 6–12 NCERTs, organised by subject.", hi: "कक्षा 6–12 की NCERT, विषय के अनुसार।" },
  res_news_l:      { en: "Daily Current Affairs", hi: "रोज़ाना करेंट अफेयर्स" },
  res_news_b:      { en: "Today's news, filtered for what's exam-relevant.", hi: "आज की ख़बरें, परीक्षा के लिहाज़ से छाँटी हुई।" },
  res_faq_l:       { en: "FAQ", hi: "सामान्य प्रश्न" },
  res_faq_b:       { en: "Tests, payments, access and refunds.", hi: "टेस्ट, भुगतान, एक्सेस और रिफ़ंड।" },

  rt_syllabus_t:  { en: "Syllabus", hi: "सिलेबस" },
  rt_syllabus_s:  { en: "What each exam actually asks of you", hi: "हर परीक्षा असल में आपसे क्या माँगती है" },
  rt_pyq_t:       { en: "Previous Year Papers", hi: "पिछले वर्षों के पेपर" },
  rt_pyq_s:       { en: "The best predictor of what comes next", hi: "आगे क्या आएगा, इसका सबसे भरोसेमंद संकेत" },
  rt_materials_t: { en: "Free Study Material", hi: "निःशुल्क अध्ययन सामग्री" },
  rt_materials_s: { en: "Open to everyone, no account needed", hi: "सबके लिए खुली, खाता ज़रूरी नहीं" },
  rt_ncert_t:     { en: "NCERT Books", hi: "NCERT किताबें" },
  rt_ncert_s:     { en: "The foundation every serious aspirant starts from", hi: "हर गंभीर अभ्यर्थी की शुरुआत यहीं से होती है" },
  rt_news_t:      { en: "Daily Current Affairs", hi: "रोज़ाना करेंट अफेयर्स" },
  rt_news_s:      { en: "Filtered for what the exam actually asks", hi: "परीक्षा जो पूछती है, उसी के हिसाब से छाँटी हुई" },
  rt_faq_t:       { en: "Frequently Asked Questions", hi: "अक्सर पूछे जाने वाले प्रश्न" },
  rt_faq_s:       { en: "Tests, payments, access and refunds", hi: "टेस्ट, भुगतान, एक्सेस और रिफ़ंड" },

  shloka_src:     { en: "Br\u0325hada\u0304ran\u0323yaka Upanis\u0323ad \u00b7 1.3.28", hi: "बृहदारण्यक उपनिषद् · १.३.२८" },
});


/* ---------------------------------------------------------------------------
 * The exam hall and the report that follows it.
 *
 * This is the screen a paying student is inside for two hours, under time
 * pressure. If any of it is in a language they do not read, that is not a
 * cosmetic problem — it is the difference between attempting a question and
 * skipping it.
 * ------------------------------------------------------------------------ */
Object.assign(STR, {
  /* --- instructions --- */
  ex_online:      { en: "Online Examination", hi: "ऑनलाइन परीक्षा" },
  ex_duration:    { en: "Duration:", hi: "अवधि:" },
  ex_questions:   { en: "Questions:", hi: "प्रश्न:" },
  ex_maxmarks:    { en: "Max Marks:", hi: "अधिकतम अंक:" },
  ex_sections:    { en: "Sections:", hi: "सेक्शन:" },
  ex_min:         { en: "min", hi: "मिनट" },
  ex_gen_inst:    { en: "General Instructions", hi: "सामान्य निर्देश" },
  ex_i1a:         { en: "The countdown timer at the top right shows the time remaining. When it reaches zero, the test is ", hi: "ऊपर दाईं ओर का टाइमर शेष समय दिखाता है। शून्य होते ही टेस्ट " },
  ex_i1b:         { en: "submitted automatically", hi: "अपने आप जमा हो जाता है" },
  ex_i2a:         { en: "The timer turns ", hi: "टाइमर " },
  ex_i2b:         { en: "red in the last 60 seconds", hi: "आख़िरी 60 सेकंड में लाल" },
  ex_i2c:         { en: " as a final warning.", hi: " हो जाता है — यह आख़िरी चेतावनी है।" },
  ex_i3:          { en: "The question palette on the right shows the status of every question using the colour codes below.", hi: "दाईं ओर का प्रश्न पैलेट नीचे दिए रंगों से हर प्रश्न की स्थिति दिखाता है।" },
  ex_i4:          { en: "You may move between sections and questions freely using the palette or the navigation buttons.", hi: "आप पैलेट या नेविगेशन बटन से सेक्शन और प्रश्नों के बीच स्वतंत्र रूप से आ-जा सकते हैं।" },
  ex_i5a:         { en: "Use ", hi: "उत्तर सहेजने के लिए " },
  ex_i5b:         { en: " to save your answer, ", hi: " दबाइए, प्रश्न पर निशान लगाने के लिए " },
  ex_i5c:         { en: " to flag a question, and ", hi: ", और अपना चयन हटाने के लिए " },
  ex_i5d:         { en: " to remove your selection.", hi: " दबाइए।" },
  ex_i6:          { en: "Question and option order is randomised per candidate to maintain exam integrity.", hi: "परीक्षा की निष्पक्षता बनाए रखने के लिए हर अभ्यर्थी के लिए प्रश्नों और विकल्पों का क्रम बदला जाता है।" },
  ex_marking:     { en: "Marking Scheme", hi: "अंकन योजना" },
  ex_for_correct: { en: "for each correct answer", hi: "प्रत्येक सही उत्तर के लिए" },
  ex_for_wrong:   { en: "for each wrong answer", hi: "प्रत्येक ग़लत उत्तर के लिए" },
  ex_no_negative: { en: "no negative marking", hi: "कोई नेगेटिव मार्किंग नहीं" },
  ex_multi_t:     { en: "Multiple-correct questions:", hi: "बहु-सही प्रश्न:" },
  ex_multi_d:     { en: "full marks only if every correct option — and no incorrect one — is selected.", hi: "पूरे अंक तभी जब हर सही विकल्प चुना गया हो और कोई ग़लत विकल्प न चुना गया हो।" },
  ex_legend:      { en: "Question Palette Legend", hi: "प्रश्न पैलेट संकेत" },
  ex_answered:    { en: "Answered", hi: "उत्तर दिया" },
  ex_notanswered: { en: "Not Answered", hi: "उत्तर नहीं दिया" },
  ex_notvisited:  { en: "Not Visited", hi: "अभी नहीं देखा" },
  ex_marked:      { en: "Marked for Review", hi: "समीक्षा के लिए मार्क" },
  ex_ansmarked:   { en: "Answered & Marked", hi: "उत्तर दिया, मार्क भी" },
  ex_consent:     { en: "I have read and understood all the instructions. I declare that I am not in possession of any prohibited material and I agree to abide by the examination rules.", hi: "मैंने सभी निर्देश पढ़ और समझ लिए हैं। मैं घोषणा करता/करती हूँ कि मेरे पास कोई प्रतिबंधित सामग्री नहीं है और मैं परीक्षा के नियमों का पालन करूँगा/करूँगी।" },
  ex_begin:       { en: "I am ready to begin", hi: "मैं शुरू करने के लिए तैयार हूँ" },
  ex_resume_t: { en: "You have an unfinished attempt", hi: "आपका एक अधूरा प्रयास बाकी है" },
  ex_resume_d: { en: "{a} answered · {t} left on the clock. The timer kept running while you were away, just as it would in the exam hall.", hi: "{a} प्रश्नों के उत्तर दिए · घड़ी में {t} बाकी। आपके दूर रहने पर भी टाइमर चलता रहा, ठीक परीक्षा हॉल की तरह।" },
  ex_resume_btn: { en: "Resume attempt", hi: "प्रयास जारी रखें" },
  ex_resume_submit: { en: "Time is up — submit saved answers", hi: "समय समाप्त — सहेजे गए उत्तर जमा करें" },
  ex_resume_discard: { en: "Discard it and start afresh", hi: "इसे छोड़कर नए सिरे से शुरू करें" },
  ex_tools_h: { en: "Exam tools", hi: "परीक्षा टूल्स" },
  ex_tool_1: { en: "Strike out an option you have ruled out with ✕, or by right-clicking it.", hi: "जिस विकल्प को आप ख़ारिज कर चुके हैं, उसे ✕ दबाकर या राइट-क्लिक करके काट दें।" },
  ex_tool_2: { en: "Tag each answer Sure, 50-50 or Guess. Your report shows how often each kind was right.", hi: "हर उत्तर को पक्का, 50-50 या अंदाज़ा टैग करें। रिपोर्ट बताएगी कि हर तरह के उत्तर कितनी बार सही रहे।" },
  ex_tool_3: { en: "Keyboard: A–D or 1–4 to choose, → next, ← previous, M to mark, ? for every shortcut.", hi: "कीबोर्ड: चुनने के लिए A–D या 1–4, → अगला, ← पिछला, M मार्क, सभी शॉर्टकट के लिए ?" },
  ex_tool_4: { en: "Answers are saved on this device as you go. If the page closes, open the test again to resume.", hi: "उत्तर इसी डिवाइस पर साथ-साथ सहेजे जाते हैं। पेज बंद हो जाए तो टेस्ट दोबारा खोलकर वहीं से जारी रखें।" },
  ex_strike: { en: "Strike out this option", hi: "यह विकल्प काटें" },
  ex_unstrike: { en: "Bring this option back", hi: "यह विकल्प वापस लाएँ" },
  ex_conf_q: { en: "How sure?", hi: "कितना पक्का?" },
  ex_conf_sure: { en: "Sure", hi: "पक्का" },
  ex_conf_fifty: { en: "50-50", hi: "50-50" },
  ex_conf_guess: { en: "Guess", hi: "अंदाज़ा" },
  ex_focus: { en: "Focus mode (full screen)", hi: "फ़ोकस मोड (फ़ुल स्क्रीन)" },
  ex_focus_exit: { en: "Leave focus mode", hi: "फ़ोकस मोड से बाहर" },
  ex_text_smaller: { en: "Smaller text", hi: "छोटे अक्षर" },
  ex_text_larger: { en: "Larger text", hi: "बड़े अक्षर" },
  ex_shortcuts: { en: "Keyboard shortcuts", hi: "कीबोर्ड शॉर्टकट" },
  ex_sc_choose: { en: "Choose an option", hi: "विकल्प चुनें" },
  ex_sc_strike: { en: "Strike out an option", hi: "विकल्प काटें" },
  ex_sc_next: { en: "Save & next", hi: "सहेजें और आगे" },
  ex_sc_prev: { en: "Previous question", hi: "पिछला प्रश्न" },
  ex_sc_mark: { en: "Mark for review & next", hi: "समीक्षा के लिए मार्क करें और आगे" },
  ex_sc_clear: { en: "Clear response", hi: "उत्तर हटाएँ" },
  ex_sc_help: { en: "Show or hide this list", hi: "यह सूची दिखाएँ या छिपाएँ" },
  ex_close: { en: "Close", hi: "बंद करें" },
  ex_alert_min: { en: "{m} minutes left", hi: "{m} मिनट बाकी" },
  ex_alert_sub: { en: "You have answered {a} of {n}.", hi: "आप {n} में से {a} प्रश्नों के उत्तर दे चुके हैं।" },
  ex_pace_ok: { en: "On pace", hi: "सही रफ़्तार" },
  ex_pace_slow: { en: "Pick up pace", hi: "रफ़्तार बढ़ाएँ" },
  ex_pace_d: { en: "Time used {t}% · paper seen {s}%", hi: "समय बीता {t}% · पेपर देखा {s}%" },
  ex_conf_eyebrow: { en: "Self-check", hi: "आत्म-जाँच" },
  ex_conf_title: { en: "Confidence vs accuracy", hi: "भरोसा बनाम सटीकता" },
  ex_conf_note: { en: "How often each kind of answer was right. Only the answers you tagged are counted.", hi: "हर तरह का उत्तर कितनी बार सही रहा। केवल वही उत्तर गिने गए हैं जिन्हें आपने टैग किया।" },
  ex_conf_none: { en: "You did not tag any answer this time. In your next paper, tag answers Sure, 50-50 or Guess to see where your judgement holds and where it slips.", hi: "इस बार आपने कोई उत्तर टैग नहीं किया। अगले पेपर में उत्तरों को पक्का, 50-50 या अंदाज़ा टैग करें, ताकि दिखे कि आपका अनुमान कहाँ सही बैठता है और कहाँ चूकता है।" },
  ex_conf_row: { en: "{c} of {n} right", hi: "{n} में से {c} सही" },
  ex_conf_over1: { en: "1 answer you were sure of was wrong ({q}). Revisit this fact first — a confident error repeats in the exam.", hi: "जिस 1 उत्तर पर आप पक्के थे, वह ग़लत निकला ({q})। सबसे पहले इसी तथ्य को दोहराएँ — भरोसे वाली ग़लती परीक्षा में दोहराई जाती है।" },
  ex_conf_over: { en: "{n} answers you were sure of were wrong ({q}). Revisit these facts first — a confident error repeats in the exam.", hi: "जिन {n} उत्तरों पर आप पक्के थे, वे ग़लत निकले ({q})। सबसे पहले इन्हीं तथ्यों को दोहराएँ — भरोसे वाली ग़लती परीक्षा में दोहराई जाती है।" },
  ex_conf_guess_ok: { en: "Your guesses were right {p}% of the time, above this paper's {b}% break-even — your educated guessing is earning marks.", hi: "आपके अंदाज़े {p}% बार सही रहे, जो इस पेपर के {b}% ब्रेक-ईवन से ऊपर है — सोच-समझकर लगाए अंदाज़े आपको अंक दिला रहे हैं।" },
  ex_conf_guess_bad: { en: "Your guesses were right only {p}% of the time, below this paper's {b}% break-even — here they cost you marks. Guess only after ruling out two options.", hi: "आपके अंदाज़े केवल {p}% बार सही रहे, जो इस पेपर के {b}% ब्रेक-ईवन से नीचे है — यहाँ इनसे अंक कटे। दो विकल्प ख़ारिज करने के बाद ही अंदाज़ा लगाएँ।" },
  ex_conf_guess_free: { en: "This paper has no negative marking, so a guess never costs you marks.", hi: "इस पेपर में नेगेटिव मार्किंग नहीं है, इसलिए अंदाज़ा लगाने से कभी अंक नहीं कटते।" },
  ex_untagged: { en: "{n} answered without a tag.", hi: "{n} उत्तर बिना टैग के।" },
  ex_dashboard:   { en: "Dashboard", hi: "डैशबोर्ड" },

  /* --- in the exam --- */
  ex_save_next:   { en: "Save & Next", hi: "सहेजें और आगे" },
  ex_mark_next:   { en: "Mark for Review & Next", hi: "मार्क करें और आगे" },
  ex_clear:       { en: "Clear Response", hi: "उत्तर हटाएँ" },
  ex_previous:    { en: "Previous", hi: "पिछला" },
  ex_enter_ans:   { en: "Enter your answer", hi: "अपना उत्तर लिखिए" },
  ex_type_number: { en: "Type a number…", hi: "एक संख्या लिखिए…" },
  ex_submit_test: { en: "Submit Test", hi: "टेस्ट जमा करें" },
  ex_submit_q:    { en: "Submit your test?", hi: "टेस्ट जमा करें?" },
  ex_resume:      { en: "Resume Test", hi: "टेस्ट जारी रखें" },
  ex_submit_now:  { en: "Submit Now", hi: "अभी जमा करें" },
  ex_submit_warn: { en: "Once submitted, you cannot change your answers. Please review the summary below.", hi: "जमा करने के बाद आप उत्तर नहीं बदल सकते। कृपया नीचे का सारांश देख लीजिए।" },
  ex_preparing:   { en: "Preparing your question paper…", hi: "आपका प्रश्नपत्र तैयार हो रहा है…" },
  ex_scoring:     { en: "Scoring your paper…", hi: "आपका पेपर जाँचा जा रहा है…" },
  ex_scoring_sub: { en: "Your answers are being checked on our servers.", hi: "आपके उत्तर हमारे सर्वर पर जाँचे जा रहे हैं।" },
  ex_sub_failed:  { en: "Submission failed", hi: "जमा नहीं हो सका" },
  ex_answers_safe:{ en: "Your answers are safe — nothing has been lost.", hi: "आपके उत्तर सुरक्षित हैं — कुछ भी नहीं गया।" },
  ex_try_again:   { en: "Try again", hi: "दोबारा कोशिश करें" },
  ex_preview:     { en: "PREVIEW", hi: "पूर्वावलोकन" },
  ex_preview_draft:{ en: "This draft isn't visible to students. Your attempt won't count towards rankings or question statistics.", hi: "यह ड्राफ्ट छात्रों को नहीं दिखता। आपका प्रयास रैंकिंग या प्रश्न-आँकड़ों में नहीं गिना जाएगा।" },
  ex_preview_staff:{ en: "Staff attempt — not counted towards rankings or question statistics.", hi: "स्टाफ़ प्रयास — रैंकिंग या प्रश्न-आँकड़ों में नहीं गिना गया।" },
  ex_back_paper:  { en: "Back to paper", hi: "पेपर पर वापस" },
  ex_in_progress: { en: "Attempt in progress", hi: "टेस्ट चल रहा है" },
  ex_time_left:   { en: "Time Left", hi: "शेष समय" },
  ex_question_n:  { en: "Question", hi: "प्रश्न" },
  ex_single:      { en: "Single Correct", hi: "एक सही विकल्प" },
  ex_multiple:    { en: "Multiple Correct", hi: "एक से अधिक सही" },
  ex_numerical:   { en: "Numerical", hi: "संख्यात्मक" },
  ex_statements:  { en: "Statements", hi: "कथन" },
  ex_match:       { en: "Match", hi: "सुमेल" },
  ex_assertion_reason: { en: "Assertion–Reason", hi: "अभिकथन–कारण" },
  ex_statement_i_ii: { en: "Statement-I/II", hi: "कथन-I/II" },
  ex_reasoning:   { en: "Reasoning", hi: "तर्कशक्ति" },
  ex_list_i:      { en: "List I", hi: "सूची I" },
  ex_list_ii:     { en: "List II", hi: "सूची II" },
  ex_assertion:   { en: "Assertion (A)", hi: "अभिकथन (A)" },
  ex_reason:      { en: "Reason (R)", hi: "कारण (R)" },
  ex_statement_1: { en: "Statement-I", hi: "कथन-I" },
  ex_statement_2: { en: "Statement-II", hi: "कथन-II" },
  ex_statement_3: { en: "Statement-III", hi: "कथन-III" },
  ex_source:      { en: "Source", hi: "स्रोत" },
  ex_got_correct: { en: "got this right", hi: "ने सही किया" },
  ex_not_attempted: { en: "Not attempted", hi: "प्रयास नहीं किया" },
  ex_format_eyebrow: { en: "Format literacy", hi: "प्रारूप दक्षता" },
  ex_by_format:   { en: "Difficulty & format", hi: "कठिनाई एवं प्रारूप" },
  ex_by_format_sub: { en: "Is the gap in a topic, or in a question format?", hi: "कमी किसी विषय में है या प्रश्न-प्रारूप में?" },
  ex_by_difficulty: { en: "By difficulty", hi: "कठिनाई अनुसार" },
  ex_by_type:     { en: "By question type", hi: "प्रश्न-प्रकार अनुसार" },
  ex_diff_easy:   { en: "Easy", hi: "आसान" },
  ex_diff_medium: { en: "Medium", hi: "मध्यम" },
  ex_diff_hard:   { en: "Hard", hi: "कठिन" },
  ex_trend_title: { en: "How this fits your trend", hi: "यह आपकी प्रगति में कैसे बैठता है" },
  ex_ansmarked_l: { en: "Answered & Marked for Review", hi: "उत्तर दिया, समीक्षा के लिए मार्क भी" },
  ex_candidate:   { en: "Candidate", hi: "अभ्यर्थी" },
  ex_candidate_id:{ en: "Candidate ID", hi: "अभ्यर्थी क्रमांक" },

  /* --- report --- */
  ex_report:      { en: "Performance Report", hi: "प्रदर्शन रिपोर्ट" },
  ex_correct:     { en: "Correct", hi: "सही" },
  ex_wrong:       { en: "Wrong", hi: "ग़लत" },
  ex_skipped:     { en: "Skipped", hi: "छोड़े गए" },
  ex_accuracy:    { en: "Accuracy", hi: "सटीकता" },
  ex_all:         { en: "All", hi: "सभी" },
  ex_benchmark:   { en: "Benchmark", hi: "तुलना" },
  ex_breakdown:   { en: "Breakdown", hi: "ब्योरा" },
  ex_diagnosis:   { en: "Diagnosis", hi: "निदान" },
  ex_deep_review: { en: "Deep Review", hi: "विस्तृत समीक्षा" },
  ex_action_plan: { en: "Action Plan", hi: "कार्य योजना" },
  ex_sec_perf:    { en: "Section-wise Performance", hi: "सेक्शन-वार प्रदर्शन" },
  ex_sec_sub:     { en: "Score in each section as a share of its maximum.", hi: "हर सेक्शन में अधिकतम के मुक़ाबले आपका स्कोर।" },
  ex_topic_sub:   { en: "Each topic graded by your accuracy.", hi: "हर टॉपिक आपकी सटीकता के आधार पर।" },
  ex_coverage:    { en: "Accuracy across every topic tested.", hi: "जितने टॉपिक पूछे गए, सबमें सटीकता।" },
  ex_qbyq:        { en: "Question-by-Question Analysis", hi: "प्रश्न-दर-प्रश्न विश्लेषण" },
  ex_qbyq_sub:    { en: "Your answer, the correct answer, marks awarded, time spent, and a full explanation for every question.", hi: "हर प्रश्न पर आपका उत्तर, सही उत्तर, मिले अंक, लगा समय और पूरी व्याख्या।" },
  ex_correct_ans: { en: "Correct answer", hi: "सही उत्तर" },
  ex_your_answer: { en: "Your answer", hi: "आपका उत्तर" },
  ex_explanation: { en: "Explanation:", hi: "व्याख्या:" },
  ex_back_dash:   { en: "Back to dashboard", hi: "डैशबोर्ड पर वापस" },
  ex_come_back:   { en: "Come back after others attempt it to see where you stand.", hi: "दूसरों के प्रयास के बाद लौटिए, तब पता चलेगा आप कहाँ खड़े हैं।" },
  ex_slow_note:   { en: "Bars in red took noticeably longer than your average — target these for speed.", hi: "लाल पट्टियों में आपने औसत से काफ़ी ज़्यादा समय लिया — गति के लिए इन्हीं पर काम कीजिए।" },
  ex_prio:        { en: "Priority — Weak areas to fix first", hi: "प्राथमिकता — पहले ये कमज़ोरियाँ सुधारिए" },
  ex_strengthen:  { en: "Strengthen — Almost there", hi: "मज़बूत कीजिए — बस थोड़ा और" },
  ex_keepitup:    { en: "Keep it up — Your strengths", hi: "बनाए रखिए — आपकी मज़बूती" },
  ex_speed:       { en: "Speed — Manage your time better", hi: "गति — समय बेहतर सँभालिए" },
  ex_cov_head:    { en: "Coverage — Don't leave marks on the table", hi: "कवरेज — अंक छोड़कर मत आइए" },
});


/* ---------------------------------------------------------------------------
 * Student dashboard: navigation, page headers and the labels that repeat on
 * every screen. This is the shell a paying student moves through daily.
 * ------------------------------------------------------------------------ */
Object.assign(STR, {
  sd_home:        { en: "Home", hi: "होम" },
  sd_home_s:      { en: "Your preparation command centre", hi: "आपकी पूरी तैयारी, एक जगह" },
  sd_tests:       { en: "Test Series", hi: "टेस्ट सीरीज़" },
  sd_tests_s:     { en: "Attempt mocks and review past tests", hi: "मॉक दीजिए और पुराने टेस्ट देखिए" },
  sd_perf:        { en: "My Performance", hi: "मेरा प्रदर्शन" },
  sd_perf_s:      { en: "Deep analytics across every attempt", hi: "हर प्रयास का गहरा विश्लेषण" },
  sd_batches:     { en: "My Batches", hi: "मेरे बैच" },
  sd_batches_s:   { en: "Courses you're enrolled in", hi: "जिन कोर्स में आपका नामांकन है" },
  sd_materials:   { en: "Study Material", hi: "अध्ययन सामग्री" },
  sd_materials_s: { en: "PDFs, notes and videos", hi: "PDF, नोट्स और वीडियो" },
  sd_leaderboard: { en: "Leaderboard", hi: "लीडरबोर्ड" },
  sd_leaderboard_s:{ en: "See where you rank", hi: "देखिए आपकी रैंक कहाँ है" },
  sd_refer:       { en: "Refer & Earn", hi: "रेफ़र करें, कमाएँ" },
  sd_refer_s:     { en: "Invite friends and earn rewards", hi: "दोस्तों को बुलाइए और इनाम पाइए" },
  sd_profile:     { en: "Profile", hi: "प्रोफ़ाइल" },
  sd_profile_s:   { en: "Your account and achievements", hi: "आपका खाता और उपलब्धियाँ" },

  /* repeated labels */
  sd_notifications:{ en: "Notifications", hi: "सूचनाएँ" },
  sd_nothing_new: { en: "Nothing new right now.", hi: "अभी कुछ नया नहीं है।" },
  sd_logout:      { en: "Log out", hi: "लॉग आउट" },
  sd_view_all:    { en: "View all", hi: "सभी देखें" },
  sd_close:       { en: "Close", hi: "बंद करें" },
  sd_view_sol:    { en: "View solutions", hi: "समाधान देखें" },
  sd_hide_sol:    { en: "Hide solutions", hi: "समाधान छिपाएँ" },
  sd_mistakes:    { en: "your mistakes", hi: "आपकी गलतियाँ" },
  sd_loading:     { en: "Loading…", hi: "लोड हो रहा है…" },
  sd_no_mistakes: { en: "No mistakes here", hi: "यहाँ कोई गलती नहीं" },
  sd_no_mistakes_sub: { en: "You haven't got a question wrong in this subject yet.", hi: "आपने अभी तक इस विषय में कोई प्रश्न गलत नहीं किया है।" },
  sd_tap_subject: { en: "Tap a subject to review the questions you missed across all attempts.", hi: "सभी प्रयासों में छूटे प्रश्नों की समीक्षा हेतु किसी विषय पर टैप करें।" },
  sd_free:        { en: "Free", hi: "निःशुल्क" },
  sd_rank:        { en: "Rank", hi: "रैंक" },
  sd_accuracy:    { en: "Accuracy", hi: "सटीकता" },
  sd_browse_tests:{ en: "Browse tests", hi: "टेस्ट देखें" },
  sd_full_analytics:{ en: "Full analytics", hi: "पूरा विश्लेषण" },
  sd_last_attempt:{ en: "Last attempt", hi: "पिछला प्रयास" },
  sd_available:   { en: "Available tests", hi: "उपलब्ध टेस्ट" },
  sd_all_series:  { en: "All test series", hi: "सभी टेस्ट सीरीज़" },
  sd_achievements:{ en: "Achievements", hi: "उपलब्धियाँ" },
  sd_milestones:  { en: "Milestones", hi: "पड़ाव" },
  sd_active_enrol:{ en: "Active enrollment", hi: "सक्रिय नामांकन" },
  sd_expired:     { en: "Expired", hi: "समाप्त" },
  sd_full_name:   { en: "Full name", hi: "पूरा नाम" },
  sd_email:       { en: "Email", hi: "ईमेल" },
  sd_city:        { en: "City", hi: "शहर" },

  sd_tab_avail:    { en: "Available ({n})", hi: "उपलब्ध ({n})" },
  sd_tab_upcoming: { en: "Upcoming ({n})", hi: "आने वाले ({n})" },
  sd_tab_attempted:{ en: "Attempted ({n})", hi: "दिए हुए ({n})" },
  sd_done:         { en: "Done", hi: "हो गया" },
  sd_open:         { en: "Open", hi: "खोलिए" },
  sd_valid_till:   { en: "Valid till {d}", hi: "{d} तक मान्य" },
  sd_valid_till_l: { en: "valid till {d}", hi: "{d} तक मान्य" },
  sd_lifetime:     { en: "Lifetime", hi: "आजीवन" },
  sd_lifetime_l:   { en: "lifetime access", hi: "आजीवन एक्सेस" },
  sd_days_left:    { en: "{n}d left", hi: "{n} दिन बाक़ी" },
  sd_tests_done:   { en: "{a} of {b} tests done", hi: "{b} में से {a} टेस्ट हो गए" },
  sd_every_attempt:{ en: "Every attempt since you started — the trend is what matters, not any single test.",
                     hi: "शुरुआत से हर प्रयास — मायने रुझान रखता है, कोई एक टेस्ट नहीं।" },
  sd_avg_vs_all:   { en: "Average score % against everyone who has taken the same tests.",
                     hi: "वही टेस्ट देने वाले सबके मुक़ाबले आपका औसत स्कोर %।" },
  sd_cmp_locked:   { en: "Comparison unlocks once other aspirants attempt the same tests.",
                     hi: "जब दूसरे अभ्यर्थी आपके टेस्ट देंगे, तब तुलना खुलेगी।" },
  sd_batch_avg:    { en: "Batch avg", hi: "बैच औसत" },
  sd_topper:       { en: "Topper", hi: "टॉपर" },
  sd_you:          { en: "You", hi: "आप" },
  sd_overall:      { en: "overall", hi: "कुल मिलाकर" },
  sd_avg_score_l:  { en: "avg score", hi: "औसत स्कोर" },
  sd_podium:       { en: "You're on the podium!", hi: "आप मंच पर हैं!" },
  sd_top10:        { en: "You're in the top 10!", hi: "आप टॉप 10 में हैं!" },
  sd_keep_climb:   { en: "Keep climbing", hi: "चढ़ते रहिए" },
  sd_joined_on:    { en: "Joined {d}", hi: "{d} को जुड़े" },
  sd_mat_all:      { en: "All", hi: "सभी" },
  sd_type_pdf:     { en: "PDF", hi: "PDF" },
  sd_type_note:    { en: "Notes", hi: "नोट्स" },
  sd_type_video:   { en: "Video", hi: "वीडियो" },
  sd_type_link:    { en: "Link", hi: "लिंक" },
  sd_no_mat_q:     { en: "No material found matching \"{q}\".", hi: "\"{q}\" से मिलती कोई सामग्री नहीं मिली।" },
  sd_no_mat_f:     { en: "No material found in {f}.", hi: "{f} में कोई सामग्री नहीं मिली।" },
  sd_all_exams:    { en: "All exams", hi: "सभी परीक्षाएँ" },
  sd_rank_line:    { en: "Rank #{r} of {n} · top {p}% · {c} tests taken", hi: "{n} में से रैंक #{r} · टॉप {p}% · {c} टेस्ट दिए" },
  sd_tests_acc:    { en: "{n} tests · {a}% accuracy", hi: "{n} टेस्ट · {a}% सटीकता" },
  sd_no_tests_yet: { en: "No tests published yet.", hi: "अभी कोई टेस्ट नहीं आया है।" },
  sd_all_attempted:{ en: "You've attempted every published test. New ones land here.", hi: "जो भी टेस्ट आए हैं, आप सब दे चुके हैं। नए यहीं दिखेंगे।" },
  sd_less:         { en: "Less", hi: "कम" },
  sd_more:         { en: "More", hi: "ज़्यादा" },
  sd_since:        { en: "Since {d}", hi: "{d} से" },
  sd_day:          { en: "day", hi: "दिन" },
  sd_days:         { en: "days", hi: "दिन" },
  sd_in_test:      { en: "in {x}", hi: "{x} में" },
  sd_ranked_once:  { en: "ranked once others attempt", hi: "दूसरों के देने पर रैंक बनेगी" },
  sd_no_activity:  { en: "no activity", hi: "कोई गतिविधि नहीं" },
  sd_n_tests:      { en: "{n} tests", hi: "{n} टेस्ट" },
  sd_standalone:   { en: "Standalone test", hi: "अलग टेस्ट" },
  sd_other_tests:  { en: "Other tests", hi: "अन्य टेस्ट" },
  sd_group_tests:  { en: "{n} tests", hi: "{n} टेस्ट" },
  sd_group_one:    { en: "1 test", hi: "1 टेस्ट" },

  /* --- dashboard: the greeting, the quotes and the stat sub-labels --- */
  sd_morning:      { en: "Good morning", hi: "सुप्रभात" },
  sd_afternoon:    { en: "Good afternoon", hi: "नमस्कार" },
  sd_evening:      { en: "Good evening", hi: "शुभ संध्या" },
  sd_aspirant:     { en: "Aspirant", hi: "अभ्यर्थी" },
  sd_q1: { en: "Consistency beats intensity. Show up today.", hi: "तेज़ी से ज़्यादा नियमितता काम आती है। आज बैठिए।" },
  sd_q2: { en: "Every mock is a rehearsal for the real day.", hi: "हर मॉक असली दिन की रिहर्सल है।" },
  sd_q3: { en: "Small daily progress compounds into ranks.", hi: "रोज़ की छोटी प्रगति ही रैंक बनती है।" },
  sd_q4: { en: "Revise what you learn, or you'll relearn what you forgot.", hi: "जो पढ़ा है उसे दोहराइए, वरना भूला हुआ फिर से पढ़ना पड़ेगा।" },
  sd_q5: { en: "Discipline today, designation tomorrow.", hi: "आज अनुशासन, कल पद।" },
  sd_next_eyebrow: { en: "Today's plan", hi: "आज की योजना" },
  sd_next_title: { en: "Do this next", hi: "अब यह करें" },
  sd_na_test: { en: "Attempt your next mock", hi: "अगला मॉक टेस्ट दें" },
  sd_na_review: { en: "Review {n} mistakes from your last test", hi: "पिछले टेस्ट की {n} ग़लतियाँ दोहराएँ" },
  sd_na_review_cta: { en: "Review", hi: "दोहराएँ" },
  sd_na_pyq: { en: "Strengthen {s} with PYQs", hi: "PYQ से {s} मज़बूत करें" },
  sd_na_pyq_d: { en: "Your accuracy here is {n}% — practise previous-year questions", hi: "यहाँ आपकी सटीकता {n}% है — पिछले वर्षों के प्रश्नों का अभ्यास करें" },
  sd_na_pyq_cta: { en: "Practise", hi: "अभ्यास करें" },
  sd_na_browse: { en: "Browse the test series", hi: "टेस्ट सीरीज़ देखें" },
  sd_na_browse_d: { en: "You've attempted every available test — see what's coming next", hi: "आपने सभी उपलब्ध टेस्ट दे दिए हैं — देखें आगे क्या आ रहा है" },
  sd_ready_eyebrow: { en: "Exam readiness", hi: "परीक्षा तैयारी" },
  sd_ready_title: { en: "How ready are you?", hi: "आप कितने तैयार हैं?" },
  sd_ready_low: { en: "Building the base", hi: "नींव बन रही है" },
  sd_ready_mid: { en: "Getting there", hi: "सही दिशा में" },
  sd_ready_high: { en: "Exam-ready form", hi: "परीक्षा के लिए तैयार" },
  sd_ready_score: { en: "Score", hi: "अंक" },
  sd_ready_acc: { en: "Accuracy", hi: "सटीकता" },
  sd_ready_reg: { en: "Active days", hi: "सक्रिय दिन" },
  sd_goal_eyebrow: { en: "This week", hi: "इस सप्ताह" },
  sd_goal_title: { en: "Weekly goal", hi: "साप्ताहिक लक्ष्य" },
  sd_goal_set: { en: "Set weekly goal", hi: "साप्ताहिक लक्ष्य तय करें" },
  sd_goal_less: { en: "Lower the goal", hi: "लक्ष्य घटाएँ" },
  sd_goal_more: { en: "Raise the goal", hi: "लक्ष्य बढ़ाएँ" },
  sd_goal_unit: { en: "tests this week", hi: "टेस्ट इस सप्ताह" },
  sd_goal_met: { en: "Goal reached — great consistency this week!", hi: "लक्ष्य पूरा — इस सप्ताह शानदार निरंतरता!" },
  sd_goal_left: { en: "{n} more tests to reach this week's goal", hi: "इस सप्ताह के लक्ष्य के लिए {n} टेस्ट और" },
  sd_d_mo: { en: "M", hi: "सो" },
  sd_d_tu: { en: "T", hi: "मं" },
  sd_d_we: { en: "W", hi: "बु" },
  sd_d_th: { en: "T", hi: "गु" },
  sd_d_fr: { en: "F", hi: "शु" },
  sd_d_sa: { en: "S", hi: "श" },
  sd_d_su: { en: "S", hi: "र" },
  sd_days_target: { en: "days to your target", hi: "दिन बाक़ी हैं लक्ष्य में" },
  sd_days_to:     { en: "{n} days to {x}", hi: "{x} में {n} दिन बाक़ी" },
  sd_just_start:  { en: "just getting started", hi: "अभी शुरुआत है" },
  sd_keep_going:  { en: "keep going", hi: "लगे रहिए" },
  sd_across_all:  { en: "across all attempts", hi: "सभी प्रयासों में" },
  sd_vs_last:     { en: "vs last test", hi: "पिछले टेस्ट के मुक़ाबले" },
  sd_practise_today: { en: "practise today to start one", hi: "आज अभ्यास कीजिए, सिलसिला शुरू हो" },
  sd_active_days: { en: "active days total", hi: "कुल सक्रिय दिन" },
  sd_best_n:      { en: "best", hi: "सर्वश्रेष्ठ" },
  sd_streak_days: { en: "{n}-day streak", hi: "{n} दिन लगातार" },
  sd_start_chain: { en: "Take a test today to start one.", hi: "आज एक टेस्ट दीजिए, सिलसिला शुरू कीजिए।" },
  sd_keep_chain:  { en: "Don't break the chain — practise today!", hi: "सिलसिला मत तोड़िए — आज अभ्यास कीजिए!" },
  sd_accuracy_of: { en: "{n}% accuracy", hi: "{n}% सटीकता" },

  /* --- dashboard: everything that was still sitting in the JSX in English.
     A Hindi sidebar around English panels was the whole complaint. --- */
  sd_secwise:      { en: "Section-wise", hi: "सेक्शन-वार" },
  sd_nosec:        { en: "No section breakdown was recorded for this attempt.", hi: "इस प्रयास का सेक्शन-वार ब्योरा दर्ज नहीं हुआ।" },
  sd_revise_first: { en: "Revise first", hi: "पहले यह दोहराइए" },
  sd_reattempt:    { en: "Re-attempt", hi: "दोबारा दीजिए" },
  sd_first_mock:   { en: "Your first mock is waiting", hi: "आपका पहला मॉक इंतज़ार में है" },
  sd_tests_att:    { en: "Tests attempted", hi: "दिए गए टेस्ट" },
  sd_avg_score:    { en: "Average score", hi: "औसत स्कोर" },
  sd_best_pct:     { en: "Best percentile", hi: "सर्वश्रेष्ठ पर्सेंटाइल" },
  sd_streak_l:     { en: "Study streak", hi: "लगातार पढ़ाई" },
  sd_trajectory:   { en: "Your trajectory", hi: "आपकी दिशा" },
  sd_trend_l:      { en: "Score & percentile trend", hi: "स्कोर और पर्सेंटाइल की चाल" },
  sd_view_full:    { en: "View full analysis", hi: "पूरा विश्लेषण देखिए" },
  sd_pickup:       { en: "Pick up where you left", hi: "जहाँ छोड़ा था, वहीं से" },
  sd_start:        { en: "Start", hi: "शुरू कीजिए" },
  sd_str_focus:    { en: "Strengths & focus", hi: "मज़बूती और ध्यान" },
  sd_where_stand:  { en: "Where you stand", hi: "आप कहाँ खड़े हैं" },
  sd_strongest:    { en: "Strongest", hi: "सबसे मज़बूत" },
  sd_needs_work:   { en: "Needs work", hi: "मेहनत चाहिए" },
  sd_last12:       { en: "Last 12 weeks", hi: "पिछले 12 हफ़्ते" },
  sd_activity:     { en: "Study activity", hi: "पढ़ाई की गतिविधि" },
  sd_your_access:  { en: "Your access", hi: "आपका एक्सेस" },
  sd_search_tests: { en: "Search tests…", hi: "टेस्ट खोजिए…" },
  sd_sort_recent:  { en: "Sort: Most recent", hi: "क्रम: सबसे नए" },
  sd_sort_score:   { en: "Sort: Highest score", hi: "क्रम: सबसे ज़्यादा स्कोर" },
  sd_sort_rank:    { en: "Sort: Best rank", hi: "क्रम: सर्वश्रेष्ठ रैंक" },
  sd_start_test:   { en: "Start test", hi: "टेस्ट शुरू कीजिए" },
  sd_rem_set:      { en: "Reminder set", hi: "रिमाइंडर लगा है" },
  sd_set_rem:      { en: "Set reminder", hi: "रिमाइंडर लगाइए" },
  sd_score:        { en: "Score", hi: "स्कोर" },
  sd_view_anal:    { en: "View analysis", hi: "विश्लेषण देखिए" },
  sd_no_anal:      { en: "No analytics yet", hi: "अभी कोई विश्लेषण नहीं" },
  sd_tests_taken:  { en: "Tests taken", hi: "दिए गए टेस्ट" },
  sd_avg_score_s:  { en: "Avg score", hi: "औसत स्कोर" },
  sd_avg_acc:      { en: "Avg accuracy", hi: "औसत सटीकता" },
  sd_total_time:   { en: "Total time", hi: "कुल समय" },
  sd_trend_time:   { en: "Score & percentile over time", hi: "समय के साथ स्कोर और पर्सेंटाइल" },
  sd_ph_eb: { en: "Your performance story", hi: "आपके प्रदर्शन की कहानी" },
  sd_ph_up: { en: "You're up {d}% since your first tests — the climb is real.", hi: "पहले टेस्ट से अब तक {d}% की बढ़त — मेहनत रंग ला रही है।" },
  sd_ph_down: { en: "Down {d}% from your early tests — time to regroup and push back.", hi: "शुरुआती टेस्ट से {d}% नीचे — फिर से संभलने और आगे बढ़ने का समय।" },
  sd_ph_flat: { en: "Holding steady around {a}% — the next jump is one focused week away.", hi: "लगभग {a}% पर स्थिर — अगली छलांग बस एक केंद्रित सप्ताह दूर है।" },
  sd_ph_sub: { en: "{n} tests · {h} hours of exam practice", hi: "{n} टेस्ट · {h} घंटे का परीक्षा अभ्यास" },
  sd_ph_best: { en: "Best score", hi: "सर्वश्रेष्ठ स्कोर" },
  sd_st_play: { en: "Play my story", hi: "मेरी कहानी चलाएँ" },
  sd_st_title: { en: "My prep story", hi: "मेरी तैयारी की कहानी" },
  sd_st_pause: { en: "Pause", hi: "रोकें" },
  sd_st_resume: { en: "Play", hi: "चलाएँ" },
  sd_st_prev: { en: "Previous", hi: "पिछला" },
  sd_st_next: { en: "Next", hi: "अगला" },
  sd_st_intro_eb: { en: "So far", hi: "अब तक" },
  sd_st_tests: { en: "tests taken", hi: "टेस्ट दिए" },
  sd_st_intro_h: { en: "{name}, this is how your preparation has gone.", hi: "{name}, ऐसी रही है आपकी तैयारी।" },
  sd_st_intro_d: { en: "{h} hours spent solving under exam conditions.", hi: "परीक्षा जैसी परिस्थिति में {h} घंटे हल करने में लगाए।" },
  sd_st_journey_eb: { en: "Your climb", hi: "आपकी चढ़ाई" },
  sd_st_best: { en: "best score", hi: "सर्वश्रेष्ठ स्कोर" },
  sd_st_journey_h: { en: "You started at {a}% and hit {b}% at your best.", hi: "आपने {a}% से शुरुआत की और सबसे अच्छा {b}% रहा।" },
  sd_st_journey_up: { en: "Your recent tests average {d}% higher than your first ones.", hi: "हाल के टेस्ट का औसत शुरुआती टेस्ट से {d}% ऊपर है।" },
  sd_st_journey_dn: { en: "Recent tests dipped a little — every topper has these weeks.", hi: "हाल के टेस्ट थोड़े नीचे रहे — हर टॉपर के ऐसे सप्ताह आते हैं।" },
  sd_st_qs_eb: { en: "Questions faced", hi: "हल किए प्रश्न" },
  sd_st_answered: { en: "questions answered", hi: "प्रश्नों के उत्तर दिए" },
  sd_st_qs_h: { en: "{c} of them right — {p}% hit rate.", hi: "उनमें से {c} सही — {p}% सटीकता।" },
  sd_st_qs_d: { en: "{w} went wrong and {s} were left blank. Each wrong one is a lesson waiting in your solutions.", hi: "{w} ग़लत हुए और {s} छोड़े गए। हर ग़लत उत्तर आपके हल में एक सबक है।" },
  sd_st_strong_eb: { en: "Your stronghold", hi: "आपका मज़बूत गढ़" },
  sd_st_strong_h: { en: "{s} is where you shine.", hi: "{s} में आप सबसे आगे हैं।" },
  sd_st_strong_d: { en: "Keep it warm with a quick revision every week.", hi: "हर सप्ताह छोटा रिवीज़न करके इसे बनाए रखें।" },
  sd_st_weak_eb: { en: "Biggest opportunity", hi: "सबसे बड़ा अवसर" },
  sd_st_weak_h: { en: "{s} holds your easiest marks to gain.", hi: "{s} में सबसे आसानी से अंक बढ़ सकते हैं।" },
  sd_st_weak_d: { en: "Practise its previous-year questions and watch this number rise.", hi: "इसके पिछले वर्षों के प्रश्नों का अभ्यास करें और यह अंक बढ़ते देखें।" },
  sd_st_pct_eb: { en: "Among all aspirants", hi: "सभी अभ्यर्थियों में" },
  sd_st_pct_u: { en: "best percentile", hi: "सर्वश्रेष्ठ पर्सेंटाइल" },
  sd_st_pct_h: { en: "You've outscored {p}% of the people who took the same test.", hi: "उसी टेस्ट में आपने {p}% लोगों से बेहतर किया।" },
  sd_st_rank_d: { en: "Best rank so far: #{r}.", hi: "अब तक की सर्वश्रेष्ठ रैंक: #{r}।" },
  sd_st_out_eb: { en: "Next chapter", hi: "अगला अध्याय" },
  sd_st_target: { en: "your next target", hi: "आपका अगला लक्ष्य" },
  sd_st_out_h: { en: "Beat your best by 5 points.", hi: "अपने सर्वश्रेष्ठ को 5 अंक से पार करें।" },
  sd_st_out_d: { en: "One more full mock this week gets you closer.", hi: "इस सप्ताह एक और पूरा मॉक आपको और क़रीब ले जाएगा।" },
  sd_st_cta: { en: "Take the next test", hi: "अगला टेस्ट दें" },
  sd_st_replay: { en: "Replay", hi: "फिर से देखें" },
  sd_tr_metric: { en: "Metric", hi: "माप" },
  sd_tr_range: { en: "Range", hi: "अवधि" },
  sd_tr_score: { en: "Score", hi: "स्कोर" },
  sd_tr_acc: { en: "Accuracy", hi: "सटीकता" },
  sd_tr_pct: { en: "Percentile", hi: "पर्सेंटाइल" },
  sd_tr_all: { en: "All", hi: "सभी" },
  sd_tr_avg: { en: "Avg", hi: "औसत" },
  sd_tr_nopct: { en: "No percentile yet", hi: "अभी पर्सेंटाइल नहीं" },
  sd_tr_nopct_d: { en: "Percentile appears once enough aspirants take the same test.", hi: "पर्याप्त अभ्यर्थियों के वही टेस्ट देने पर पर्सेंटाइल दिखेगा।" },
  sd_dna_eb: { en: "Answer DNA", hi: "उत्तर डीएनए" },
  sd_dna_title: { en: "How you answer", hi: "आप कैसे उत्तर देते हैं" },
  sd_dna_note: { en: "Across all {n} questions you've faced.", hi: "आपके सामने आए सभी {n} प्रश्नों में।" },
  sd_dna_c: { en: "correct", hi: "सही" },
  sd_dna_w: { en: "wrong", hi: "ग़लत" },
  sd_dna_s: { en: "skipped", hi: "छोड़े" },
  sd_dna_hit: { en: "right when you answer", hi: "उत्तर देने पर सही" },
  sd_dna_rate: { en: "of questions attempted", hi: "प्रश्नों का प्रयास" },
  sd_dna_ratio: { en: "wrong for every 10 right", hi: "हर 10 सही पर ग़लत" },
  sd_tl_eb: { en: "Every attempt", hi: "हर प्रयास" },
  sd_tl_title: { en: "Your test timeline", hi: "आपकी टेस्ट टाइमलाइन" },
  sd_tl_hint: { en: "Newest first · tap a test for its full report", hi: "नए पहले · पूरी रिपोर्ट के लिए टेस्ट पर टैप करें" },
  sd_tl_best: { en: "Best", hi: "सर्वश्रेष्ठ" },
  sd_hh_done: { en: "Today's test is done — you're ahead of yesterday.", hi: "आज का टेस्ट हो गया — आप कल से एक कदम आगे हैं।" },
  sd_hh_keep: { en: "Your {n}-day streak is on the line — one test today keeps it alive.", hi: "आपकी {n} दिन की लय दाँव पर है — आज एक टेस्ट इसे बनाए रखेगा।" },
  sd_hh_start: { en: "A fresh day. One test today starts a new streak.", hi: "नया दिन। आज एक टेस्ट से नई लय शुरू करें।" },
  sd_hh_streak: { en: "{n}-day streak", hi: "{n} दिन की लय" },
  sd_hh_mission: { en: "Start today's mission", hi: "आज का मिशन शुरू करें" },
  sd_hh_browse: { en: "Find a test", hi: "टेस्ट चुनें" },
  sd_hh_brief: { en: "Today's briefing", hi: "आज की ब्रीफ़िंग" },
  sd_hb_hello_h: { en: "{name}, here's your day in 30 seconds.", hi: "{name}, 30 सेकंड में आपका आज का दिन।" },
  sd_hb_days_u: { en: "days to {x}", hi: "दिन बाक़ी · {x}" },
  sd_hb_streak_eb: { en: "Your streak", hi: "आपकी लय" },
  sd_hb_streak_on: { en: "Don't break the chain — one test today keeps it going.", hi: "कड़ी मत टूटने दीजिए — आज एक टेस्ट इसे जारी रखेगा।" },
  sd_hb_streak_off: { en: "Today can be day one. Start the chain.", hi: "आज पहला दिन बन सकता है। कड़ी शुरू कीजिए।" },
  sd_hb_streak_d: { en: "{n} active days in the last 12 weeks.", hi: "पिछले 12 सप्ताह में {n} सक्रिय दिन।" },
  sd_hb_week_eb: { en: "This week", hi: "इस सप्ताह" },
  sd_hb_ready_eb: { en: "Exam readiness", hi: "परीक्षा की तैयारी" },
  sd_hb_ready_u: { en: "out of 100", hi: "100 में से" },
  sd_hb_ready_d: { en: "Recent score {s}% · accuracy {a}% · {r} active days in 4 weeks", hi: "हाल का स्कोर {s}% · सटीकता {a}% · 4 सप्ताह में {r} सक्रिय दिन" },
  sd_hb_focus_eb: { en: "Focus area", hi: "फ़ोकस क्षेत्र" },
  sd_hb_focus_h: { en: "Today's focus: {s}", hi: "आज का फ़ोकस: {s}" },
  sd_hb_focus_d: { en: "A few previous-year questions here will lift your score the fastest.", hi: "यहाँ पिछले वर्षों के कुछ प्रश्न आपका स्कोर सबसे तेज़ी से बढ़ाएँगे।" },
  sd_hb_mis_eb: { en: "Today's mission", hi: "आज का मिशन" },
  sd_hb_mis_u: { en: "questions · {m} min", hi: "प्रश्न · {m} मिनट" },
  sd_hb_mis_d: { en: "Finish it today to keep your streak and weekly goal on track.", hi: "आज पूरा करें, ताकि लय और साप्ताहिक लक्ष्य दोनों बने रहें।" },
  sd_hb_none_u: { en: "all tests attempted", hi: "सभी टेस्ट दिए जा चुके" },
  sd_hb_none_h: { en: "You're all caught up on tests.", hi: "आपने सभी उपलब्ध टेस्ट दे दिए हैं।" },
  sd_hb_none_d: { en: "Sharpen your weakest topic with previous-year questions.", hi: "पिछले वर्षों के प्रश्नों से अपने कमज़ोर विषय को धार दें।" },
  sd_hb_go: { en: "Start now", hi: "अभी शुरू करें" },
  sd_hb_pyq: { en: "Practise PYQs", hi: "PYQ अभ्यास करें" },
  sd_qs_eb: { en: "Daily quests", hi: "दैनिक लक्ष्य" },
  sd_qs_title: { en: "Today's quests", hi: "आज के लक्ष्य" },
  sd_qs_done: { en: "{d} of {n} done", hi: "{n} में से {d} पूरे" },
  sd_qs_all: { en: "All of today's quests done — superb!", hi: "आज के सारे लक्ष्य पूरे — शानदार!" },
  sd_qs_tick: { en: "Done", hi: "पूरा" },
  sd_hm_active: { en: "active days", hi: "सक्रिय दिन" },
  sd_hm_tests: { en: "tests in 12 weeks", hi: "12 सप्ताह में टेस्ट" },
  sd_hm_best: { en: "longest streak", hi: "सबसे लंबी लय" },
  sd_hm_today: { en: "Today", hi: "आज" },
  sd_ts_eb: { en: "Your test arena", hi: "आपका टेस्ट अखाड़ा" },
  sd_ts_h: { en: "{d} of {n} tests conquered — keep the run going.", hi: "{n} में से {d} टेस्ट जीत लिए — सिलसिला जारी रखें।" },
  sd_ts_h_all: { en: "Every available test conquered!", hi: "सभी उपलब्ध टेस्ट जीत लिए!" },
  sd_ts_h_empty: { en: "Your tests will appear here.", hi: "आपके टेस्ट यहाँ दिखेंगे।" },
  sd_ts_left: { en: "{n} waiting for you", hi: "{n} आपका इंतज़ार कर रहे हैं" },
  sd_ts_next_in: { en: "next scheduled paper in {n} days", hi: "अगला निर्धारित पेपर {n} दिन में" },
  sd_ts_next_today: { en: "a scheduled paper opens today", hi: "आज एक निर्धारित पेपर खुलेगा" },
  sd_ts_rems: { en: "{n} reminders on", hi: "{n} रिमाइंडर लगे हैं" },
  sd_ts_rem1: { en: "1 reminder on", hi: "1 रिमाइंडर लगा है" },
  sd_ts_progress: { en: "Series progress", hi: "सीरीज़ की प्रगति" },
  sd_ts_progress_d: { en: "{d} of {n} available tests attempted", hi: "{n} उपलब्ध टेस्ट में से {d} दिए" },
  sd_ts_surprise: { en: "Surprise me", hi: "कोई भी चुनें" },
  sd_ts_picked: { en: "Picked", hi: "चुना गया" },
  sd_ts_upnext: { en: "Up next", hi: "अगला" },
  sd_ts_wait: { en: "New papers land here as they are published.", hi: "नए पेपर प्रकाशित होते ही यहाँ आएँगे।" },
  sd_ts_wait_up: { en: "Set reminders for the scheduled papers below.", hi: "नीचे निर्धारित पेपरों के लिए रिमाइंडर लगाएँ।" },
  sd_ts_tab_a: { en: "Available", hi: "उपलब्ध" },
  sd_ts_tab_u: { en: "Upcoming", hi: "आने वाले" },
  sd_ts_tab_d: { en: "Attempted", hi: "दिए हुए" },
  sd_ts_f_all: { en: "All", hi: "सभी" },
  sd_ts_f_todo: { en: "Not taken", hi: "बाक़ी" },
  sd_ts_f_done: { en: "Taken", hi: "दिए हुए" },
  sd_ts_f_none: { en: "No tests match this filter.", hi: "इस फ़िल्टर में कोई टेस्ट नहीं।" },
  sd_ts_done_of: { en: "{d}/{n} done", hi: "{d}/{n} पूरे" },
  sd_ts_marks: { en: "marks", hi: "अंक" },
  sd_ts_best_try: { en: "Your best score on this test", hi: "इस टेस्ट में आपका सर्वश्रेष्ठ स्कोर" },
  sd_ts_today: { en: "Today", hi: "आज" },
  sd_ts_tomorrow: { en: "Tomorrow", hi: "कल" },
  sd_ts_in_days: { en: "In {n} days", hi: "{n} दिन में" },
  sd_mt_eb: { en: "Your study library", hi: "आपकी अध्ययन लाइब्रेरी" },
  sd_mt_h: { en: "{n} resources, ready when you are.", hi: "{n} संसाधन, जब चाहें तब पढ़ें।" },
  sd_mt_explored: { en: "Library explored", hi: "लाइब्रेरी कितनी देखी" },
  sd_mt_explored_d: { en: "{d} of {n} opened on this device", hi: "इस डिवाइस पर {n} में से {d} खोले" },
  sd_mt_pick: { en: "Pick for today", hi: "आज के लिए चुना" },
  sd_mt_pick_focus: { en: "For your focus area", hi: "आपके फ़ोकस विषय के लिए" },
  sd_mt_pick_why: { en: "{s} is among your weaker subjects in tests.", hi: "टेस्ट में {s} आपके कमज़ोर विषयों में है।" },
  sd_mt_read: { en: "Start reading", hi: "पढ़ना शुरू करें" },
  sd_mt_watch: { en: "Watch", hi: "देखें" },
  sd_mt_all_seen: { en: "You've opened everything here!", hi: "आपने यहाँ सब कुछ खोल लिया है!" },
  sd_mt_all_seen_d: { en: "Revisit your weak subjects — a second read sticks better.", hi: "कमज़ोर विषय दोबारा पढ़ें — दूसरी बार पढ़ा ज़्यादा याद रहता है।" },
  sd_mt_recent: { en: "Recently opened", hi: "हाल में खोले" },
  sd_mt_all_subj: { en: "All subjects", hi: "सभी विषय" },
  sd_mt_none: { en: "Nothing here for this subject yet.", hi: "इस विषय में अभी कुछ नहीं है।" },
  sd_mt_new: { en: "New", hi: "नया" },
  sd_mt_focus: { en: "Your focus", hi: "आपका फ़ोकस" },
  sd_mt_plan: { en: "In your plan", hi: "आपके प्लान में" },
  sd_mt_opened: { en: "Opened", hi: "खोला" },
  sd_lb_eb: { en: "Your standing", hi: "आपकी स्थिति" },
  sd_lb_top: { en: "Top {p}% of aspirants", hi: "शीर्ष {p}% अभ्यर्थियों में" },
  sd_lb_avg: { en: "{a}% average", hi: "{a}% औसत" },
  sd_lb_tests: { en: "{n} tests", hi: "{n} टेस्ट" },
  sd_lb_h_none: { en: "Your rank is one test away.", hi: "आपकी रैंक बस एक टेस्ट दूर है।" },
  sd_lb_next: { en: "Next target", hi: "अगला लक्ष्य" },
  sd_lb_gap: { en: "{g}% behind #{r}", hi: "#{r} से {g}% पीछे" },
  sd_lb_gap_d: { en: "Lift your average a little to overtake {n}.", hi: "औसत थोड़ा बढ़ाइए और {n} से आगे निकलिए।" },
  sd_lb_crown: { en: "You hold the #1 spot!", hi: "आप #1 पर हैं!" },
  sd_lb_crown_d: { en: "Keep testing to defend the crown.", hi: "ताज बचाए रखने के लिए टेस्ट देते रहिए।" },
  sd_lb_join: { en: "Join the board", hi: "बोर्ड पर आइए" },
  sd_lb_join_d: { en: "Finish a test to get your first rank.", hi: "पहली रैंक के लिए एक टेस्ट पूरा कीजिए।" },
  sd_lb_you: { en: "YOU", hi: "आप" },
  sd_lb_nomatch: { en: "No aspirant matches \"{q}\"", hi: "\"{q}\" से कोई अभ्यर्थी नहीं मिला" },
  sd_lb_only3: { en: "Only the podium so far.", hi: "अभी केवल शीर्ष तीन हैं।" },
  sd_bt_eb: { en: "Your batches", hi: "आपके बैच" },
  sd_bt_h: { en: "{n} active batches", hi: "{n} सक्रिय बैच" },
  sd_bt_h1: { en: "1 active batch", hi: "1 सक्रिय बैच" },
  sd_bt_done: { en: "{d} of {n} tests done across batches", hi: "सभी बैच में {n} में से {d} टेस्ट पूरे" },
  sd_bt_soonest: { en: "nearest expiry in {n} days", hi: "सबसे नज़दीकी समाप्ति {n} दिन में" },
  sd_bt_k_prog: { en: "overall progress", hi: "कुल प्रगति" },
  sd_bt_k_left: { en: "tests left", hi: "बाक़ी टेस्ट" },
  sd_bt_next: { en: "Next:", hi: "अगला:" },
  sd_bt_time: { en: "Validity used", hi: "वैधता कितनी बीती" },
  sd_rf_to_go: { en: "₹{n} more to unlock withdrawal", hi: "निकासी खुलने में ₹{n} और" },
  sd_rf_ready: { en: "Withdrawal amount reached", hi: "निकासी राशि पूरी" },
  sd_rf_ms_eb: { en: "Referral milestones", hi: "रेफ़रल पड़ाव" },
  sd_rf_ms_h: { en: "Friends who bought a series", hi: "जिन दोस्तों ने सीरीज़ ख़रीदी" },
  sd_rf_ms_n: { en: "{n} friends", hi: "{n} दोस्त" },
  sd_rf_ms_1: { en: "Spark", hi: "चिंगारी" },
  sd_rf_ms_3: { en: "Circle", hi: "मंडली" },
  sd_rf_ms_5: { en: "Guide", hi: "मार्गदर्शक" },
  sd_rf_ms_10: { en: "Mentor", hi: "गुरु" },
  fb_eb: { en: "Talk to us", hi: "हमसे कहिए" },
  fb_hero_h: { en: "Every message is read by a real person.", hi: "हर संदेश एक असली व्यक्ति पढ़ता है।" },
  fb_hero_d: { en: "Report a problem, flag a question, or tell us what would help.", hi: "कोई समस्या बताइए, किसी प्रश्न पर ध्यान दिलाइए, या बताइए क्या मदद करेगा।" },
  fb_k_sent: { en: "sent", hi: "भेजे" },
  fb_k_replied: { en: "replied", hi: "जवाब मिले" },
  fb_k_fixed: { en: "resolved", hi: "सुलझे" },
  fb_r_1: { en: "Very poor", hi: "बहुत ख़राब" },
  fb_r_2: { en: "Not great", hi: "ठीक नहीं" },
  fb_r_3: { en: "Okay", hi: "ठीक-ठाक" },
  fb_r_4: { en: "Good", hi: "अच्छा" },
  fb_r_5: { en: "Loving it!", hi: "बहुत बढ़िया!" },
  fb_thanks_h: { en: "Thank you — message received!", hi: "धन्यवाद — संदेश मिल गया!" },
  fb_thanks_d: { en: "We'll look into it and reply here. You can follow its status on the right.", hi: "हम इसे देखेंगे और यहीं जवाब देंगे। इसकी स्थिति दाईं ओर देख सकते हैं।" },
  fb_another: { en: "Send another", hi: "एक और भेजिए" },
  mh_eb_essay: { en: "Essay room", hi: "निबंध कक्ष" },
  mh_h_start_essay: { en: "Your first essay PYQ is waiting.", hi: "आपका पहला निबंध प्रश्न इंतज़ार कर रहा है।" },
  mh_h_start_gs: { en: "Your first {p} question is waiting.", hi: "{p} का पहला प्रश्न इंतज़ार कर रहा है।" },
  mh_h_mid: { en: "{d} of {n} PYQs done — keep the pen moving.", hi: "{n} में से {d} प्रश्न पूरे — क़लम चलती रहे।" },
  mh_h_all: { en: "Every PYQ done — now revise your stars.", hi: "सारे प्रश्न पूरे — अब अपने तारांकित दोहराइए।" },
  mh_streak: { en: "{n}-day streak", hi: "{n} दिन की लय" },
  mh_streak0: { en: "Start a streak today", hi: "आज से लय शुरू कीजिए" },
  mh_starred: { en: "{n} starred", hi: "{n} तारांकित" },
  mh_notes: { en: "{n} notes", hi: "{n} नोट्स" },
  mh_note1: { en: "1 note", hi: "1 नोट" },
  mh_prog: { en: "Paper progress", hi: "पेपर की प्रगति" },
  mh_prog_d_essay: { en: "{t} of {n} themes fully done", hi: "{n} में से {t} थीम पूरी" },
  mh_prog_d_gs: { en: "{t} of {n} topics fully done", hi: "{n} में से {t} विषय पूरे" },
  mh_week: { en: "Writing days this week", hi: "इस हफ़्ते के लेखन दिन" },
  mh_next: { en: "Up next", hi: "अगला" },
  mh_go_essay: { en: "Read toppers, then write", hi: "टॉपर पढ़िए, फिर लिखिए" },
  mh_go_gs: { en: "Open the question", hi: "प्रश्न खोलिए" },
  mh_done_h: { en: "All caught up!", hi: "सब पूरा!" },
  mh_done_d: { en: "Star the ones worth a second read.", hi: "जो दोबारा पढ़ने लायक हों, उन्हें तारांकित कीजिए।" },
  sd_diagnosis:    { en: "Diagnosis", hi: "निदान" },
  sd_subj_map:     { en: "Subject strength map", hi: "विषय मज़बूती का नक़्शा" },
  sd_subj_sub:     { en: "Accuracy across subjects, averaged over all attempts.", hi: "सभी प्रयासों के औसत पर, हर विषय में सटीकता।" },
  sd_not_enough:   { en: "Not enough data yet", hi: "अभी इतने आँकड़े नहीं" },
  sd_benchmark:    { en: "Benchmark", hi: "तुलना" },
  sd_vs:           { en: "You vs batch vs topper", hi: "आप बनाम बैच बनाम टॉपर" },
  sd_ahead:        { en: "You're ahead of the pack", hi: "आप सबसे आगे हैं" },
  sd_ahead_d:      { en: "Nobody else has attempted your tests yet, so there is no honest comparison to draw.", hi: "आपके टेस्ट अभी किसी और ने नहीं दिए, इसलिए ईमानदार तुलना बनती ही नहीं।" },
  sd_subjwise:     { en: "Subject-wise", hi: "विषय-वार" },
  sd_bands:        { en: "Strong / Average / Weak", hi: "मज़बूत / औसत / कमज़ोर" },
  sd_bands_sub:    { en: "Each subject graded by your accuracy.", hi: "हर विषय आपकी सटीकता के आधार पर।" },
  sd_no_subj:      { en: "No subject data yet", hi: "अभी विषय के आँकड़े नहीं" },
  sd_timemgmt:     { en: "Time management", hi: "समय प्रबंधन" },
  sd_avg_time_q:   { en: "Avg time per question", hi: "हर सवाल पर औसत समय" },
  sd_trend_down:   { en: "Trending down means you're getting faster.", hi: "नीचे जाती रेखा का मतलब आप तेज़ हो रहे हैं।" },
  sd_action_plan:  { en: "Action plan", hi: "कार्य योजना" },
  sd_focus_next:   { en: "What to focus on next", hi: "अब किस पर ध्यान दें" },
  sd_plan_sub:     { en: "Built from your performance across all attempts.", hi: "आपके सभी प्रयासों के प्रदर्शन से बनी।" },
  sd_prio_subj:    { en: "Priority subjects", hi: "प्राथमिकता वाले विषय" },
  sd_momentum:     { en: "Momentum", hi: "रफ़्तार" },
  sd_weakest_d:    { en: "Your weakest areas are {x}. Spend the next study cycle revising concepts and drilling 25–30 previous-year questions in each before your next mock.",
                     hi: "आपके सबसे कमज़ोर विषय {x} हैं। अगले चक्र में इनके कॉन्सेप्ट दोहराइए और हर एक पर 25–30 पिछले साल के सवाल लगाइए, तभी अगला मॉक दीजिए।" },
  sd_no_weak:      { en: "No subject is in the weak band right now — hold the standard and add difficulty rather than volume.",
                     hi: "अभी कोई विषय कमज़ोर श्रेणी में नहीं है — यही स्तर बनाए रखिए और मात्रा नहीं, कठिनाई बढ़ाइए।" },
  sd_moved_d:      { en: "Your score moved from {x} to {y}{p}. Keep the test–revise–retest loop going.",
                     hi: "आपका स्कोर {x} से {y} हुआ{p}। टेस्ट–रिवीज़न–दोबारा टेस्ट का सिलसिला चलाते रहिए।" },
  sd_best_pct_is:  { en: " and your best percentile is {p}", hi: " और आपका सर्वश्रेष्ठ पर्सेंटाइल {p} है" },
  sd_one_point_d:  { en: "You've scored {x} so far. One attempt is a data point, not a trend — take two more and this turns into a real trajectory.", hi: "अब तक आपका स्कोर {x} है। एक प्रयास आँकड़ा है, रुझान नहीं — दो और दीजिए, तब असली दिशा बनेगी।" },
  sd_no_batch:     { en: "No batch enrollment yet", hi: "अभी किसी बैच में नामांकन नहीं" },
  sd_see_avail:    { en: "See available tests", hi: "उपलब्ध टेस्ट देखिए" },
  sd_renew:        { en: "Renew access", hi: "एक्सेस रिन्यू कीजिए" },
  sd_renew_msg:    { en: "This enrollment has expired — contact us to renew", hi: "यह नामांकन समाप्त हो गया — रिन्यू के लिए हमसे संपर्क कीजिए" },
  sd_all_done:     { en: "All done — review analytics", hi: "सब हो गया — विश्लेषण देखिए" },
  sd_continue:     { en: "Continue", hi: "जारी रखिए" },
  sd_search_mat:   { en: "Search materials or subject…", hi: "सामग्री या विषय खोजिए…" },
  sd_no_mat:       { en: "No study material yet", hi: "अभी कोई अध्ययन सामग्री नहीं" },
  sd_included:     { en: "Included in your plan", hi: "आपके प्लान में शामिल" },
  sd_board_empty:  { en: "The board is empty", hi: "बोर्ड अभी ख़ाली है" },
  sd_share:        { en: "Share", hi: "शेयर" },
  sd_share_rank:   { en: "Share your rank", hi: "अपनी रैंक शेयर कीजिए" },
  sd_top_perf:     { en: "Top performers", hi: "शीर्ष प्रदर्शन" },
  sd_ranked_by:    { en: "Ranked by average score across all attempts", hi: "सभी प्रयासों के औसत स्कोर के आधार पर" },
  sd_find_asp:     { en: "Find an aspirant…", hi: "किसी अभ्यर्थी को खोजिए…" },
  sd_your_link:    { en: "Your invite link", hi: "आपका इनवाइट लिंक" },
  sd_loading_dash: { en: "Loading your dashboard…", hi: "आपका डैशबोर्ड लोड हो रहा है…" },
  sd_signout:      { en: "Sign out", hi: "साइन आउट" },
  sd_student:      { en: "Student", hi: "छात्र" },
  sd_open_menu:    { en: "Open menu", hi: "मेन्यू खोलिए" },
  sd_open_profile: { en: "Open profile", hi: "प्रोफ़ाइल खोलिए" },

  /* --- dashboard, second pass: paragraphs, errors and toasts the first
     sweep missed. Found by grepping the file for quoted English rather than
     by re-reading it -- the same method that caught these should catch the
     next round too, so run it again before assuming this list is final. */
  sd_first_mock_sub: { en: "Everything on this dashboard — your trend, subject map, rank and streak — is built from real attempts. Take one test and it all comes alive.",
                        hi: "इस डैशबोर्ड की हर चीज़ — आपकी स्कोर-चाल, विषय-नक़्शा, रैंक और लगातार पढ़ाई — असली प्रयासों से बनती है। एक टेस्ट दीजिए, और सब कुछ जीवंत हो उठेगा।" },
  /* The button used to read Start "{title}" -- a proper noun sitting inside
     quote marks, mid-sentence. In Hindi word order the verb moves to the end
     and the quoted phrase moves to the front, and a browser's own page
     translator does the same thing less carefully: it produced literal
     "{title}" शुरू करें with the closing quote stranded on its own line. The
     title now sits above the button as its own line (it can wrap or
     truncate freely there), and the button carries only this short,
     unconditional verb -- immune to that whole class of bug in any
     language. */
  sd_start_first:    { en: "Start this test", hi: "यह टेस्ट शुरू कीजिए" },
  sd_no_tests_published: { en: "No tests have been published yet. They'll appear here the moment your mentor adds one.",
                            hi: "अभी कोई टेस्ट प्रकाशित नहीं हुआ है। आपके मेंटॉर के जोड़ते ही यह यहाँ दिखेगा।" },
  sd_no_match:       { en: 'No test matches "{q}".', hi: '"{q}" से मिलता-जुलता कोई टेस्ट नहीं मिला।' },
  sd_none_scheduled: { en: "Nothing scheduled right now.", hi: "फ़िलहाल कुछ भी तय नहीं है।" },
  sd_none_attempted: { en: "You haven't attempted a test yet. Your reports will collect here.",
                        hi: "आपने अभी कोई टेस्ट नहीं दिया है। आपकी रिपोर्ट यहाँ जमा होंगी।" },
  sd_subj_empty:     { en: "Attempt a test and your subject-wise strengths appear here.",
                        hi: "एक टेस्ट दीजिए, और आपकी विषय-वार मज़बूती यहाँ दिखेगी।" },
  sd_qs:             { en: "Qs", hi: "प्रश्न" },
  sd_analytics_empty: { en: "Analytics are built entirely from your own attempts — nothing here is simulated. Take a test and this page fills in.",
                         hi: "विश्लेषण पूरी तरह आपके अपने प्रयासों से बनता है — यहाँ कुछ भी बनावटी नहीं है। एक टेस्ट दीजिए, यह पन्ना भर जाएगा।" },
  sd_radar_empty:    { en: "Attempt a full-length test covering several subjects to see this map.",
                        hi: "कई विषयों वाला एक पूरा टेस्ट दीजिए, तब यह नक़्शा दिखेगा।" },
  sd_appears_after_first: { en: "It appears after your first attempt.", hi: "यह आपके पहले प्रयास के बाद दिखेगा।" },
  sd_batch_empty_sub: { en: "When you join a course or batch, it shows up here with its validity and how far through the test plan you are.",
                         hi: "किसी कोर्स या बैच में जुड़ते ही, वह यहाँ अपनी वैधता और आपकी प्रगति के साथ दिखेगा।" },
  sd_leaderboard_empty: { en: "Rankings are computed from real attempts across all aspirants. Take a test and you'll be the first name on it.",
                           hi: "रैंकिंग सभी अभ्यर्थियों के असली प्रयासों से बनती है। एक टेस्ट दीजिए, आप उस पर पहला नाम होंगे।" },
  sd_not_on_board:   { en: "You're not on the board yet — attempt a test to be ranked.",
                        hi: "आप अभी बोर्ड पर नहीं हैं — रैंक पाने के लिए एक टेस्ट दीजिए।" },
  sd_first_scoring:  { en: "Your first result is still being scored.", hi: "आपका पहला नतीजा अभी बन रहा है।" },
  sd_session_expired:{ en: "Your session has expired. Please sign in again.", hi: "आपका सत्र समाप्त हो गया है। कृपया दोबारा साइन इन कीजिए।" },
  sd_server_unreachable: { en: "We couldn't reach the server.", hi: "हम सर्वर तक नहीं पहुँच सके।" },
  sd_review_load_failed: { en: "Could not load your review.", hi: "आपकी समीक्षा लोड नहीं हो सकी।" },
  sd_grade:          { en: "Grade {x}", hi: "ग्रेड {x}" },
  sd_time_taken:     { en: "Time taken", hi: "लिया गया समय" },
  sd_of_total:       { en: "of {x}", hi: "{x} में से" },
  sd_not_ranked:     { en: "not ranked yet", hi: "अभी रैंक नहीं" },
  sd_mat_empty_sub:  { en: "PDFs, notes and video links your mentor uploads will appear here.",
                        hi: "आपके मेंटॉर द्वारा डाले गए PDF, नोट्स और वीडियो लिंक यहाँ दिखेंगे।" },
  sd_full_access:    { en: "Full access", hi: "पूरा एक्सेस" },
  sd_ref_not_generated: { en: "Your referral code hasn't been generated yet. Reload the page.",
                           hi: "आपका रेफ़रल कोड अभी नहीं बना है। पेज रीलोड कीजिए।" },
  sd_reminder_set_for: { en: "We'll remind you before {x}", hi: "{x} से पहले हम आपको याद दिलाएँगे" },
  sd_reminder_removed: { en: "Reminder removed", hi: "रिमाइंडर हटा दिया गया" },
  sd_reminder_save_failed: { en: "Couldn't save that reminder — try again", hi: "रिमाइंडर सेव नहीं हो सका — दोबारा कोशिश कीजिए" },
  sd_rank_copied:    { en: "Rank copied — share it!", hi: "रैंक कॉपी हो गई — शेयर कीजिए!" },
  sd_copy_failed:    { en: "Couldn't copy — long-press the link to copy it manually",
                        hi: "कॉपी नहीं हो सका — लिंक को दबाकर रखें और मैन्युअली कॉपी करें" },
  sd_no_file_yet:    { en: "This item has no file attached yet — we've told your mentor",
                        hi: "इस आइटम में अभी कोई फ़ाइल नहीं है — हमने आपके मेंटॉर को बता दिया है" },

  /* --- exam report: panels and the improvement plan ---
     Most of the report already had keys and the component simply never used
     them -- "Wrong" and "Skipped" sat hardcoded next to a translated
     "Correct". These are the ones that had no key at all.

     The plan paragraphs are patterns with {x} for the bolded value, because
     the bolded part does not sit in the same place in both languages. */
  ex_attempted:   { en: "Attempted {a} of {b} questions in {t}", hi: "{b} में से {a} सवाल किए, {t} में" },
  ex_percentile:  { en: "Percentile", hi: "पर्सेंटाइल" },
  ex_est_pct:     { en: "Estimated percentile", hi: "अनुमानित पर्सेंटाइल" },
  ex_rank_of:     { en: "Rank #{r} of {n}", hi: "{n} में से रैंक #{r}" },
  ex_savefail:    { en: "We couldn't save this attempt to your account — the report below is still accurate.",
                    hi: "यह प्रयास आपके खाते में सहेजा नहीं जा सका — नीचे की रिपोर्ट फिर भी सही है।" },
  ex_vs_title:    { en: "You vs Batch vs Topper", hi: "आप बनाम बैच बनाम टॉपर" },
  ex_peers_note:  { en: "Your score % against the {n} aspirants who have taken this paper.",
                    hi: "यह पेपर दे चुके {n} अभ्यर्थियों के मुक़ाबले आपका स्कोर %।" },
  ex_nopeers:     { en: "Nobody else has taken this paper yet — you're the first.",
                    hi: "यह पेपर अभी किसी और ने नहीं दिया — आप पहले हैं।" },
  ex_first_bench: { en: "You set the benchmark on this test.", hi: "इस टेस्ट का मानक आपने तय किया है।" },
  ex_topicmap:    { en: "Topic Strength Map", hi: "टॉपिक मज़बूती का नक़्शा" },
  ex_bands:       { en: "Strong / Average / Weak", hi: "मज़बूत / औसत / कमज़ोर" },
  ex_band_strong: { en: "strong", hi: "मज़बूत" },
  ex_band_average:{ en: "average", hi: "औसत" },
  ex_band_weak:   { en: "weak", hi: "कमज़ोर" },
  ex_timemgmt:    { en: "Time Management", hi: "समय प्रबंधन" },
  ex_timeper:     { en: "Time Spent per Question", hi: "हर सवाल पर लगा समय" },
  ex_plan_title:  { en: "Your Personalised Improvement Plan", hi: "आपके लिए बनी सुधार योजना" },
  ex_plan_note:   { en: "Built from what actually happened in this attempt — your topic accuracy, the questions you spent too long on, and the ones you left blank.",
                    hi: "इसी प्रयास में जो हुआ, उसी से बनी — आपकी टॉपिक सटीकता, जिन सवालों पर ज़्यादा समय लगा, और जो आपने छोड़ दिए।" },
  ex_q_one:       { en: "question", hi: "सवाल" },
  ex_q_many:      { en: "questions", hi: "सवाल" },
  ex_prio_d:      { en: "You scored below 50% in {x}. Dedicate the next 3–4 study sessions here: revise core concepts, then drill 20–30 PYQs per topic before re-testing.",
                    hi: "{x} में आपके 50% से कम अंक आए। अगली 3–4 बैठकें यहीं लगाइए: पहले बुनियादी कॉन्सेप्ट दोहराइए, फिर हर टॉपिक पर 20–30 PYQ लगाकर दोबारा टेस्ट दीजिए।" },
  ex_str_d:       { en: "{x} is in the 50–75% range. You understand the basics but lose marks on tricky variants. Focus on application-level questions and previous mistakes.",
                    hi: "{x} 50–75% के बीच है। बुनियाद समझ में आ गई है, पर घुमावदार सवालों में अंक कट रहे हैं। एप्लिकेशन वाले सवालों और पिछली ग़लतियों पर ध्यान दीजिए।" },
  ex_speed_d:     { en: "You spent too long on {x} ({y}). Practise a time cap per question and learn to flag-and-move instead of getting stuck.",
                    hi: "{x} पर आपने बहुत ज़्यादा समय लगाया ({y})। हर सवाल के लिए समय की हद तय कीजिए, और अटकने के बजाय निशान लगाकर आगे बढ़ना सीखिए।" },
  ex_cov_d:       { en: "You skipped {x}. With negative marking in mind, attempt questions where you can eliminate at least two options — calculated guessing improves expected score.",
                    hi: "आपने {x} छोड़ दिए। नेगेटिव मार्किंग ध्यान में रखते हुए वे सवाल कीजिए जिनमें कम से कम दो विकल्प हटा सकें — सोच-समझकर लगाया अंदाज़ा स्कोर बढ़ाता है।" },
  ex_keep_d:      { en: "Strong performance in {x}. Maintain with light weekly revision so these stay your scoring anchors on exam day.",
                    hi: "{x} में प्रदर्शन मज़बूत रहा। हफ़्ते में हल्की रिवीज़न से इसे बनाए रखिए, ताकि परीक्षा के दिन यही आपका सहारा बनें।" },

  /* --- login + join: strings that were sitting in the JSX in English --- */
  lg_statepsc:   { en: "UPSC · BPSC · State PSC", hi: "UPSC · BPSC · राज्य PSC" },
  lg_showpwd:    { en: "Show password", hi: "पासवर्ड दिखाइए" },
  lg_back_tests: { en: "Back to test series", hi: "टेस्ट सीरीज़ पर वापस" },
  jn_coupon_ph:  { en: "Coupon code", hi: "कूपन कोड" },
  jn_coupon_rm:  { en: "Remove coupon", hi: "कूपन हटाइए" },
  jn_row_series: { en: "Test series", hi: "टेस्ट सीरीज़" },
  jn_row_pay:    { en: "You pay", hi: "आप देंगे" },
  jn_compare:    { en: "Compare all test series", hi: "सभी टेस्ट सीरीज़ देखिए" },

  /* --- profile view ---
     The whole panel was hardcoded English, so a Hindi profile showed a Hindi
     sidebar wrapped around an English form. */
  sd_pf_settings:  { en: "Settings", hi: "सेटिंग्स" },
  sd_pf_details:   { en: "Your details", hi: "आपका विवरण" },
  sd_pf_name:      { en: "Full name", hi: "पूरा नाम" },
  sd_pf_target:    { en: "Target exam", hi: "लक्ष्य परीक्षा" },
  sd_pf_tdate:     { en: "Target exam date", hi: "परीक्षा की तारीख़" },
  sd_pf_city:      { en: "City", hi: "शहर" },
  sd_pf_email:     { en: "Email", hi: "ईमेल" },
  sd_pf_emailnote: { en: "Your sign-in email can't be changed here — contact support if you need it updated.",
                     hi: "साइन-इन ईमेल यहाँ से नहीं बदला जा सकता — बदलवाना हो तो सहायता से संपर्क कीजिए।" },
  sd_pf_save:      { en: "Save changes", hi: "बदलाव सहेजें" },
  sd_pf_saving:    { en: "Saving…", hi: "सहेजा जा रहा है…" },
  sd_pf_saved:     { en: "Profile updated", hi: "प्रोफ़ाइल अपडेट हो गई" },
  sd_pf_needname:  { en: "Please enter your name", hi: "कृपया अपना नाम भरिए" },
  sd_pf_savefail:  { en: "Couldn't save — check your connection and try again",
                     hi: "सहेजा नहीं जा सका — कनेक्शन जाँचिए और दोबारा कोशिश कीजिए" },
  sd_pf_notif:     { en: "Notifications", hi: "सूचनाएँ" },
  /* "याददहानी" is the correct spelling of the Urdu word, and it was misspelt
     here as "याद-दिहानी" -- but even spelt right it is a formal word nobody
     uses in an app. Aspirants say रिमाइंडर. */
  sd_pf_reminders: { en: "Reminders & alerts", hi: "रिमाइंडर और अलर्ट" },
  sd_pf_n_email:   { en: "Test reminders & results", hi: "टेस्ट के रिमाइंडर और नतीजे" },
  sd_pf_n_sms:     { en: "Important updates only", hi: "सिर्फ़ ज़रूरी सूचनाएँ" },
  sd_pf_n_wa:      { en: "Daily practice nudges", hi: "रोज़ अभ्यास के रिमाइंडर" },
  sd_pf_photo:     { en: "Change photo", hi: "फ़ोटो बदलिए" },
  sd_pf_photoup:   { en: "Uploading photo…", hi: "फ़ोटो चढ़ाई जा रही है…" },
  sd_pf_photodone: { en: "Profile photo updated", hi: "प्रोफ़ाइल फ़ोटो बदल गई" },
  sd_pf_photorm:   { en: "Remove photo", hi: "फ़ोटो हटाइए" },
  sd_pf_photormd:  { en: "Photo removed", hi: "फ़ोटो हट गई" },
  sd_pf_photofail: { en: "That image couldn't be uploaded", hi: "यह तस्वीर अपलोड नहीं हो सकी" },
  /* A pattern, not two halves glued in a fixed order: English puts the date
     last ("Member since 6 Feb") and Hindi puts it first ("6 फ़र॰ से सदस्य"). */
  sd_pf_member:    { en: "Member since {d}", hi: "{d} से सदस्य" },
  sd_pf_badges:    { en: "badges", hi: "बैज" },
  sd_pf_streak:    { en: "day streak", hi: "दिन लगातार" },
  sd_pf_bestrank:  { en: "Best rank", hi: "सर्वश्रेष्ठ रैंक" },
  sd_pf_lv: { en: "Lv", hi: "स्तर" },
  sd_pf_lvname_1: { en: "Aarambh · Just starting", hi: "आरंभ · शुरुआत" },
  sd_pf_lvname_2: { en: "Abhyasi · Learner", hi: "अभ्यासी · सीखने वाले" },
  sd_pf_lvname_3: { en: "Sadhak · Practitioner", hi: "साधक · नियमित अभ्यासी" },
  sd_pf_lvname_4: { en: "Yoddha · Contender", hi: "योद्धा · दावेदार" },
  sd_pf_lvname_5: { en: "Pravin · Achiever", hi: "प्रवीण · सफल" },
  sd_pf_lvname_6: { en: "Shreshth · Topper in the making", hi: "श्रेष्ठ · भावी टॉपर" },
  sd_pf_lvname_7: { en: "Shikhar · Summit", hi: "शिखर · सर्वोच्च" },
  sd_pf_xp_next: { en: "{n} XP to Level {l}", hi: "स्तर {l} के लिए {n} XP" },
  sd_pf_xp_max: { en: "Top level reached", hi: "सर्वोच्च स्तर पर" },
  sd_pf_xp_how: { en: "100 XP per test · 20 per active day · 150 per badge", hi: "हर टेस्ट 100 XP · हर सक्रिय दिन 20 · हर बैज 150" },
  sd_pf_journey: { en: "{n}% of your prep window used", hi: "तैयारी की अवधि का {n}% बीत चुका" },
  sd_pf_s_tests: { en: "Tests taken", hi: "दिए गए टेस्ट" },
  sd_pf_s_hours: { en: "Time in tests", hi: "टेस्ट में समय" },
  sd_pf_s_acc: { en: "Average accuracy", hi: "औसत सटीकता" },
  sd_pf_s_days: { en: "Active days (12 weeks)", hi: "सक्रिय दिन (12 सप्ताह)" },
  sd_pf_unsaved: { en: "Unsaved changes", hi: "बदलाव सहेजे नहीं गए" },
  sd_pf_discard: { en: "Discard", hi: "रद्द करें" },
  sd_pf_str_eyebrow: { en: "Profile strength", hi: "प्रोफ़ाइल की मज़बूती" },
  sd_pf_str_title: { en: "Complete your profile", hi: "अपनी प्रोफ़ाइल पूरी करें" },
  sd_pf_ck_photo: { en: "Add a profile photo", hi: "प्रोफ़ाइल फ़ोटो जोड़ें" },
  sd_pf_ck_date: { en: "Set your exam date", hi: "परीक्षा की तारीख़ तय करें" },
  sd_pf_ck_city: { en: "Add your city", hi: "अपना शहर जोड़ें" },
  sd_pf_ck_test: { en: "Take your first test", hi: "पहला टेस्ट दें" },
  sd_pf_ck_notif: { en: "Turn on a reminder", hi: "कोई रिमाइंडर चालू करें" },
  sd_pf_next_badge: { en: "Next badge:", hi: "अगला बैज:" },

  /* --- profile: milestones ---
     These were hardcoded English and stayed English in Hindi, which is what
     left "Century Rank" and "Quarter Century" sitting untranslated on the
     profile. The cricket metaphors do not carry into Hindi as loanwords, so
     they are rewritten to say the same thing in Hindi rather than transliterated. */
  sd_ach_h:        { en: "Achievements", hi: "उपलब्धियाँ" },
  sd_ach_eyebrow:  { en: "Milestones", hi: "पड़ाव" },
  /* One pattern, not three pieces concatenated. English counts up from the
     earned number ("2 of 10 unlocked"); Hindi puts the total first, so gluing
     the words in English order produced "2 में से 10 हासिल" -- which reads as
     ten out of two. */
  sd_ach_count:    { en: "{a} of {b} unlocked", hi: "{b} में से {a} हासिल" },

  ach_first_t:  { en: "First Step", hi: "पहला क़दम" },
  ach_first_d:  { en: "Completed your first test", hi: "आपका पहला टेस्ट पूरा हुआ" },
  ach_ten_t:    { en: "Mock Marathoner", hi: "लगातार अभ्यास" },
  ach_ten_d:    { en: "Completed 10 tests", hi: "10 टेस्ट पूरे किए" },
  ach_score_t:  { en: "Strong Scorer", hi: "मज़बूत स्कोर" },
  ach_score_d:  { en: "Scored 70%+ in a test", hi: "किसी टेस्ट में 70%+ अंक" },
  ach_fire_t:   { en: "On Fire", hi: "जोश बरक़रार" },
  ach_fire_d:   { en: "7-day study streak", hi: "7 दिन लगातार पढ़ाई" },
  ach_pct_t:    { en: "Top Percentile", hi: "शीर्ष पर्सेंटाइल" },
  ach_pct_d:    { en: "Crossed the 80th percentile", hi: "80वें पर्सेंटाइल के पार" },
  ach_rank_t:   { en: "Century Rank", hi: "शतक रैंक" },
  ach_rank_d:   { en: "Ranked inside the top 100", hi: "टॉप 100 में जगह बनाई" },
  ach_acc_t:    { en: "Sniper", hi: "अचूक निशाना" },
  ach_acc_d:    { en: "90%+ accuracy in a test", hi: "किसी टेस्ट में 90%+ सटीकता" },
  ach_25_t:     { en: "Quarter Century", hi: "पच्चीस का पड़ाव" },
  ach_25_d:     { en: "Complete 25 tests", hi: "25 टेस्ट पूरे किए" },
  ach_top10_t:  { en: "Elite Ten", hi: "शीर्ष दस" },
  ach_top10_d:  { en: "Rank inside the top 10", hi: "टॉप 10 में रैंक" },
  ach_un_t:     { en: "Unstoppable", hi: "अजेय" },
  ach_un_d:     { en: "30-day study streak", hi: "30 दिन लगातार पढ़ाई" },

  /* refer & earn view */
  sd_ref_invite:  { en: "Invite friends, earn", hi: "दोस्तों को बुलाइए, कमाइए" },
  sd_ref_lede:    { en: "Share your link with someone preparing for the same exam. The moment they buy any test series, the bonus lands in your wallet. There is no limit on how many you invite.",
                    hi: "अपना लिंक उसी परीक्षा की तैयारी करने वाले किसी साथी को भेजिए। जैसे ही वे कोई टेस्ट सीरीज़ खरीदते हैं, बोनस आपके वॉलेट में आ जाता है। कितने लोगों को बुलाएँ, इसकी कोई सीमा नहीं।" },
  sd_ref_fine:    { en: "A balance and one currently active course are required to withdraw. The bonus is credited only when your friend actually pays — self-referrals and duplicate accounts do not count, and the bonus is taken back if the payment is refunded.",
                    hi: "निकासी के लिए ज़रूरी बैलेंस और एक चालू कोर्स होना आवश्यक है। बोनस तभी मिलता है जब आपका साथी वाकई भुगतान करे — सेल्फ़-रेफ़रल और डुप्लिकेट खाते नहीं गिने जाते, और भुगतान वापस होने पर बोनस भी वापस ले लिया जाता है।" },
  sd_ref_copy:    { en: "Copy", hi: "कॉपी" },
  sd_ref_share:   { en: "Share", hi: "शेयर" },
  sd_ref_copied:  { en: "Invite link copied", hi: "इनवाइट लिंक कॉपी हो गया" },
  sd_ref_joined:  { en: "Friends joined", hi: "जुड़े हुए साथी" },
  sd_ref_joined_s:{ en: "Signed up on your link", hi: "आपके लिंक से साइन अप किया" },
  sd_ref_bought:  { en: "Bought a series", hi: "सीरीज़ खरीदी" },
  sd_ref_bought_s:{ en: "These are the ones that pay", hi: "इन्हीं पर बोनस मिलता है" },
  sd_ref_lifetime:{ en: "Lifetime earned", hi: "कुल कमाई" },
  sd_ref_lifetime_s:{ en: "Before any withdrawals", hi: "निकासी से पहले" },
  sd_ref_s1_t:    { en: "Send your link", hi: "अपना लिंक भेजिए" },
  sd_ref_s1_d:    { en: "WhatsApp it to a study group or a friend sitting the same exam.", hi: "किसी स्टडी ग्रुप या उसी परीक्षा के साथी को WhatsApp कीजिए।" },
  sd_ref_s2_t:    { en: "They join", hi: "वे जुड़ते हैं" },
  sd_ref_s2_d:    { en: "The link tags their account automatically — they never type a code.", hi: "लिंक उनका खाता अपने आप जोड़ देता है — उन्हें कोई कोड नहीं लिखना पड़ता।" },
  sd_ref_s3_t:    { en: "You earn", hi: "आप कमाते हैं" },
  sd_ref_s3_d:    { en: "The bonus lands in your wallet the moment they buy.", hi: "जैसे ही वे खरीदते हैं, बोनस आपके वॉलेट में आ जाता है।" },
  sd_ref_people:  { en: "People you invited", hi: "जिन्हें आपने बुलाया" },
  sd_ref_masked:  { en: "Names are shortened — we don't share your friends' contact details.", hi: "नाम छोटे कर दिए गए हैं — हम आपके साथियों की संपर्क जानकारी साझा नहीं करते।" },
  sd_ref_none:    { en: "No one has joined on your link yet. Share it and they'll show up here.", hi: "अभी आपके लिंक से कोई नहीं जुड़ा। लिंक भेजिए, वे यहाँ दिखेंगे।" },
  sd_ref_browsing:{ en: "Browsing", hi: "देख रहे हैं" },
  sd_wallet_bal:  { en: "Wallet balance", hi: "वॉलेट बैलेंस" },
  sd_wallet_unlock:{ en: "Withdrawal unlocks at", hi: "निकासी तब खुलेगी जब" },
  sd_wallet_hist: { en: "Wallet history", hi: "वॉलेट इतिहास" },
  sd_wallet_hist_s:{ en: "Every credit and debit, including anything reversed", hi: "हर जमा और निकासी, वापस लिए गए सहित" },
  sd_wallet_payouts:{ en: "Payouts open shortly. Your balance keeps growing either way — earning is never blocked.", hi: "भुगतान जल्द शुरू होंगे। आपका बैलेंस बढ़ता रहेगा — कमाई कभी नहीं रुकती।" },
  sd_wallet_bonus:{ en: "Referral bonus", hi: "रेफ़रल बोनस" },
  sd_wallet_wd:   { en: "Withdrawal", hi: "निकासी" },
  sd_wallet_adj:  { en: "Manual adjustment", hi: "मैनुअल बदलाव" },
  sd_wallet_rev:  { en: "Reversal", hi: "वापसी" },
  sd_wallet_revd: { en: "reversed after refund", hi: "रिफ़ंड के बाद वापस" },
  sd_ref_loading: { en: "Loading your invite link…", hi: "आपका इनवाइट लिंक लोड हो रहा है…" },
  sd_earned_from: { en: "earned in total from", hi: "कुल कमाए —" },
  sd_paid_refs:   { en: "paid referrals", hi: "सफल रेफ़रल से" },
  sd_paid_ref_one:{ en: "paid referral", hi: "सफल रेफ़रल से" },
  sd_you_have:    { en: "you have", hi: "आपके पास है" },
  sd_one_active:  { en: "One currently active course", hi: "एक चालू कोर्स" },
  sd_buy_unlock:  { en: "buy or renew any series to unlock", hi: "खोलने के लिए कोई भी सीरीज़ लीजिए या रिन्यू कीजिए" },
});


/* Legal pages: the "who you are dealing with" block every policy needs. */
Object.assign(STR, {
  lg_en_only:    { en: "This page is available in English only.",
                   hi: "यह पृष्ठ केवल अंग्रेज़ी में उपलब्ध है। किसी भी बात पर संदेह हो तो हमें हिन्दी में लिखिए — हम हिन्दी में समझा देंगे।" },
  soc_soon:      { en: "coming soon", hi: "जल्द आ रहा है" },
  lg_privacy:    { en: "Privacy Policy", hi: "गोपनीयता नीति" },
  lg_terms:      { en: "Terms & Conditions", hi: "नियम एवं शर्तें" },
  lg_refund:     { en: "Refund Policy", hi: "रिफ़ंड नीति" },
  lg_contact:    { en: "Contact Us", hi: "संपर्क करें" },
});


/* Footer newsletter. */
Object.assign(STR, {
  news_h:       { en: "Free test papers & updates", hi: "मुफ़्त टेस्ट पेपर और अपडेट" },
  news_p:       { en: "A free paper now and then, and word when a new test series opens. Nothing else, and never spam.",
                  hi: "बीच-बीच में एक मुफ़्त पेपर, और नई टेस्ट सीरीज़ आने पर ख़बर। इसके अलावा कुछ नहीं, स्पैम कभी नहीं।" },
  news_ph:      { en: "you@email.com", hi: "aap@email.com" },
  news_btn:     { en: "Subscribe", hi: "जुड़िए" },
  news_sending: { en: "Adding…", hi: "जोड़ रहे हैं…" },
  news_ok:      { en: "Done — we'll write when there's something worth reading.",
                  hi: "हो गया — जब कुछ पढ़ने लायक होगा, हम लिखेंगे।" },
  news_already: { en: "You're already on the list.", hi: "आप पहले से सूची में हैं।" },
  news_bad:     { en: "That doesn't look like an email address.", hi: "यह ईमेल पते जैसा नहीं लग रहा।" },
  news_fail:    { en: "Couldn't add you just now. Please try again.", hi: "अभी जोड़ नहीं सके। कृपया दोबारा कोशिश कीजिए।" },
});


/* Student feedback. */
Object.assign(STR, {
  sd_feedback:   { en: "Feedback", hi: "प्रतिक्रिया" },
  sd_feedback_s: { en: "Tell us what is working and what is not", hi: "बताइए क्या ठीक चल रहा है और क्या नहीं" },

  fb_h:        { en: "Tell us something", hi: "हमें कुछ बताइए" },
  fb_sub:      { en: "A person reads every one of these.", hi: "इनमें से हर एक को एक व्यक्ति पढ़ता है।" },
  fb_what:     { en: "What is this about?", hi: "बात किस बारे में है?" },
  fb_rate:     { en: "How is JUNOONIAS working for you? (optional)", hi: "JUNOONIAS आपके लिए कैसा चल रहा है? (वैकल्पिक)" },
  fb_msg:      { en: "Your message", hi: "आपका संदेश" },
  fb_ph:       { en: "The more exact you are, the faster we can fix it. Test name, question number, what you expected and what happened.",
                 hi: "जितना सटीक बताएँगे, उतनी जल्दी ठीक होगा। टेस्ट का नाम, प्रश्न संख्या, आपने क्या सोचा था और क्या हुआ।" },
  fb_tip:      { en: "Hindi or English — whichever is easier for you.", hi: "हिन्दी या अंग्रेज़ी — जो आपको आसान लगे।" },
  fb_send:     { en: "Send", hi: "भेजें" },
  fb_sending:  { en: "Sending…", hi: "भेजा जा रहा है…" },
  fb_sent:     { en: "Sent — thank you. We read these properly.", hi: "भेज दिया — धन्यवाद। हम इन्हें ध्यान से पढ़ते हैं।" },
  fb_failed:   { en: "Could not send just now. Please try again.", hi: "अभी भेज नहीं सके। कृपया दोबारा कोशिश कीजिए।" },
  fb_too_short:{ en: "Please write a little more so we can act on it.", hi: "थोड़ा और लिखिए ताकि हम उस पर काम कर सकें।" },
  fb_mine:     { en: "What you have sent", hi: "आपने जो भेजा" },
  fb_mine_sub: { en: "With our reply, when there is one", hi: "जहाँ उत्तर आया है, वहाँ उत्तर सहित" },
  fb_none:     { en: "Nothing yet. If something is broken or confusing, tell us — it genuinely helps.",
                 hi: "अभी कुछ नहीं। कुछ टूटा हुआ या उलझन भरा लगे तो बताइए — इससे सचमुच मदद मिलती है।" },
  fb_reply:    { en: "Our reply", hi: "हमारा उत्तर" },

  fb_k_bug:        { en: "Something is broken", hi: "कुछ टूटा हुआ है" },
  fb_k_content:    { en: "Question or answer", hi: "प्रश्न या उत्तर" },
  fb_k_test:       { en: "A test", hi: "कोई टेस्ट" },
  fb_k_payment:    { en: "Payment or access", hi: "भुगतान या एक्सेस" },
  fb_k_suggestion: { en: "A suggestion", hi: "एक सुझाव" },
  fb_k_general:    { en: "Something else", hi: "कुछ और" },

  fb_s_new:         { en: "Sent", hi: "भेजा गया" },
  fb_s_seen:        { en: "Read", hi: "पढ़ा गया" },
  fb_s_in_progress: { en: "Being fixed", hi: "ठीक किया जा रहा है" },
  fb_s_resolved:    { en: "Resolved", hi: "हल हो गया" },
  fb_s_wont_fix:    { en: "Closed", hi: "बंद" },
});


/* Content hub: Syllabus, PYQ, Free Resources, NCERT, Current Affairs, FAQ.
   None of this had a single t() call before -- every page here imported
   useLang and never used it, so switching the site to Hindi left every one
   of these pages sitting in English while the header around them switched. */
Object.assign(STR, {
  cp_load_err:        { en: "Couldn't load this page.", hi: "यह पेज लोड नहीं हो सका।" },

  cp_syl_note:         { en: "Always cross-check against the official notification before you plan your preparation around it — commissions revise the syllabus from time to time.",
                          hi: "इसके आधार पर तैयारी शुरू करने से पहले आधिकारिक अधिसूचना से जरूर मिला लीजिए — आयोग समय-समय पर सिलेबस बदलते रहते हैं।" },
  cp_syl_empty_suffix: { en: "syllabus not published yet", hi: "का सिलेबस अभी प्रकाशित नहीं हुआ है" },
  cp_syl_empty_text:   { en: "This exam's syllabus hasn't been added yet. It'll appear here as soon as it's published.",
                          hi: "इस परीक्षा का सिलेबस अभी जोड़ा नहीं गया है। प्रकाशित होते ही यहाँ दिख जाएगा।" },
  cp_paper_label:      { en: "Paper", hi: "पेपर" },

  cp_pyq_empty_title: { en: "No papers published yet", hi: "अभी कोई पेपर प्रकाशित नहीं हुआ" },
  cp_pyq_empty_text:  { en: "Previous-year question papers and their solutions will appear here as they're uploaded.",
                         hi: "पिछले वर्षों के प्रश्नपत्र और उनके हल अपलोड होते ही यहाँ दिखेंगे।" },
  cp_paper_one:       { en: "paper", hi: "पेपर" },
  cp_paper_many:      { en: "papers", hi: "पेपर" },
  cp_question_one:    { en: "question", hi: "सवाल" },
  cp_question_many:   { en: "questions", hi: "सवाल" },
  cp_view_solutions:  { en: "Solutions", hi: "हल" },

  cp_mat_empty_title: { en: "No free material published yet", hi: "अभी कोई मुफ़्त सामग्री प्रकाशित नहीं हुई" },
  cp_mat_empty_text:  { en: "Free notes, PDFs and videos will appear here. Paid material lives inside your dashboard once you enrol.",
                         hi: "मुफ़्त नोट्स, PDF और वीडियो यहाँ दिखेंगे। भुगतान वाली सामग्री जुड़ने के बाद आपके डैशबोर्ड में मिलेगी।" },
  cp_mat_search_ph:   { en: "Search notes and subjects…", hi: "नोट्स और विषय खोजिए…" },
  cp_no_match:        { en: 'Nothing matches "{x}".', hi: '"{x}" से कुछ मेल नहीं खाता।' },

  cp_ncert_empty_title: { en: "No books listed yet", hi: "अभी कोई किताब सूचीबद्ध नहीं है" },
  cp_ncert_empty_text:  { en: "NCERT titles will appear here organised by class and subject.",
                           hi: "NCERT की किताबें यहाँ कक्षा और विषय के अनुसार दिखेंगी।" },
  cp_all_classes:       { en: "All classes", hi: "सभी कक्षाएँ" },
  cp_class_label:       { en: "Class", hi: "कक्षा" },
  cp_book_one:          { en: "book", hi: "किताब" },
  cp_book_many:         { en: "books", hi: "किताबें" },

  cp_news_empty_title: { en: "No current affairs posted yet", hi: "अभी कोई करेंट अफेयर्स पोस्ट नहीं हुआ" },
  cp_news_empty_text:  { en: "A daily feed of exam-relevant news will appear here once it starts publishing.",
                          hi: "परीक्षा से जुड़ी रोज़ की खबरें छपना शुरू होते ही यहाँ दिखने लगेंगी।" },

  cp_faq_cat_tests:    { en: "Tests & attempts", hi: "टेस्ट और प्रयास" },
  cp_faq_cat_payments: { en: "Payments & pricing", hi: "भुगतान और कीमत" },
  cp_faq_cat_access:   { en: "Access & account", hi: "एक्सेस और खाता" },
  cp_faq_cat_general:  { en: "General", hi: "सामान्य" },
  cp_faq_empty_title:  { en: "No questions published yet", hi: "अभी कोई प्रश्न प्रकाशित नहीं हुआ" },
  cp_faq_empty_text:   { en: "Answers to common questions will appear here.", hi: "सामान्य सवालों के जवाब यहाँ दिखेंगे।" },
  cp_faq_footer_pre:   { en: "Didn't find your answer? Email ", hi: "अपना जवाब नहीं मिला? ईमेल कीजिए " },
  cp_faq_footer_post:  { en: " — we usually reply within a few hours.", hi: " — हम आमतौर पर कुछ घंटों में जवाब दे देते हैं।" },
});

/* Mains: the Essay section of the dashboard and the copy reader. "AIR" reads
   as रैंक in Hindi -- the word aspirants use for it in speech. */
Object.assign(STR, {
  sd_essay:            { en: "Essay", hi: "निबंध" },
  sd_essay_s:          { en: "UPSC essay PYQs and toppers' essays", hi: "UPSC निबंध के पिछले प्रश्न और टॉपरों के निबंध" },

  // GS answer guides (Learn to Write for GS I-IV).
  gsg_demand:          { en: "What the question asks", hi: "प्रश्न क्या माँगता है" },
  gsg_intro:           { en: "Ways to open", hi: "शुरुआत के तरीके" },
  gsg_body:            { en: "The body", hi: "मुख्य भाग" },
  gsg_n_heads:         { en: "{n} headings", hi: "{n} शीर्षक" },
  gsg_value_adds:      { en: "Value-adds", hi: "अतिरिक्त अंक दिलाने वाली बातें" },
  gsg_way_forward:     { en: "Way forward", hi: "आगे की राह" },
  gsg_conclusion:      { en: "Ways to close", hi: "समापन के तरीके" },
  gsg_pitfalls:        { en: "Avoid", hi: "इनसे बचें" },
  gsg_keywords:        { en: "Keywords examiners look for", hi: "परीक्षक जिन शब्दों को खोजते हैं" },
  gsg_facts:           { en: "The facts that matter", hi: "ज़रूरी तथ्य" },
  gsg_stakeholders:    { en: "Stakeholders", hi: "हितधारक" },
  gsg_issues:          { en: "Ethical issues", hi: "नैतिक मुद्दे" },
  gsg_options:         { en: "Options, weighed", hi: "विकल्प, तौलकर" },
  gsg_merits:          { en: "For", hi: "पक्ष में" },
  gsg_demerits:        { en: "Against", hi: "विपक्ष में" },
  gsg_chosen:          { en: "Best option", hi: "सबसे उचित विकल्प" },
  gsg_course:          { en: "Course of action", hi: "कार्य-योजना" },
  gsg_values:          { en: "Values at stake", hi: "दाँव पर मूल्य" },
  gsg_note:            { en: "Written by JUNOONIAS for this UPSC question. Points are a scaffold, not a script: write the answer in your own words.",
                         hi: "इस UPSC प्रश्न के लिए JUNOONIAS ने लिखा है। बिंदु ढाँचा हैं, रटने की स्क्रिप्ट नहीं: उत्तर अपने शब्दों में लिखें।" },
  gsg_locked:          { en: "Full guide with GS", hi: "पूरी गाइड GS के साथ" },
  gsg_locked_text:     { en: "You can see how this answer is built: every section and heading. The text under them opens with a GS plan.",
                         hi: "आप देख सकते हैं कि यह उत्तर कैसे बना है: हर भाग और हर शीर्षक। उनके नीचे का पाठ GS प्लान के साथ खुलता है।" },
  gsg_v_definition:    { en: "Definition", hi: "परिभाषा" },
  gsg_v_data:          { en: "Data", hi: "आँकड़ा" },
  gsg_v_context:       { en: "Context", hi: "संदर्भ" },
  gsg_v_current:       { en: "In the news", hi: "हाल की घटना" },
  gsg_v_constitution:  { en: "Constitution", hi: "संविधान" },
  gsg_v_quote:         { en: "Quote", hi: "उद्धरण" },
  gsg_v_history:       { en: "History", hi: "इतिहास" },
  gsg_v_wayforward:    { en: "Way forward", hi: "आगे की राह" },
  gsg_v_balance:       { en: "Balanced", hi: "संतुलित" },
  gsg_v_vision:        { en: "Vision", hi: "दृष्टि" },
  gsg_va_data:         { en: "Data", hi: "आँकड़ा" },
  gsg_va_example:      { en: "Example", hi: "उदाहरण" },
  gsg_va_case:         { en: "Case", hi: "केस" },
  gsg_va_committee:    { en: "Committee", hi: "समिति" },
  gsg_va_judgment:     { en: "Judgment", hi: "निर्णय" },
  gsg_va_report:       { en: "Report", hi: "रिपोर्ट" },
  gsg_va_scheme:       { en: "Scheme", hi: "योजना" },
  gsg_va_article:      { en: "Article", hi: "अनुच्छेद" },
  gsg_va_diagram:      { en: "Diagram", hi: "चित्र" },
  gsg_va_quote:        { en: "Quote", hi: "उद्धरण" },
  gsg_va_thinker:      { en: "Thinker", hi: "विचारक" },
  // General Studies I-IV (the Essay screen in its GS form).
  sd_gs:               { en: "General Studies", hi: "सामान्य अध्ययन" },
  sd_gs_s:             { en: "UPSC GS I-IV PYQs and toppers' answers", hi: "UPSC सामान्य अध्ययन I-IV के प्रश्न और टॉपर उत्तर" },
  gs_p1:               { en: "GS Paper I", hi: "सामान्य अध्ययन I" },
  gs_p1_s:             { en: "Heritage, history, society, geography", hi: "विरासत, इतिहास, समाज, भूगोल" },
  gs_p2:               { en: "GS Paper II", hi: "सामान्य अध्ययन II" },
  gs_p2_s:             { en: "Polity, governance, social justice, IR", hi: "राजव्यवस्था, शासन, सामाजिक न्याय, अंतरराष्ट्रीय संबंध" },
  gs_p3:               { en: "GS Paper III", hi: "सामान्य अध्ययन III" },
  gs_p3_s:             { en: "Economy, environment, S&T, security", hi: "अर्थव्यवस्था, पर्यावरण, विज्ञान-प्रौद्योगिकी, सुरक्षा" },
  gs_p4:               { en: "GS Paper IV", hi: "सामान्य अध्ययन IV" },
  gs_p4_s:             { en: "Ethics, integrity and aptitude", hi: "नीतिशास्त्र, सत्यनिष्ठा और अभिवृत्ति" },
  gs_tab_pyqs:         { en: "PYQs", hi: "पिछले प्रश्न" },
  gs_tab_copies:       { en: "Topper answers", hi: "टॉपर उत्तर" },
  gs_by_topic:         { en: "Syllabus", hi: "सिलेबस" },
  gs_rail_search:      { en: "Search the syllabus…", hi: "सिलेबस में खोजें…" },
  gs_all_topics:       { en: "All topics", hi: "सभी टॉपिक" },
  gs_topic_label:      { en: "Syllabus", hi: "सिलेबस" },
  gs_read_n:           { en: "Read {n} topper answers", hi: "{n} टॉपर उत्तर पढ़ें" },
  gs_read_one:         { en: "Read 1 topper answer", hi: "1 टॉपर उत्तर पढ़ें" },
  gs_no_answers:       { en: "No topper answers yet", hi: "अभी कोई टॉपर उत्तर नहीं" },
  gs_empty_title:      { en: "PYQs for this paper are on their way", hi: "इस पेपर के प्रश्न जल्द आ रहे हैं" },
  gs_empty_text:       { en: "UPSC's questions for this paper, filed by syllabus topic, appear here as soon as they are added.",
                         hi: "इस पेपर के UPSC प्रश्न, सिलेबस टॉपिक के अनुसार, जुड़ते ही यहाँ दिखेंगे।" },
  gs_topic_empty:      { en: "No questions in this topic yet.", hi: "इस टॉपिक में अभी कोई प्रश्न नहीं है।" },
  gs_test_q:           { en: "Test-series question", hi: "टेस्ट सीरीज़ का प्रश्न" },
  gs_n_answers:        { en: "{n} answers", hi: "{n} उत्तर" },
  gs_one_answer:       { en: "1 answer", hi: "1 उत्तर" },
  gs_answers_note:     { en: "These are toppers' answers to test-series questions on the same syllabus topic, closest to this PYQ first.",
                         hi: "ये उसी सिलेबस टॉपिक पर टेस्ट सीरीज़ के प्रश्नों के टॉपर उत्तर हैं, इस प्रश्न से सबसे मिलते-जुलते पहले।" },
  gs_pyq_no_answers:   { en: "No topper answers are filed under this question's topic yet.", hi: "इस प्रश्न के टॉपिक में अभी कोई टॉपर उत्तर नहीं है।" },
  gs_more_questions:   { en: "Show more questions ({n} left, {m} answers)", hi: "और प्रश्न दिखाएँ ({n} बाकी, {m} उत्तर)" },
  gs_access_note:      { en: "Copies marked Free open for everyone. The rest open with a GS plan.",
                         hi: "‘मुफ़्त’ वाली कॉपियाँ सबके लिए खुली हैं, बाकी GS प्लान के साथ खुलती हैं।" },
  es_free_banner:      { en: "Free for you: {c} of {cl} topper copies and {g} of {gl} essay guides left. Get the Essay plan to open everything.",
                         hi: "आपके लिए मुफ़्त: {cl} में से {c} टॉपर कॉपियाँ और {gl} में से {g} निबंध गाइड बाकी। सब कुछ खोलने के लिए निबंध प्लान लें।" },
  es_get:              { en: "Get the Essay plan", hi: "निबंध प्लान लें" },
  es_free_open_copy:   { en: "Open free ({n} of {l} left)", hi: "मुफ़्त खोलें ({l} में से {n} बाकी)" },
  es_free_open_guide:  { en: "Unlock this guide free ({n} of {l} left)", hi: "यह गाइड मुफ़्त खोलें ({l} में से {n} बाकी)" },
  es_free_copy_text:   { en: "You can open {l} Essay topper copies of your choice for free, and {n} are left. Opening this one uses one of them, and it stays open for you.",
                         hi: "आप अपनी पसंद की {l} निबंध टॉपर कॉपियाँ मुफ़्त खोल सकते हैं, {n} बाकी हैं। इसे खोलने पर एक घटेगी, और यह आपके लिए खुली रहेगी।" },
  es_free_used_copies: { en: "You have used all {l} free copies.", hi: "आप सभी {l} मुफ़्त कॉपियाँ इस्तेमाल कर चुके हैं।" },
  es_free_used_guides: { en: "You have used all {l} free guides.", hi: "आप सभी {l} मुफ़्त गाइड इस्तेमाल कर चुके हैं।" },
  es_free_buy_text:    { en: "Every copy, guide and wiki entry opens with the Essay plan.", hi: "हर कॉपी, गाइड और विकी प्रविष्टि निबंध प्लान के साथ खुलती है।" },
  es_free_fail:        { en: "Could not unlock it. Please try again.", hi: "खुल नहीं सका। कृपया फिर कोशिश करें।" },
  es_ltw_locked:       { en: "Full guide with the Essay plan", hi: "पूरी गाइड निबंध प्लान के साथ" },
  es_ltw_locked_text:  { en: "You can see how this guide is built: the central idea, both sides, every argument, the openings and closings. The text under them opens with the Essay plan.",
                         hi: "आप देख सकते हैं कि यह गाइड कैसे बनी है: मूल विचार, दोनों पक्ष, हर तर्क, शुरुआत और समापन। उनके नीचे का पाठ निबंध प्लान के साथ खुलता है।" },
  gs_free_banner:      { en: "Free for you: {c} of {cl} topper copies and {g} of {gl} answer guides left. Get GS to open everything.",
                         hi: "आपके लिए मुफ़्त: {cl} में से {c} टॉपर कॉपियाँ और {gl} में से {g} उत्तर गाइड बाकी। सब कुछ खोलने के लिए GS लें।" },
  gs_get:              { en: "Get GS", hi: "GS लें" },
  gs_free_open_copy:   { en: "Open free ({n} of {l} left)", hi: "मुफ़्त खोलें ({l} में से {n} बाकी)" },
  gs_free_open_guide:  { en: "Unlock this guide free ({n} of {l} left)", hi: "यह गाइड मुफ़्त खोलें ({l} में से {n} बाकी)" },
  gs_free_copy_text:   { en: "You can open {l} GS topper copies of your choice for free, and {n} are left. Opening this one uses one of them, and it stays open for you.",
                         hi: "आप अपनी पसंद की {l} GS टॉपर कॉपियाँ मुफ़्त खोल सकते हैं, {n} बाकी हैं। इसे खोलने पर एक घटेगी, और यह आपके लिए खुली रहेगी।" },
  gs_free_used_copies: { en: "You have used all {l} free copies.", hi: "आप सभी {l} मुफ़्त कॉपियाँ इस्तेमाल कर चुके हैं।" },
  gs_free_used_guides: { en: "You have used all {l} free guides.", hi: "आप सभी {l} मुफ़्त गाइड इस्तेमाल कर चुके हैं।" },
  gs_free_buy_text:    { en: "Every copy, guide and fact card opens with a GS plan.", hi: "हर कॉपी, गाइड और तथ्य कार्ड GS प्लान के साथ खुलता है।" },
  gs_free_fail:        { en: "Could not unlock it. Please try again.", hi: "खुल नहीं सका। कृपया फिर कोशिश करें।" },
  gs_locked_badge:     { en: "With GS", hi: "GS के साथ" },
  gs_locked_title:     { en: "Included with GS", hi: "GS में शामिल" },
  gs_locked_text:      { en: "This copy opens with any plan that includes General Studies. Copies marked Free open for everyone.",
                         hi: "यह कॉपी सामान्य अध्ययन वाले किसी भी प्लान के साथ खुलती है। ‘मुफ़्त’ वाली कॉपियाँ सबके लिए खुली हैं।" },
  gs_sec_answers:      { en: "Topper answers", hi: "टॉपर उत्तर" },
  gs_sec_answers_n:    { en: "Topper answers · {n}", hi: "टॉपर उत्तर · {n}" },
  gs_marks_words:      { en: "{m} marks · {w} words", hi: "{m} अंक · {w} शब्द" },
  gs_copies_empty_title:{ en: "No topper answers here yet", hi: "यहाँ अभी कोई टॉपर उत्तर नहीं" },
  gs_copies_empty_text:{ en: "Answers from toppers' copies appear here once they are added.", hi: "टॉपर कॉपियों के उत्तर जुड़ते ही यहाँ दिखेंगे।" },
  gs_load_fail:        { en: "Couldn't load this paper.", hi: "यह पेपर लोड नहीं हो सका।" },
  gs_search_copies:    { en: "Search questions or toppers", hi: "प्रश्न या टॉपर खोजें" },
  gs_done_pyqs:        { en: "PYQs done", hi: "प्रश्न पूरे" },
  gs_streak_hint:      { en: "Streak: read an answer or finish a PYQ daily", hi: "लगातार दिन: रोज़ एक उत्तर पढ़ें या एक प्रश्न पूरा करें" },
  es_tab_pyqs:         { en: "Essay PYQs", hi: "निबंध के पिछले प्रश्न" },
  es_tab_copies:       { en: "Topper essays", hi: "टॉपर निबंध" },
  es_by_theme:         { en: "By theme", hi: "विषय के अनुसार" },
  es_by_year:          { en: "By year", hi: "वर्ष के अनुसार" },
  es_all_themes:       { en: "All themes", hi: "सभी विषय" },
  es_all_years:        { en: "All years", hi: "सभी वर्ष" },
  es_theme_label:      { en: "Theme", hi: "विषय" },
  es_also_under:       { en: "Also under", hi: "इसमें भी" },
  es_read_n:           { en: "Read {n} topper essays", hi: "{n} टॉपर निबंध पढ़ें" },
  es_read_one:         { en: "Read 1 topper essay", hi: "1 टॉपर निबंध पढ़ें" },
  es_no_essays:        { en: "No topper essays yet", hi: "अभी कोई टॉपर निबंध नहीं" },
  es_empty_title:      { en: "Essay PYQs are on their way", hi: "निबंध के प्रश्न जल्द आ रहे हैं" },
  es_empty_text:       { en: "UPSC's essay topics, sorted by theme, appear here as soon as they are added.",
                         hi: "UPSC के निबंध विषय, थीम के हिसाब से छँटे हुए, जुड़ते ही यहाँ दिखेंगे।" },
  es_theme_empty:      { en: "No essay topics in this theme yet.", hi: "इस विषय में अभी कोई निबंध प्रश्न नहीं है।" },
  es_back:             { en: "All PYQs", hi: "सभी प्रश्न" },
  es_same_q:           { en: "Same question", hi: "यही प्रश्न" },
  es_related_q:        { en: "Related topic", hi: "मिलता-जुलता विषय" },
  es_n_essays:         { en: "{n} essays", hi: "{n} निबंध" },
  es_one_essay:        { en: "1 essay", hi: "1 निबंध" },
  es_rank_year:        { en: "AIR {n} ({y})", hi: "रैंक {n} ({y})" },
  es_rank_only:        { en: "AIR {n}", hi: "रैंक {n}" },
  es_marks:            { en: "UPSC Essay {m}/250", hi: "UPSC निबंध {m}/250" },
  es_written:          { en: "Written {y}", hi: "{y} में लिखा" },
  es_open_at:          { en: "Open at p. {p}", hi: "पृ. {p} से खोलें" },
  es_open:             { en: "Open", hi: "खोलें" },
  es_locked_badge:     { en: "With Essay plan", hi: "निबंध प्लान के साथ" },
  es_ext_hint:         { en: "Opens the publisher's PDF in a new tab", hi: "प्रकाशक की PDF नए टैब में खुलेगी" },
  es_marks_note:       { en: "Marks are the topper's UPSC Essay paper score, not a mark for this copy.",
                         hi: "अंक टॉपर के UPSC निबंध पेपर के हैं, इस कॉपी के नहीं।" },
  es_pyq_no_essays:    { en: "No topper essays are linked to this question yet.", hi: "इस प्रश्न से अभी कोई टॉपर निबंध नहीं जुड़ा है।" },
  es_search_copies:    { en: "Search topics, toppers or any word in an essay", hi: "विषय, टॉपर या निबंध का कोई भी शब्द खोजें" },
  es_words:            { en: "{n} words", hi: "{n} शब्द" },
  es_more_topics:      { en: "Show {n} more related topics ({m} essays)", hi: "{n} और मिलते-जुलते विषय दिखाएँ ({m} निबंध)" },
  es_read_text:        { en: "Read as text", hi: "टेक्स्ट में पढ़ें" },
  es_text_note:        { en: "Typed from the handwritten copy by a third party, so a word here and there may differ from what the topper wrote. The copy is the original.",
                         hi: "हाथ से लिखी कॉपी से किसी और ने टाइप किया है, इसलिए कहीं-कहीं कोई शब्द टॉपर के लिखे से अलग हो सकता है। मूल कॉपी ही असली है।" },
  es_text_none:        { en: "This essay has no text yet.", hi: "इस निबंध का टेक्स्ट अभी नहीं है।" },
  es_open_copy:        { en: "Open the copy", hi: "कॉपी खोलें" },
  es_sort_label:       { en: "Sort", hi: "क्रम" },
  es_sort_marks:       { en: "Highest marks", hi: "सबसे ज़्यादा अंक" },
  es_sort_new:         { en: "Newest first", hi: "नई पहले" },
  es_sort_old:         { en: "Oldest first", hi: "पुरानी पहले" },
  es_year_label:       { en: "Year", hi: "वर्ष" },
  es_rail_search:      { en: "Search themes…", hi: "विषय खोजें…" },
  es_rail_search_y:    { en: "Search years…", hi: "वर्ष खोजें…" },
  es_find_q:           { en: "Search essay topics by any word", hi: "किसी भी शब्द से निबंध विषय खोजें" },
  gs_find_q:           { en: "Search questions by any word", hi: "किसी भी शब्द से प्रश्न खोजें" },
  es_find_label:       { en: "Search", hi: "खोज" },
  es_find_n:           { en: "{n} PYQs match, across every theme and year", hi: "हर विषय और वर्ष में {n} प्रश्न मिले" },
  es_find_one:         { en: "1 PYQ matches, across every theme and year", hi: "हर विषय और वर्ष में 1 प्रश्न मिला" },
  gs_find_n:           { en: "{n} questions match, across every topic and year", hi: "हर टॉपिक और वर्ष में {n} प्रश्न मिले" },
  gs_find_one:         { en: "1 question matches, across every topic and year", hi: "हर टॉपिक और वर्ष में 1 प्रश्न मिला" },
  gs_by_tag:           { en: "Themes", hi: "थीम" },
  gs_all_tags:         { en: "All themes", hi: "सभी थीम" },
  gs_tag_label:        { en: "Theme", hi: "थीम" },
  gs_rail_search_tag:  { en: "Search themes…", hi: "थीम खोजें…" },
  gs_tags_note:        { en: "Themes cut across the syllabus: every question on a subject, wherever the syllabus files it.", hi: "थीम सिलेबस के पार जाती हैं: किसी विषय पर हर प्रश्न, सिलेबस में वह कहीं भी हो।" },
  es_pct_done:         { en: "{p}% completed", hi: "{p}% पूरा" },
  es_n_pyqs:           { en: "{n} PYQs", hi: "{n} प्रश्न" },
  es_n_pyq_one:        { en: "1 PYQ", hi: "1 प्रश्न" },
  es_done_of:          { en: "{d}/{n} PYQs", hi: "{d}/{n} प्रश्न" },
  es_pyqs_completed:   { en: "PYQs completed", hi: "पूरे किए प्रश्न" },
  es_progress:         { en: "Progress", hi: "प्रगति" },
  es_progress_title:   { en: "Your progress on this paper", hi: "इस पेपर पर आपकी प्रगति" },
  es_hide_rail:        { en: "Hide the list", hi: "सूची छिपाएँ" },
  es_show_rail:        { en: "Show the list", hi: "सूची दिखाएँ" },
  es_filter_sort:      { en: "Filter & sort", hi: "फ़िल्टर और क्रम" },
  es_filters_on:       { en: "On", hi: "चालू" },
  es_f_status:         { en: "Show", hi: "दिखाएँ" },
  es_f_all:            { en: "All", hi: "सभी" },
  es_f_todo:           { en: "Not done", hi: "बाकी" },
  es_f_done:           { en: "Done", hi: "पूरे" },
  es_f_starred:        { en: "Starred", hi: "तारांकित" },
  es_f_marks:          { en: "Marks", hi: "अंक" },
  es_f_sort:           { en: "Order", hi: "क्रम" },
  es_f_guide:          { en: "With a guide", hi: "गाइड वाले" },
  es_clear:            { en: "Clear filters", hi: "फ़िल्टर हटाएँ" },
  es_no_filter_match:        { en: "No PYQs match these filters.", hi: "इन फ़िल्टर से कोई प्रश्न नहीं मिला।" },
  es_any_year:         { en: "Any year", hi: "कोई भी वर्ष" },
  es_show_more:        { en: "Show more ({n} of {t})", hi: "और दिखाएँ ({t} में से {n})" },
  es_copies_empty_title: { en: "No topper essays here yet", hi: "यहाँ अभी कोई टॉपर निबंध नहीं" },
  es_copies_empty_text:  { en: "Essays from toppers' copies appear here once they are added.",
                           hi: "टॉपरों की कॉपियों के निबंध जुड़ते ही यहाँ दिखेंगे।" },
  es_no_match:         { en: "Nothing matches “{q}”.", hi: "“{q}” से कुछ नहीं मिला।" },
  es_access_note:      { en: "Copies marked Free open for everyone. The rest open with a Mains bundle.",
                         hi: "‘मुफ़्त’ वाली कॉपियाँ सबके लिए खुली हैं, बाकी मेन्स बंडल के साथ खुलती हैं।" },
  es_see_bundles:      { en: "See bundles", hi: "बंडल देखें" },
  es_locked_title:     { en: "Included with the Essay plan", hi: "निबंध प्लान में शामिल" },
  es_locked_text:      { en: "This copy opens with any bundle that includes Mains. Copies marked Free open for everyone.",
                         hi: "यह कॉपी मेन्स वाले किसी भी बंडल के साथ खुलती है। ‘मुफ़्त’ वाली कॉपियाँ सबके लिए खुली हैं।" },
  es_load_fail:        { en: "Couldn't load the essays.", hi: "निबंध लोड नहीं हो सके।" },

  es_v_close:          { en: "Close", hi: "बंद करें" },
  es_v_zoom_in:        { en: "Zoom in", hi: "बड़ा करें" },
  es_v_zoom_out:       { en: "Zoom out", hi: "छोटा करें" },
  es_v_page:           { en: "Page", hi: "पृष्ठ" },
  es_v_start:          { en: "Essay start", hi: "निबंध की शुरुआत" },
  es_v_starts:         { en: "Essay starts here", hi: "निबंध यहाँ से शुरू" },
  es_v_ends:           { en: "Essay ends here", hi: "निबंध यहाँ खत्म" },
  es_v_failed:         { en: "This page didn't load.", hi: "यह पृष्ठ लोड नहीं हुआ।" },
  es_v_retry:          { en: "Retry", hi: "फिर कोशिश करें" },
  es_v_denied:         { en: "This copy isn't included in your plan.", hi: "यह कॉपी आपके प्लान में शामिल नहीं है।" },
  es_v_no_pages:       { en: "This copy has no pages yet.", hi: "इस कॉपी में अभी कोई पृष्ठ नहीं है।" },

  // Essay study tools (0030): tabs, stars, done, notes, streak.
  es_tab_wiki:         { en: "Essay Wiki", hi: "निबंध विकी" },
  es_tab_notes:        { en: "My notes", hi: "मेरे नोट्स" },
  st_done_pyqs:        { en: "Essay PYQs done", hi: "निबंध प्रश्न पूरे" },
  st_streak_one:       { en: "1 day", hi: "1 दिन" },
  st_streak_n:         { en: "{n} days", hi: "{n} दिन" },
  st_streak_hint:      { en: "Streak: read an essay or finish a PYQ daily", hi: "लगातार दिन: रोज़ एक निबंध पढ़ें या एक प्रश्न पूरा करें" },
  st_saved_n:          { en: "{s} starred · {n} notes", hi: "{s} तारांकित · {n} नोट्स" },
  st_saved_one:        { en: "{s} starred · 1 note", hi: "{s} तारांकित · 1 नोट" },
  st_saved_hint:       { en: "Open My notes", hi: "मेरे नोट्स खोलें" },
  st_star:             { en: "Star", hi: "तारांकित करें" },
  st_unstar:           { en: "Remove star", hi: "तारा हटाएँ" },
  st_add_note:         { en: "Add a note", hi: "नोट जोड़ें" },
  st_notes_n:          { en: "{n} note", hi: "{n} नोट" },
  st_done:             { en: "Done", hi: "पूरा" },
  st_mark_done:        { en: "Mark done", hi: "पूरा करें" },
  st_new_note:         { en: "New note", hi: "नया नोट" },
  st_edit_note:        { en: "Edit note", hi: "नोट बदलें" },
  st_note_about:       { en: "About: {x}", hi: "विषय: {x}" },
  st_note_ph:          { en: "What will you use from this? An opening, an example, a line to remember…",
                         hi: "इसमें से आप क्या लेंगे? शुरुआत, कोई उदाहरण, याद रखने लायक पंक्ति…" },
  st_note_fail:        { en: "Couldn't save the note.", hi: "नोट सेव नहीं हो सका।" },
  st_delete:           { en: "Delete", hi: "हटाएँ" },
  st_cancel:           { en: "Cancel", hi: "रद्द करें" },
  st_save:             { en: "Save", hi: "सेव करें" },
  st_edit:             { en: "Edit", hi: "बदलें" },
  st_open_pyq:         { en: "Open PYQ", hi: "प्रश्न खोलें" },
  st_my_notes_n:       { en: "My notes ({n})", hi: "मेरे नोट्स ({n})" },
  st_f_pyq:            { en: "PYQs", hi: "प्रश्न" },
  st_f_answer:         { en: "Essays", hi: "निबंध" },
  st_f_snippet:        { en: "Wiki", hi: "विकी" },
  st_f_free:           { en: "Own notes", hi: "अपने नोट्स" },
  st_no_notes:         { en: "No notes yet", hi: "अभी कोई नोट नहीं" },
  st_no_notes_text:    { en: "Add a note from any PYQ, essay or wiki item, or start one here.",
                         hi: "किसी भी प्रश्न, निबंध या विकी से नोट जोड़ें, या यहीं से शुरू करें।" },
  st_star_pyqs_n:      { en: "Starred PYQs ({n})", hi: "तारांकित प्रश्न ({n})" },
  st_star_essays_n:    { en: "Starred essays ({n})", hi: "तारांकित निबंध ({n})" },
  st_star_snips_n:     { en: "Starred from the wiki ({n})", hi: "विकी से तारांकित ({n})" },
  st_no_stars:         { en: "Star a PYQ to keep it here.", hi: "किसी प्रश्न को तारांकित करें, वह यहाँ दिखेगा।" },
  st_sec_essays:       { en: "Topper essays", hi: "टॉपर निबंध" },
  st_sec_essays_n:     { en: "Topper essays · {n}", hi: "टॉपर निबंध · {n}" },
  st_sec_wiki:         { en: "Openings, quotes & stories", hi: "शुरुआत, उद्धरण और कहानियाँ" },
  st_read_one:         { en: "1 reader", hi: "1 पाठक" },
  st_read_n:           { en: "{n} readers", hi: "{n} पाठक" },

  // Learn to Write.
  ltw_btn:             { en: "Learn to Write", hi: "लिखना सीखें" },
  ltw_fail:            { en: "Couldn't load this guide.", hi: "यह गाइड लोड नहीं हो सकी।" },
  ltw_none:            { en: "Learn to Write is coming for this topic", hi: "इस विषय के लिए ‘लिखना सीखें’ जल्द आ रहा है" },
  ltw_none_text:       { en: "Meanwhile, read the toppers' essays and the wiki for this topic.",
                         hi: "तब तक इस विषय पर टॉपरों के निबंध और विकी पढ़ें।" },
  ltw_locked:          { en: "The full guide comes with Mains", hi: "पूरी गाइड मेन्स के साथ मिलती है" },
  ltw_locked_text:     { en: "Here is the core idea and the outline. Model paragraphs, openings and closings open with any bundle that includes Mains.",
                         hi: "यहाँ मूल विचार और रूपरेखा है। आदर्श अनुच्छेद, शुरुआत और समापन मेन्स वाले किसी भी बंडल के साथ खुलते हैं।" },
  ltw_spine:           { en: "The core idea", hi: "मूल विचार" },
  ltw_how_to:          { en: "How to read this topic", hi: "इस विषय को कैसे समझें" },
  ltw_sides:           { en: "Three sides to argue", hi: "तर्क के तीन पक्ष" },
  ltw_thesis:          { en: "Thesis", hi: "पक्ष" },
  ltw_antithesis:      { en: "Antithesis", hi: "विपक्ष" },
  ltw_synthesis:       { en: "Synthesis", hi: "समन्वय" },
  ltw_n_args:          { en: "{n} arguments", hi: "{n} तर्क" },
  ltw_blur_line:       { en: "a model paragraph with an example", hi: "उदाहरण सहित आदर्श अनुच्छेद" },
  ltw_intros:          { en: "Ways to open", hi: "शुरुआत के तरीके" },
  ltw_closings:        { en: "Ways to close", hi: "समापन के तरीके" },
  ltw_story:           { en: "Story", hi: "कहानी" },
  ltw_quote:           { en: "Quote", hi: "उद्धरण" },
  ltw_context:         { en: "Context", hi: "संदर्भ" },
  ltw_wayforward:      { en: "Way forward", hi: "आगे की राह" },
  ltw_reconcile:       { en: "Reconciliation", hi: "समन्वय" },
  ltw_pitfalls:        { en: "Traps to avoid", hi: "इन गलतियों से बचें" },
  ltw_from:            { en: "From", hi: "स्रोत:" },
  ltw_essay_of:        { en: "{n}'s essay", hi: "{n} का निबंध" },
  ltw_note:            { en: "Written by JUNOONIAS from the toppers' essays named under each point. The model paragraphs are ours; write your own version in your words.",
                         hi: "हर बिंदु के नीचे लिखे टॉपर निबंधों के आधार पर JUNOONIAS ने लिखा है। आदर्श अनुच्छेद हमारे हैं; आप अपने शब्दों में अपना संस्करण लिखें।" },

  // The Essay Wiki.
  wk_k_opening:        { en: "Opening", hi: "शुरुआत" },
  wk_k_closing:        { en: "Closing", hi: "समापन" },
  wk_k_quote:          { en: "Quote", hi: "उद्धरण" },
  wk_k_anecdote:       { en: "Story", hi: "कहानी" },
  wk_k_example:        { en: "Example", hi: "उदाहरण" },
  wk_k_statistic:      { en: "Data point", hi: "आँकड़ा" },
  wk_ks_opening:       { en: "Openings", hi: "शुरुआत" },
  wk_ks_closing:       { en: "Closings", hi: "समापन" },
  wk_ks_quote:         { en: "Quotes", hi: "उद्धरण" },
  wk_ks_anecdote:      { en: "Stories", hi: "कहानियाँ" },
  wk_ks_example:       { en: "Examples", hi: "उदाहरण" },
  wk_ks_statistic:     { en: "Data points", hi: "आँकड़े" },
  wk_all:              { en: "All", hi: "सभी" },
  wk_from:             { en: "From {n}'s essay: {q}", hi: "{n} के निबंध से: {q}" },
  wk_read_essay:       { en: "Read the essay", hi: "निबंध पढ़ें" },
  wk_editor_pick:      { en: "Editor's pick: written and fact-checked by our team", hi: "संपादक की पसंद: हमारी टीम द्वारा लिखित और जाँची हुई" },
  wk_use_here:         { en: "Use it here:", hi: "यहाँ ऐसे लगाएँ:" },
  wk_why:              { en: "Why it works: {x}", hi: "क्यों असरदार है: {x}" },
  wk_fits_one:         { en: "Fits 1 more topic", hi: "1 और विषय में काम आता है" },
  wk_fits_n:           { en: "Fits {n} more topics", hi: "{n} और विषयों में काम आता है" },
  wk_fail:             { en: "Couldn't load the wiki.", hi: "विकी लोड नहीं हो सका।" },
  wk_pyq_none:         { en: "No openings, quotes or stories for this topic yet.", hi: "इस विषय के लिए अभी कोई शुरुआत, उद्धरण या कहानी नहीं है।" },
  wk_none_here:        { en: "Nothing of this kind in this theme yet.", hi: "इस विषय में अभी इस तरह का कुछ नहीं है।" },
  wk_locked:           { en: "The wiki comes with Mains", hi: "विकी मेन्स के साथ मिलता है" },
  wk_locked_text:      { en: "These passages are taken from toppers' copies, so they open with the copies: free ones for everyone, the rest with a Mains bundle.",
                         hi: "ये अंश टॉपरों की कॉपियों से लिए गए हैं, इसलिए कॉपियों के साथ ही खुलते हैं: मुफ़्त वाले सबके लिए, बाकी मेन्स बंडल के साथ।" },
  wk_empty_title:      { en: "The Essay Wiki is on its way", hi: "निबंध विकी जल्द आ रहा है" },
  wk_empty_text:       { en: "Openings, closings, quotes and stories from toppers' essays, sorted by theme, appear here once they are reviewed.",
                         hi: "टॉपरों के निबंधों से शुरुआत, समापन, उद्धरण और कहानियाँ, थीम के हिसाब से, जाँच के बाद यहाँ दिखेंगी।" },
  wk_search:           { en: "Search this theme: a word, a name, a topper", hi: "इस विषय में खोजें: कोई शब्द, नाम या टॉपर" },
  // The GS Fact Bank: the wiki's card types for GS answers.
  wk_k_judgment:       { en: "Judgment", hi: "न्यायिक निर्णय" },
  wk_k_report:         { en: "Committee / report", hi: "समिति / रिपोर्ट" },
  wk_k_scheme:         { en: "Scheme / law", hi: "योजना / कानून" },
  wk_k_constitution:   { en: "Constitution", hi: "संविधान" },
  wk_k_history:        { en: "History", hi: "इतिहास" },
  wk_k_thinker:        { en: "Thinker", hi: "विचारक" },
  wk_ks_judgment:      { en: "Judgments", hi: "न्यायिक निर्णय" },
  wk_ks_report:        { en: "Committees & reports", hi: "समितियाँ एवं रिपोर्टें" },
  wk_ks_scheme:        { en: "Schemes & laws", hi: "योजनाएँ एवं कानून" },
  wk_ks_constitution:  { en: "Constitution", hi: "संविधान" },
  wk_ks_history:       { en: "History", hi: "इतिहास" },
  wk_ks_thinker:       { en: "Thinkers", hi: "विचारक" },
  gs_tab_wiki:         { en: "Fact Bank", hi: "तथ्य कोश" },
  gs_sec_wiki:         { en: "Facts to use", hi: "उपयोगी तथ्य" },
  gs_wk_editor_pick:   { en: "Fact card: written and fact-checked by our team", hi: "तथ्य कार्ड: हमारी टीम द्वारा लिखित और जाँचा हुआ" },
  gs_wk_pyq_none:      { en: "No fact cards for this question yet.", hi: "इस प्रश्न के लिए अभी कोई तथ्य कार्ड नहीं है।" },
  gs_wk_none_here:     { en: "Nothing of this kind in this topic yet.", hi: "इस टॉपिक में अभी इस तरह का कुछ नहीं है।" },
  gs_wk_empty_title:   { en: "The Fact Bank is on its way", hi: "तथ्य कोश जल्द आ रहा है" },
  gs_wk_empty_text:    { en: "Fact-checked data, judgments, reports, schemes, examples and thinkers, sorted by syllabus topic, appear here once they are reviewed.",
                         hi: "जाँचे हुए आँकड़े, न्यायिक निर्णय, रिपोर्टें, योजनाएँ, उदाहरण और विचारक, सिलेबस टॉपिक के हिसाब से, जाँच के बाद यहाँ दिखेंगे।" },
  gs_wk_search:        { en: "Search this topic: a word, a name, a year", hi: "इस टॉपिक में खोजें: कोई शब्द, नाम या वर्ष" },
  gs_wk_locked:        { en: "The Fact Bank comes with GS", hi: "तथ्य कोश GS के साथ मिलता है" },
  gs_wk_locked_text:   { en: "Fact cards open with the GS plan.", hi: "तथ्य कार्ड GS प्लान के साथ खुलते हैं।" },
  gs_wk_fail:          { en: "Couldn't load the Fact Bank.", hi: "तथ्य कोश लोड नहीं हो सका।" },
  gs_wk_fits_one:      { en: "How to use it in 1 question", hi: "1 प्रश्न में इसका उपयोग कैसे करें" },
  gs_wk_fits_n:        { en: "How to use it in {n} questions", hi: "{n} प्रश्नों में इसका उपयोग कैसे करें" },
});


export function AppProviders({ children }) {
  useBrandChrome();
  const [lang, setLangRaw] = useState(() => loadKey("lang", "en"));
  const [theme, setTheme] = useState(() => loadKey("theme", "light"));
  const [palette, setPaletteRaw] = useState(() => loadKey("palette", "ember"));

  const setLang = (l) => { setLangRaw(l); saveKey("lang", l); };
  const setPalette = (p) => { setPaletteRaw(p); saveKey("palette", p); };
  const toggle = () => setTheme((p) => { const n = p === "light" ? "dark" : "light"; saveKey("theme", n); return n; });
  const t = (k) => (STR[k] && (STR[k][lang] ?? STR[k].en)) ?? k;

  useEffect(() => {
    if (typeof document === "undefined") return;
    const el = document.documentElement;
    el.setAttribute("data-theme", theme);
    el.setAttribute("data-applang", lang);
    el.setAttribute("lang", lang);
    el.setAttribute("data-palette", palette);
    // Keep the browser chrome in step with the page, per palette.
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const p = PALETTES.find((x) => x.key === palette) || PALETTES[0];
      meta.setAttribute("content", theme === "light" ? p.cream : "#150609");
    }
  }, [theme, lang, palette]);

  return (
    <ThemeCtx.Provider value={{ theme, toggle, palette, setPalette }}>
      <LangCtx.Provider value={{ lang, t, setLang }}>{children}</LangCtx.Provider>
    </ThemeCtx.Provider>
  );
}

/* Floating language + theme toggles. */
export function ChromeControls({ light = false, palettePicker = false, segmented = false, paletteOnly = false }) {
  const { lang, t, setLang } = useLang();
  const { theme, toggle, palette, setPalette } = useTheme();
  const [open, setOpen] = useState(false);
  // The colour menu stays open until a colour is chosen, the pointer presses
  // somewhere else, or Esc. It used to close on mouse-leave, and the menu
  // hangs 8px below its button: crossing that gap on the way down to an
  // option counted as leaving, so all five options vanished before any could
  // be clicked.
  const palRef = useRef(null), palBtn = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (palRef.current && !palRef.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === "Escape") { setOpen(false); palBtn.current?.focus(); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  // These are inline-styled, and inline styles beat the stylesheet — so the
  // touch-target floor has to be set here rather than in the CSS baseline.
  // The audit measured them at 28px tall on both phone and tablet.
  // Only the colours are inline; all sizing lives in .jn-pill so the
  // coarse-pointer touch-target rule can raise it. An inline minHeight would
  // beat the stylesheet and pin these at the wrong size on a phone.
  // On a light ground the pills are white chips tinted with the palette's own
  // deep colour, so they follow the colour theme (they were fixed maroon).
  const pill = {
    border: "1px solid " + (light ? "rgba(255,255,255,.38)" : "color-mix(in srgb, var(--brand-800) 22%, transparent)"),
    background: light ? "rgba(0,0,0,.22)" : "rgba(255,255,255,.82)",
    color: light ? "#fdeecb" : "var(--brand-800)",
  };
  const paletteMenu = (
    <div className="jn-pal-wrap" ref={palRef}>
      <button type="button" className="jn-pill jn-pill-icon" style={pill} ref={palBtn}
              onClick={() => setOpen(!open)} aria-label={t("nav_colour_change")} aria-expanded={open}>
        <Palette size={14} />
      </button>
      {open && (
        <div className="jn-palettes" role="menu">
          <div className="jn-palettes-t">{t("nav_colour")}</div>
          {PALETTES.map((p) => (
            <button key={p.key} role="menuitemradio" aria-checked={palette === p.key}
                    className={"jn-pal" + (palette === p.key ? " on" : "")}
                    onClick={() => { setPalette(p.key); setOpen(false); }}>
              <span className="jn-pal-sw" style={{ background: p.brand, borderColor: p.cream }} />
              <span>
                <b>{lang === "hi" ? p.labelHi : p.label}</b>
                <em>{lang === "hi" ? p.hintHi : p.hint}</em>
              </span>
              {palette === p.key && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  /* Just the colour chooser. On a phone language and theme live in the header
     capsule, so the menu shows only what the header does not — the palette
     picker was briefly lost when the whole block was hidden to avoid showing
     language and theme twice. */
  if (paletteOnly) {
    return <div style={{ display: "flex", gap: 6 }}>{paletteMenu}</div>;
  }

  /* Segmented: language and theme read as one object with a hairline between
     them, rather than two separate circles competing with the primary action
     beside them. Same buttons, same behaviour — only the chrome differs. */
  if (segmented) {
    return (
      <div className="jn-seg">
        <button type="button" className="jn-seg-btn" onClick={() => setLang(lang === "en" ? "hi" : "en")}
                aria-label={lang === "en" ? "Switch to Hindi" : "Switch to English"}>
          <Globe size={13} />
          <span className="jn-seg-label">{lang === "en" ? "हि" : "EN"}</span>
        </button>
        <span className="jn-seg-div" aria-hidden="true" />
        <button type="button" className="jn-seg-btn jn-seg-icon" onClick={toggle}
                aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}>
          {theme === "light" ? <Moon size={14} /> : <Sun size={14} />}
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", gap: 6 }}>
      <button type="button" className="jn-pill" style={pill} onClick={() => setLang(lang === "en" ? "hi" : "en")}
              aria-label={lang === "en" ? "Switch to Hindi" : "Switch to English"}>
        <Globe size={13} />{" "}
        <span className="jn-pill-label jn-pill-long">{lang === "en" ? "हिन्दी" : "English"}</span>
        <span className="jn-pill-label jn-pill-short">{lang === "en" ? "हि" : "EN"}</span>
      </button>
      <button type="button" className="jn-pill jn-pill-icon" style={pill} onClick={toggle}
              aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}>
        {theme === "light" ? <Moon size={14} /> : <Sun size={14} />}
      </button>

      {palettePicker && paletteMenu}
    </div>
  );
}
