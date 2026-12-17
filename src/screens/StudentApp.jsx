import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { FileText, GraduationCap, FolderOpen, Search, X, Check, ChevronRight, Menu, CheckCircle2, BookOpen, Clock, Layers, Eye, Save, TrendingUp, Home, BarChart3, Trophy, User, Flame, Target, Award, Play, RotateCcw, Lock, Calendar, Bell, Zap, ArrowUp, ArrowDown, Medal, Sparkles, LogOut, Share2, Camera, Gift, Copy, Users, UserPlus, Wallet, IndianRupee, MessageSquare, Star, Send, PenLine, ChevronLeft, Pause, Link2 } from "lucide-react";
import { AreaChart, Area, LineChart, Line, ReferenceLine, ReferenceDot, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from "recharts";
import { DiyaLogo } from "../ui/Brand.jsx";
import { ChromeControls } from "../lib/i18n.jsx";
import { useLang } from "../lib/contexts.js";
import { EmptyState, ErrorState, SkeletonCards } from "../ui/Feedback.jsx";

import * as DB from "../lib/db.js";
import { askedOpenView, removeKey, OPEN_VIEW_KEY } from "../lib/storage.js";
import { fmtDate, fmtLongDate, fmtDuration, daysUntil, uid, initials, gradeFor, SEM } from "../lib/format.js";
import { groupBySeries, seriesIn, shortTestTitle, titleIn } from "../lib/testOrder.js";
import Pattern from "../ui/Pattern.jsx";
import { ReviewCard, ReviewStyles } from "../ui/Review.jsx";

// The Essay section is its own chunk, fetched the first time a student opens
// it, so it adds nothing to the dashboard's first paint.
const EssayView = React.lazy(() => import("./EssayView.jsx"));
const GsView = React.lazy(() => import("./GsView.jsx"));

const StudentApp = (() => {
/* ============================================================
   LIVE DATA
   Everything on the student side used to come from hardcoded
   arrays — attempts, tests, batches, materials, the leaderboard,
   the activity heatmap. All of it now comes from the database
   through one context, loaded once and shared by every view.
   ============================================================ */
const DataCtx = React.createContext(null);
const useData = () => React.useContext(DataCtx);

const QUOTES = ["sd_q1", "sd_q2", "sd_q3", "sd_q4", "sd_q5"];

/** Aggregates the dashboard needs, derived from real attempts. */
function derive(attempts, activity) {
  const n = attempts.length;
  if (n === 0) {
    return { n: 0, avgScore: 0, bestScore: 0, bestPct: null, bestRank: null,
             avgAcc: 0, bestAcc: 0, totalTime: 0, streak: DB.streakFrom(activity),
             activeDays: activity.filter((d) => d.count > 0).length, lastDelta: null };
  }
  const scorePcts = attempts.map((a) => a.scorePct);
  const percentiles = attempts.map((a) => a.percentile).filter((p) => typeof p === "number");
  const ranks = attempts.map((a) => a.rank).filter((r) => typeof r === "number");
  const avgScore = scorePcts.reduce((x, y) => x + y, 0) / n;
  const lastTwo = scorePcts.slice(-2);
  return {
    n,
    avgScore,
    bestScore: Math.max(...scorePcts),
    bestPct: percentiles.length ? Math.max(...percentiles) : null,
    bestRank: ranks.length ? Math.min(...ranks) : null,
    avgAcc: attempts.reduce((x, a) => x + a.accuracy, 0) / n,
    bestAcc: Math.max(...attempts.map((a) => a.accuracy)),
    totalTime: attempts.reduce((x, a) => x + a.timeSec, 0),
    streak: DB.streakFrom(activity),
    activeDays: activity.filter((d) => d.count > 0).length,
    lastDelta: lastTwo.length === 2 ? lastTwo[1] - lastTwo[0] : null,
  };
}

/** Badges a student has genuinely earned — no participation trophies.
 *  Titles and blurbs are dictionary keys, not text: hardcoded here they stayed
 *  English on a Hindi profile. */
/* Each badge also carries how far along the student is (prog 0..1) and a short
   "where you are / what it takes" label, so a locked badge shows a path to it. */
function achievementsFor(d) {
  const r = (x) => Math.round(x);
  const p = (cur, goal) => Math.max(0, Math.min(1, goal ? cur / goal : 0));
  const rankP = (goal) => (d.bestRank != null ? p(goal, d.bestRank) : 0);
  const rankL = (goal) => (d.bestRank != null ? `#${d.bestRank} → #${goal}` : `— → #${goal}`);
  return [
    { key: "first", tKey: "ach_first_t", dKey: "ach_first_d", icon: Play, earned: d.n >= 1, prog: p(d.n, 1), label: `${Math.min(d.n, 1)}/1` },
    { key: "ten", tKey: "ach_ten_t", dKey: "ach_ten_d", icon: FileText, earned: d.n >= 10, prog: p(d.n, 10), label: `${Math.min(d.n, 10)}/10` },
    { key: "score70", tKey: "ach_score_t", dKey: "ach_score_d", icon: Target, earned: d.bestScore >= 70, prog: p(d.bestScore, 70), label: `${r(d.bestScore)}% / 70%` },
    { key: "streak7", tKey: "ach_fire_t", dKey: "ach_fire_d", icon: Flame, earned: d.streak >= 7, prog: p(d.streak, 7), label: `${Math.min(d.streak, 7)}/7` },
    { key: "pct80", tKey: "ach_pct_t", dKey: "ach_pct_d", icon: TrendingUp, earned: (d.bestPct ?? 0) >= 80, prog: p(d.bestPct ?? 0, 80), label: `${r(d.bestPct ?? 0)} / 80` },
    { key: "rank100", tKey: "ach_rank_t", dKey: "ach_rank_d", icon: Medal, earned: d.bestRank != null && d.bestRank <= 100, prog: rankP(100), label: rankL(100) },
    { key: "acc90", tKey: "ach_acc_t", dKey: "ach_acc_d", icon: Zap, earned: d.bestAcc >= 90, prog: p(d.bestAcc, 90), label: `${r(d.bestAcc)}% / 90%` },
    { key: "twentyfive", tKey: "ach_25_t", dKey: "ach_25_d", icon: Award, earned: d.n >= 25, prog: p(d.n, 25), label: `${Math.min(d.n, 25)}/25` },
    { key: "top10", tKey: "ach_top10_t", dKey: "ach_top10_d", icon: Trophy, earned: d.bestRank != null && d.bestRank <= 10, prog: rankP(10), label: rankL(10) },
    { key: "streak30", tKey: "ach_un_t", dKey: "ach_un_d", icon: Sparkles, earned: d.streak >= 30, prog: p(d.streak, 30), label: `${Math.min(d.streak, 30)}/30` },
  ];
}

/* Levels: 100 XP a test, 20 an active day (last 12 weeks), 150 a badge. */
const LEVELS = [0, 300, 800, 1500, 2500, 4000, 6000];
function levelOf(d, earned) {
  const xp = d.n * 100 + d.activeDays * 20 + earned * 150;
  let lv = 0;
  while (lv + 1 < LEVELS.length && xp >= LEVELS[lv + 1]) lv++;
  const floor = LEVELS[lv], ceil = LEVELS[lv + 1] ?? null;
  return { xp, lv: lv + 1, floor, ceil, prog: ceil ? (xp - floor) / (ceil - floor) : 1 };
}


const CSS = `
:root{
  --navy:#b8923a; --navy-2:#5b1414; --gold:#dca84a; --gold-2:#d4a64a;
  --bg:#fdf6e3; --card:#ffffff; --ink:#2a1810; --muted:#7a6450; --line:#e8dcc0;
  --green:#1f8a4c; --amber:#d4a64a; --red:#c0392b; --blue:#c39d44; --purple:#7a1f1f;
  --grn-bg:#e8f6ee; --amb-bg:#fcf3df; --red-bg:#fbeaea;
  --hair:#fdf6e3;
}

/* ---- DARK THEME ----------------------------------------------------------
   The toggle already set data-theme on <html>; there was simply nothing here
   listening for it. Only surface tokens are redefined — the semantic accents
   (green / amber / red) keep their meaning in both themes, just on darker
   tinted backgrounds so they stay legible.                                  */
[data-theme="dark"]{
  --bg:#221109; --card:#2e1a10; --ink:#f6e9d2; --muted:#a89272; --line:#3f2718;
  --hair:#2a160c;
  --navy:#e0b45f; --navy-2:#c9603f; --gold:#e8c375; --gold-2:#dcb45f;
  --green:#5cc98a; --amber:#e8c375; --red:#f08a7a; --blue:#d9b877; --purple:#e07a52;
  --grn-bg:#12301f; --amb-bg:#33260d; --red-bg:#3a1614;
}
[data-theme="dark"] .sd-root,
[data-theme="dark"] .ad-root,
[data-theme="dark"] .ee-root{ color-scheme:dark; }
[data-theme="dark"] .sd-root input,
[data-theme="dark"] .sd-root select,
[data-theme="dark"] .sd-root textarea,
[data-theme="dark"] .ad-root input,
[data-theme="dark"] .ad-root select,
[data-theme="dark"] .ad-root textarea,
[data-theme="dark"] .ee-root input{
  background:var(--card); color:var(--ink); border-color:var(--line);
}
[data-theme="dark"] .sd-root .card,
[data-theme="dark"] .ad-root .panel,
[data-theme="dark"] .ee-root .panel{ box-shadow:0 6px 22px rgba(0,0,0,.34); }
[data-theme="dark"] .modal,
[data-theme="dark"] .notif{ background:var(--card); border-color:var(--line); }
[data-theme="dark"] .overlay,
[data-theme="dark"] .scrim{ background:rgba(0,0,0,.62); }
[data-theme="dark"] .tbl thead th{ background:var(--hair); color:var(--muted); }
[data-theme="dark"] .tbl tbody tr:hover{ background:var(--hair); }
/* These three were painted #ffffff outright, so in dark mode the top bar hid
   the page title (light ink on white) and ghost buttons and tabs glared. */
[data-theme="dark"] .topbar{ background:var(--card); border-bottom-color:var(--line); }
[data-theme="dark"] .btn-ghost{ background:transparent; border-color:var(--line); color:var(--ink); }
[data-theme="dark"] .btn-ghost:hover{ background:var(--hair); border-color:var(--gold-2); }
[data-theme="dark"] .tab{ background:var(--card); border-color:var(--line); color:var(--ink); }
[data-theme="dark"] .tab.active{ background:var(--navy); border-color:var(--navy); color:#2a1608; }
[data-theme="dark"] .stat,
[data-theme="dark"] .test-card,
[data-theme="dark"] .batch-card,
[data-theme="dark"] .ach,
[data-theme="dark"] .mat-card{ background:var(--card); }
*{box-sizing:border-box}
.sd-root{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--ink);
  font-variant-numeric:tabular-nums;line-height:1.5;background:var(--bg);min-height:100vh;display:flex}
.sd-root :where(button){font-family:inherit;cursor:pointer;border:none;background:none}
.sd-root input{font-family:inherit}
.sd-root a{text-decoration:none}

/* SIDEBAR */
.sb{width:244px;background:linear-gradient(180deg,#7c5e16,#5e4610);color:#ecdcb6;flex:0 0 auto;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;z-index:40}
.sb-brand{padding:20px;border-bottom:1px solid rgba(255,255,255,.08)}
.sb-logo{display:flex;align-items:center;gap:11px}
.sb-mark{width:36px;height:36px;border-radius:9px;background:linear-gradient(135deg,var(--gold),var(--gold-2));display:grid;place-items:center;color:#ffffff;font-weight:800;font-size:16px;flex:0 0 auto}
.sb-name{font-weight:800;font-size:15px;color:#ffffff;line-height:1.15}
.sb-tag{font-size:11px;color:#e8d8b0}
.sb-nav{flex:1;padding:14px 12px;overflow-y:auto}
.sb-item{display:flex;align-items:center;gap:12px;padding:11px 13px;border-radius:9px;font-size:14px;font-weight:600;color:#d8cba6;width:100%;text-align:left;transition:.13s;margin-bottom:3px;position:relative}
.sb-item:hover{background:rgba(255,255,255,.06);color:#ffffff}
.sb-item.active{background:rgba(255,255,255,.1);color:#ffffff}
.sb-item.active::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:3px;background:var(--gold)}
.sb-streak{margin:8px 12px 0;background:rgba(247,107,107,.14);border:1px solid rgba(247,107,107,.3);border-radius:11px;padding:13px 14px}
.sb-streak-top{display:flex;align-items:center;gap:8px;color:#f2dcae;font-weight:800;font-size:14px}
.sb-streak-sub{font-size:11.5px;color:#f1e4c4;margin-top:4px}

/* MAIN */
.main{flex:1;min-width:0;display:flex;flex-direction:column}
.topbar{background:#ffffff;border-bottom:1px solid var(--line);padding:13px 26px;display:flex;align-items:center;justify-content:space-between;gap:14px;position:sticky;top:0;z-index:30}
.topbar h1{margin:0;font-size:19px;font-weight:800;letter-spacing:-.01em}
.topbar .sub{font-size:12.5px;color:var(--muted);margin-top:1px}
.tb-right{display:flex;align-items:center;gap:14px}
.bell{position:relative;width:40px;height:40px;border-radius:10px;border:1px solid var(--line);display:grid;place-items:center;color:#7a6450}
.bell:hover{background:#fdf6e3;color:var(--navy)}
.bell-dot{position:absolute;top:9px;right:9px;width:8px;height:8px;border-radius:50%;background:var(--red);border:1.5px solid #ffffff}
.notif{position:absolute;top:52px;right:0;width:320px;background:#ffffff;border:1px solid var(--line);border-radius:13px;box-shadow:0 16px 40px rgba(20,120,140,.18);overflow:hidden;z-index:50}
.notif-head{padding:14px 16px;border-bottom:1px solid var(--line);font-weight:800;font-size:14px}
.notif-item{display:flex;gap:11px;padding:13px 16px;border-bottom:1px solid #fdf6e3}
.notif-item:last-child{border-bottom:none}
.notif-ic{width:32px;height:32px;border-radius:8px;display:grid;place-items:center;flex:0 0 auto}
.notif-t{font-size:13px;font-weight:700;color:#2e1c12}
.notif-d{font-size:12px;color:var(--muted);margin-top:2px}
.tb-av{width:38px;height:38px;border-radius:10px;background:var(--navy);color:#ffffff;display:grid;place-items:center;font-weight:800;font-size:14px;border:0;cursor:pointer;padding:0;font-family:inherit;transition:transform .16s ease,box-shadow .16s ease}
.tb-av:hover{transform:translateY(-1px);box-shadow:0 6px 16px rgba(90,40,10,.22)}
/* Two renderings of the same controls: the desktop pill pair in .tb-chrome,
   and PublicSite's segmented capsule (import { ChromeControls } already
   pulls this in) in .tb-chrome-mobile. Measured on the live segmented
   control before choosing this over a drawer: 56px at "हि", 61px at "EN",
   34px tall -- small enough that bell + segment + logout + avatar hold one
   row on a 320px phone without any of them shrinking; the title truncates
   first, which is the right thing to give up. */
.tb-chrome{display:inline-flex;align-items:center}
.tb-chrome-mobile{display:none}
/* color is explicit rather than inherited -- .bell and .tb-av both state
   their own colour already; this was the one control in the row relying on
   .sd-root's --ink to reach it unchanged through every ancestor. */
.hamburger{display:none;width:40px;height:40px;border-radius:10px;border:1px solid var(--line);align-items:center;justify-content:center;color:var(--ink)}
.content{padding:26px;max-width:1240px;width:100%;margin:0 auto}
.sd-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;
  padding:20px 26px 26px;max-width:1240px;margin:0 auto;width:100%;
  border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}
.sd-foot a,.sd-foot button.flink{color:var(--navy);text-decoration:none;font-weight:600;
  background:none;border:0;font-family:inherit;font-size:inherit;cursor:pointer;padding:0}
.sd-foot a:hover,.sd-foot button.flink:hover{text-decoration:underline}
/* i18n.jsx's shared touch-target rule forces every button to 44px tall on a
   coarse pointer -- fine for a full-width footer link sitting alone in its
   own row (PublicSite's footer), but "All test series" here sits inline
   between two lines of plain 12.5px text. Measured: that turned a 16px text
   row into a 44px one, while the copyright row above stayed 16px -- exactly
   the lopsided, over-spaced footer being reported. ".sd-root .main .sd-foot
   button.flink" out-specifies that shared rule (4 classes vs. 3), so the
   line itself stays text-sized; the ::after restores the real 44px tap
   target without anyone seeing it. */
.sd-root .main .sd-foot button.flink{min-height:0;position:relative}
.sd-foot button.flink::after{content:"";position:absolute;left:0;right:0;top:-14px;bottom:-14px}

/* CARDS */
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:0 1px 3px rgba(20,120,140,.05)}
.card-pad{padding:22px}
.sec-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;flex-wrap:wrap}
.sec-head h2{margin:0;font-size:16px;font-weight:800}
.sec-head .note{font-size:12.5px;color:var(--muted);margin-top:2px}
.eyebrow{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold-2);font-weight:800}

/* HERO */
.hero{background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%201200%20360%27%3E%3Cg%20fill%3D%27none%27%20stroke%3D%27%230a4f5e%27%20stroke-width%3D%273.2%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M120%2095%20q22%20-20%2044%200%20q22%20-20%2044%200%27%20opacity%3D%270.20%27%2F%3E%3Cpath%20d%3D%27M300%2062%20q16%20-14%2032%200%20q16%20-14%2032%200%27%20opacity%3D%270.16%27%2F%3E%3Cpath%20d%3D%27M520%20102%20q20%20-18%2040%200%20q20%20-18%2040%200%27%20opacity%3D%270.18%27%2F%3E%3Cpath%20d%3D%27M720%2056%20q14%20-12%2028%200%20q14%20-12%2028%200%27%20opacity%3D%270.14%27%2F%3E%3Cpath%20d%3D%27M900%2098%20q24%20-22%2048%200%20q24%20-22%2048%200%27%20opacity%3D%270.20%27%2F%3E%3Cpath%20d%3D%27M1050%2066%20q16%20-14%2032%200%20q16%20-14%2032%200%27%20opacity%3D%270.16%27%2F%3E%3Cpath%20d%3D%27M430%20152%20q12%20-10%2024%200%20q12%20-10%2024%200%27%20opacity%3D%270.12%27%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E") no-repeat center 16px / 88% auto,radial-gradient(ellipse 55% 50% at 16% 4%, rgba(255,255,255,.55), transparent 72%),radial-gradient(ellipse 46% 42% at 83% 2%, rgba(255,255,255,.40), transparent 72%),url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%201200%20220%27%3E%3Cdefs%3E%3ClinearGradient%20id%3D%27bk0%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270.04%27%20stop-color%3D%27%23b5714f%27%20stop-opacity%3D%270%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23b5714f%27%20stop-opacity%3D%270.62%27%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%27bk1%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270.04%27%20stop-color%3D%27%23ad8c48%27%20stop-opacity%3D%270%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23ad8c48%27%20stop-opacity%3D%270.62%27%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%27bk2%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270.04%27%20stop-color%3D%27%235d8576%27%20stop-opacity%3D%270%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%235d8576%27%20stop-opacity%3D%270.62%27%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%27bk3%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270.04%27%20stop-color%3D%27%236f6398%27%20stop-opacity%3D%270%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%236f6398%27%20stop-opacity%3D%270.62%27%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%27bk4%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270.04%27%20stop-color%3D%27%233f7a88%27%20stop-opacity%3D%270%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%233f7a88%27%20stop-opacity%3D%270.62%27%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%27bk5%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270.04%27%20stop-color%3D%27%239a564c%27%20stop-opacity%3D%270%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%239a564c%27%20stop-opacity%3D%270.62%27%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%27bk6%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270.04%27%20stop-color%3D%27%237e8a4e%27%20stop-opacity%3D%270%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%237e8a4e%27%20stop-opacity%3D%270.62%27%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%27bk7%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270.04%27%20stop-color%3D%27%2348688f%27%20stop-opacity%3D%270%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%2348688f%27%20stop-opacity%3D%270.62%27%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cg%20opacity%3D%270.42%27%3E%3Crect%20x%3D%270%27%20y%3D%270%27%20width%3D%2723%27%20height%3D%27220%27%20fill%3D%27url%28%23bk0%29%27%2F%3E%3Crect%20x%3D%2724%27%20y%3D%270%27%20width%3D%2732%27%20height%3D%27220%27%20fill%3D%27url%28%23bk1%29%27%2F%3E%3Crect%20x%3D%2757%27%20y%3D%270%27%20width%3D%2741%27%20height%3D%27220%27%20fill%3D%27url%28%23bk2%29%27%2F%3E%3Crect%20x%3D%2799%27%20y%3D%270%27%20width%3D%2716%27%20height%3D%27220%27%20fill%3D%27url%28%23bk3%29%27%2F%3E%3Crect%20x%3D%27116%27%20y%3D%270%27%20width%3D%2725%27%20height%3D%27220%27%20fill%3D%27url%28%23bk4%29%27%2F%3E%3Crect%20x%3D%27142%27%20y%3D%270%27%20width%3D%2734%27%20height%3D%27220%27%20fill%3D%27url%28%23bk5%29%27%2F%3E%3Crect%20x%3D%27177%27%20y%3D%270%27%20width%3D%2743%27%20height%3D%27220%27%20fill%3D%27url%28%23bk6%29%27%2F%3E%3Crect%20x%3D%27221%27%20y%3D%270%27%20width%3D%2718%27%20height%3D%27220%27%20fill%3D%27url%28%23bk7%29%27%2F%3E%3Crect%20x%3D%27240%27%20y%3D%270%27%20width%3D%2727%27%20height%3D%27220%27%20fill%3D%27url%28%23bk0%29%27%2F%3E%3Crect%20x%3D%27268%27%20y%3D%270%27%20width%3D%2736%27%20height%3D%27220%27%20fill%3D%27url%28%23bk1%29%27%2F%3E%3Crect%20x%3D%27305%27%20y%3D%270%27%20width%3D%2745%27%20height%3D%27220%27%20fill%3D%27url%28%23bk2%29%27%2F%3E%3Crect%20x%3D%27351%27%20y%3D%270%27%20width%3D%2720%27%20height%3D%27220%27%20fill%3D%27url%28%23bk3%29%27%2F%3E%3Crect%20x%3D%27372%27%20y%3D%270%27%20width%3D%2729%27%20height%3D%27220%27%20fill%3D%27url%28%23bk4%29%27%2F%3E%3Crect%20x%3D%27402%27%20y%3D%270%27%20width%3D%2738%27%20height%3D%27220%27%20fill%3D%27url%28%23bk5%29%27%2F%3E%3Crect%20x%3D%27441%27%20y%3D%270%27%20width%3D%2747%27%20height%3D%27220%27%20fill%3D%27url%28%23bk6%29%27%2F%3E%3Crect%20x%3D%27489%27%20y%3D%270%27%20width%3D%2722%27%20height%3D%27220%27%20fill%3D%27url%28%23bk7%29%27%2F%3E%3Crect%20x%3D%27512%27%20y%3D%270%27%20width%3D%2731%27%20height%3D%27220%27%20fill%3D%27url%28%23bk0%29%27%2F%3E%3Crect%20x%3D%27544%27%20y%3D%270%27%20width%3D%2740%27%20height%3D%27220%27%20fill%3D%27url%28%23bk1%29%27%2F%3E%3Crect%20x%3D%27585%27%20y%3D%270%27%20width%3D%2749%27%20height%3D%27220%27%20fill%3D%27url%28%23bk2%29%27%2F%3E%3Crect%20x%3D%27635%27%20y%3D%270%27%20width%3D%2724%27%20height%3D%27220%27%20fill%3D%27url%28%23bk3%29%27%2F%3E%3Crect%20x%3D%27660%27%20y%3D%270%27%20width%3D%2733%27%20height%3D%27220%27%20fill%3D%27url%28%23bk4%29%27%2F%3E%3Crect%20x%3D%27694%27%20y%3D%270%27%20width%3D%2742%27%20height%3D%27220%27%20fill%3D%27url%28%23bk5%29%27%2F%3E%3Crect%20x%3D%27737%27%20y%3D%270%27%20width%3D%2717%27%20height%3D%27220%27%20fill%3D%27url%28%23bk6%29%27%2F%3E%3Crect%20x%3D%27755%27%20y%3D%270%27%20width%3D%2726%27%20height%3D%27220%27%20fill%3D%27url%28%23bk7%29%27%2F%3E%3Crect%20x%3D%27782%27%20y%3D%270%27%20width%3D%2735%27%20height%3D%27220%27%20fill%3D%27url%28%23bk0%29%27%2F%3E%3Crect%20x%3D%27818%27%20y%3D%270%27%20width%3D%2744%27%20height%3D%27220%27%20fill%3D%27url%28%23bk1%29%27%2F%3E%3Crect%20x%3D%27863%27%20y%3D%270%27%20width%3D%2719%27%20height%3D%27220%27%20fill%3D%27url%28%23bk2%29%27%2F%3E%3Crect%20x%3D%27883%27%20y%3D%270%27%20width%3D%2728%27%20height%3D%27220%27%20fill%3D%27url%28%23bk3%29%27%2F%3E%3Crect%20x%3D%27912%27%20y%3D%270%27%20width%3D%2737%27%20height%3D%27220%27%20fill%3D%27url%28%23bk4%29%27%2F%3E%3Crect%20x%3D%27950%27%20y%3D%270%27%20width%3D%2746%27%20height%3D%27220%27%20fill%3D%27url%28%23bk5%29%27%2F%3E%3Crect%20x%3D%27997%27%20y%3D%270%27%20width%3D%2721%27%20height%3D%27220%27%20fill%3D%27url%28%23bk6%29%27%2F%3E%3Crect%20x%3D%271019%27%20y%3D%270%27%20width%3D%2730%27%20height%3D%27220%27%20fill%3D%27url%28%23bk7%29%27%2F%3E%3Crect%20x%3D%271050%27%20y%3D%270%27%20width%3D%2739%27%20height%3D%27220%27%20fill%3D%27url%28%23bk0%29%27%2F%3E%3Crect%20x%3D%271090%27%20y%3D%270%27%20width%3D%2748%27%20height%3D%27220%27%20fill%3D%27url%28%23bk1%29%27%2F%3E%3Crect%20x%3D%271139%27%20y%3D%270%27%20width%3D%2723%27%20height%3D%27220%27%20fill%3D%27url%28%23bk2%29%27%2F%3E%3Crect%20x%3D%271163%27%20y%3D%270%27%20width%3D%2732%27%20height%3D%27220%27%20fill%3D%27url%28%23bk3%29%27%2F%3E%3Crect%20x%3D%271196%27%20y%3D%270%27%20width%3D%2741%27%20height%3D%27220%27%20fill%3D%27url%28%23bk4%29%27%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E") no-repeat bottom / 100% 42%,linear-gradient(135deg,#9a2a2a 0%,#c39d44 100%);border-radius:18px;color:#ffffff;padding:26px 28px;display:grid;grid-template-columns:1fr auto;gap:24px;align-items:center;box-shadow:0 16px 40px rgba(18,140,170,.26);margin-bottom:22px;overflow:hidden}
@media(max-width:680px){.hero{grid-template-columns:1fr}}
.hero-greet{font-size:23px;font-weight:800;letter-spacing:-.01em;text-shadow:0 1px 12px rgba(8,70,84,.30)}
.hero-quote{font-size:13.5px;color:#fffaef;margin-top:6px;display:flex;align-items:center;gap:8px;text-shadow:0 1px 9px rgba(8,70,84,.34)}
/* A light rgba(247,107,107,.16) tint over the hero's own dark-red-to-gold
   gradient barely darkens anything -- wherever the box happened to land on
   the gold end, cream/gold text on it dropped to a ~1.4-2.1 contrast ratio,
   nowhere near the 4.5 WCAG floor its neighbouring greeting text (which gets
   its own text-shadow) already meets. A near-black backdrop at 42% gives a
   contrast floor of ~4.2+ against BOTH ends of the gradient, measured. */
.hero-cd{background:rgba(20,8,8,.42);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:16px 22px;text-align:center;min-width:150px}
.hero-cd-n{font-size:34px;font-weight:800;color:#f2dcae;line-height:1}
.hero-cd-l{font-size:11.5px;color:#f1e4c4;margin-top:5px;font-weight:600}
.hero-cd-d{font-size:11px;color:#e9dcc0;margin-top:2px}

/* STATS */
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;margin-bottom:22px}
.stat{background:#ffffff;border:1px solid var(--line);border-radius:13px;padding:18px;box-shadow:0 1px 3px rgba(20,120,140,.05)}
.stat-ic{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;margin-bottom:13px}
.stat-n{font-size:26px;font-weight:800;line-height:1;letter-spacing:-.02em}
.stat-l{font-size:12.5px;color:var(--muted);margin-top:6px;font-weight:600}
.stat-sub{font-size:11.5px;color:#aa9a7a;margin-top:3px;display:flex;align-items:center;gap:4px}

/* GRID */
.grid2{display:grid;grid-template-columns:1.4fr 1fr;gap:18px}
.grid2b{display:grid;grid-template-columns:1fr 1fr;gap:18px}
@media(max-width:900px){.grid2,.grid2b{grid-template-columns:1fr}}
.grid3{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:18px}
.grid3>*{min-width:0}
@media(max-width:1100px){.grid3{grid-template-columns:1fr 1fr}.grid3>.nx-card{grid-column:1/-1}}
@media(max-width:640px){.grid3{grid-template-columns:1fr}}
/* Hero: slow drifting embers + a light sheen across it */
.hero-live{position:relative;overflow:hidden}
.hero-live>*{position:relative;z-index:1}
.hero-live::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;
  background:linear-gradient(105deg,transparent 35%,rgba(255,240,205,.16) 50%,transparent 65%);background-size:250% 100%;
  animation:hero-sheen 7s ease-in-out infinite}
@keyframes hero-sheen{0%{background-position:130% 0}60%,100%{background-position:-30% 0}}
.hero-embers{position:absolute!important;inset:0;z-index:0!important;pointer-events:none}
.hero-embers i{position:absolute;bottom:-8px;width:5px;height:5px;border-radius:50%;background:#ffd58a;
  box-shadow:0 0 8px 2px rgba(255,190,90,.55);opacity:0;animation:ember 9s linear infinite}
.hero-embers i:nth-child(1){left:6%;animation-delay:0s}.hero-embers i:nth-child(2){left:13%;animation-delay:2.4s;animation-duration:11s}
.hero-embers i:nth-child(3){left:21%;animation-delay:4.1s}.hero-embers i:nth-child(4){left:29%;animation-delay:1.2s;animation-duration:10s}
.hero-embers i:nth-child(5){left:37%;animation-delay:6s}.hero-embers i:nth-child(6){left:45%;animation-delay:3.3s;animation-duration:12s}
.hero-embers i:nth-child(7){left:52%;animation-delay:7.5s}.hero-embers i:nth-child(8){left:60%;animation-delay:.6s;animation-duration:10.5s}
.hero-embers i:nth-child(9){left:67%;animation-delay:5.2s}.hero-embers i:nth-child(10){left:74%;animation-delay:2s;animation-duration:11.5s}
.hero-embers i:nth-child(11){left:81%;animation-delay:6.8s}.hero-embers i:nth-child(12){left:88%;animation-delay:3.9s;animation-duration:9.5s}
.hero-embers i:nth-child(13){left:94%;animation-delay:8.2s}.hero-embers i:nth-child(14){left:33%;animation-delay:9s;animation-duration:13s}
@keyframes ember{0%{transform:translate(0,0) scale(.6);opacity:0}12%{opacity:.9}70%{opacity:.5}100%{transform:translate(22px,-190px) scale(1.1);opacity:0}}
.stat{transition:transform .18s ease,box-shadow .18s ease}
.stat:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(120,70,20,.12)}
/* Do this next */
.na-list{display:flex;flex-direction:column;gap:9px}
.na-item{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:11px 12px;border:1px solid var(--line);border-radius:12px;
  background:var(--card);transition:transform .15s,border-color .15s,box-shadow .15s;animation:na-in .35s ease backwards;cursor:pointer;font:inherit;color:inherit}
.na-item:hover{transform:translateX(3px);border-color:#d8c79c;box-shadow:0 6px 16px rgba(120,70,20,.08)}
@keyframes na-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.na-ic{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;flex:0 0 auto}
.na-gold{background:#faf2dc;color:#b8923a}.na-red{background:var(--red-bg);color:#c0392b}.na-green{background:var(--grn-bg);color:#1f8a4c}
.na-body{flex:1;min-width:0;display:flex;flex-direction:column}
.na-h{font-size:13.5px;font-weight:800;color:var(--ink)}
.na-d{font-size:12px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.na-cta{font-size:12px;font-weight:800;color:var(--gold-2);display:inline-flex;align-items:center;gap:2px;white-space:nowrap}
/* Readiness gauge */
.rd-card{text-align:center}
.rd-wrap{position:relative;width:170px;margin:8px auto 0}
.rd-gauge{width:100%;display:block}
.rd-gauge circle{transition:stroke .3s}
.rd-num{position:absolute;left:0;right:0;top:44%;transform:translateY(-50%)}
.rd-num b{font-size:34px;font-weight:800;letter-spacing:-.02em}
.rd-num span{font-size:13px;color:var(--muted);font-weight:700}
.rd-lvl{display:inline-block;margin-top:-6px;font-size:12px;font-weight:800;padding:4px 12px;border-radius:20px}
.rd-low{background:var(--red-bg);color:#c0392b}.rd-mid{background:var(--amb-bg);color:#a8761e}.rd-high{background:var(--grn-bg);color:#1f8a4c}
.rd-parts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:14px;border-top:1px solid var(--line);padding-top:12px}
.rd-parts div{display:flex;flex-direction:column;gap:2px}
.rd-parts span{font-size:10.5px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.rd-parts b{font-size:15px;color:var(--ink)}
/* Weekly goal */
.wg-step{display:inline-flex;align-items:center;gap:2px;border:1px solid var(--line);border-radius:20px;padding:2px}
.wg-step button{width:26px;height:26px;border-radius:50%;font-size:16px;font-weight:800;color:var(--gold-2);background:transparent;border:0;cursor:pointer}
.wg-step button:hover:not(:disabled){background:#faf2dc}
.wg-step button:disabled{opacity:.35;cursor:default}
.wg-step b{min-width:20px;text-align:center;font-size:13.5px}
.wg-count{font-size:13px;color:var(--muted);font-weight:700;margin:6px 0 8px}
.wg-count b{font-size:28px;color:var(--ink);letter-spacing:-.02em}
.wg-count span{font-weight:600}
.wg-bar{height:9px;border-radius:9px;background:var(--line);overflow:hidden}
.wg-fill{height:100%;border-radius:9px;background:linear-gradient(90deg,#dca84a,#b8923a);transition:width .8s cubic-bezier(.2,.8,.2,1)}
.wg-card.met .wg-fill{background:linear-gradient(90deg,#3fa86a,#1f8a4c)}
.wg-days{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:14px}
.wg-day{display:flex;flex-direction:column;align-items:center;gap:4px}
.wg-dot{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:800;border:2px dashed var(--line);color:#fff}
.wg-day.on .wg-dot{background:#1f8a4c;border:2px solid #1f8a4c}
.wg-day.today .wg-dot{box-shadow:0 0 0 3px rgba(220,168,74,.35)}
.wg-day.fut .wg-dot{opacity:.5}
.wg-dl{font-size:10.5px;font-weight:700;color:var(--muted)}
.wg-note{font-size:12.5px;color:var(--muted);margin-top:12px;font-weight:600}
.wg-card.met .wg-note{color:#1f8a4c}
[data-theme="dark"] .na-gold{background:#3a2712}
[data-theme="dark"] .na-item:hover{border-color:#5a3a22}
[data-theme="dark"] .wg-step button:hover:not(:disabled){background:var(--hair)}
[data-theme="dark"] .wg-dot{border-color:#6b4a2c}
/* ---- Profile ---- */
.pf-hero{position:relative;overflow:hidden;border-radius:18px;color:#fff;
  background:radial-gradient(120% 140% at 0% 0%,#8a2222 0%,#5b1414 45%,#3a0d0d 100%);box-shadow:0 14px 34px rgba(91,20,20,.28)}
.pf-hero::before{content:"";position:absolute;inset:0;background:radial-gradient(60% 90% at 100% 100%,rgba(220,168,74,.55),transparent 60%);pointer-events:none}
.pf-hero::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(105deg,transparent 35%,rgba(255,240,205,.13) 50%,transparent 65%);background-size:250% 100%;animation:hero-sheen 8s ease-in-out infinite}
.pf-hero-in{position:relative;z-index:1;display:grid;grid-template-columns:auto 1fr auto;gap:26px;align-items:center;padding:26px 28px}
@media(max-width:820px){.pf-hero-in{grid-template-columns:1fr;justify-items:center;text-align:center}.pf-chips{justify-content:center}}
.pf-av-ring{position:relative;width:140px;height:140px}
.pf-av-ring svg{position:absolute;inset:0;width:100%;height:100%}
.pf-av-ring circle{transition:stroke-dasharray .2s}
.pf-av{position:absolute;inset:14px;border-radius:50%;background:linear-gradient(140deg,#e8c375,#b8923a) center/cover;display:grid;place-items:center;
  font-size:36px;font-weight:800;color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.12),0 10px 26px rgba(0,0,0,.35)}
.pf-cam{bottom:10px;right:10px;background:#f0a83a;color:#3a0d0d}
.pf-cam:hover{background:#ffd58a}
.pf-lv{position:absolute;left:50%;bottom:-10px;transform:translateX(-50%);background:linear-gradient(135deg,#ffe3a3,#f0a83a);color:#3a0d0d;
  font-size:11.5px;font-weight:900;padding:3px 12px;border-radius:20px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.3);letter-spacing:.04em}
.pf-id{min-width:0}
.pf-rank-t{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#ffd58a}
.pf-name{font-size:28px;font-weight:800;letter-spacing:-.02em;line-height:1.15;margin-top:4px;text-shadow:0 2px 14px rgba(0,0,0,.3)}
.pf-meta{font-size:13px;color:#f1e4c4;margin-top:4px}
.pf-note{font-size:12px;color:#f1e4c4;margin-top:4px;font-weight:600}.pf-note.err{color:#ffb4a8}
.pf-rm{background:none;border:0;padding:0;margin-top:6px;font-size:12px;font-weight:700;color:#ffcfb8;text-decoration:underline;cursor:pointer}
.pf-xp{margin-top:14px;max-width:460px}
@media(max-width:820px){.pf-xp{margin-inline:auto}}
.pf-xp-top{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#f1e4c4;flex-wrap:wrap}
.pf-xp-top b{color:#fff;font-size:13.5px}
.pf-xp-bar{height:9px;border-radius:9px;background:rgba(255,255,255,.16);overflow:hidden;margin-top:6px}
.pf-xp-bar div{height:100%;border-radius:9px;background:linear-gradient(90deg,#ffe3a3,#f0a83a);box-shadow:0 0 12px rgba(255,200,110,.7)}
.pf-xp-how{font-size:11px;color:#d9c39a;margin-top:5px}
.pf-chips{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
.pf-chip{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;padding:5px 11px;border-radius:20px;
  background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);color:#fff;backdrop-filter:blur(4px)}
.pf-cd{background:rgba(20,8,8,.42);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:18px 22px;text-align:center;min-width:170px}
.pf-cd-n{font-size:42px;font-weight:800;color:#ffd58a;line-height:1}
.pf-cd-l{font-size:11.5px;color:#f1e4c4;margin-top:6px;font-weight:600}
.pf-cd-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.15);margin-top:12px;overflow:hidden}
.pf-cd-bar div{height:100%;background:#ffd58a;border-radius:6px}
.pf-cd-j{font-size:10.5px;color:#d9c39a;margin-top:5px}
.pf-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
@media(max-width:900px){.pf-stats{grid-template-columns:1fr 1fr}}
.pf-stat{display:flex;align-items:center;gap:13px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:15px 16px;
  animation:na-in .4s ease backwards;transition:transform .18s,box-shadow .18s}
.pf-stat:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(120,70,20,.12)}
.pf-stat-ic{width:40px;height:40px;border-radius:11px;display:grid;place-items:center;color:var(--c);
  background:color-mix(in srgb,var(--c) 13%,transparent);flex:0 0 auto}
.pf-stat-n{font-size:22px;font-weight:800;line-height:1;letter-spacing:-.02em}
.pf-stat-l{font-size:12px;color:var(--muted);font-weight:600;margin-top:4px}
.pf-row2{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
@media(max-width:520px){.pf-row2{grid-template-columns:1fr}}
.pf-dirty{font-size:11.5px;font-weight:800;color:#a8761e;background:var(--amb-bg);padding:4px 10px;border-radius:20px;animation:na-in .25s ease}
.pf .btn:disabled{opacity:.45;cursor:default;box-shadow:none;transform:none}
.pf-save-hot{box-shadow:0 0 0 0 rgba(184,146,58,.5);animation:pf-pulse 1.8s ease-out infinite}
@keyframes pf-pulse{0%{box-shadow:0 0 0 0 rgba(184,146,58,.45)}100%{box-shadow:0 0 0 12px rgba(184,146,58,0)}}
.pf-str{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.pf-str-ring{--p:0;width:92px;height:92px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;
  background:conic-gradient(var(--green) calc(var(--p)*1%),var(--line) 0)}
.pf-str-ring b{width:72px;height:72px;border-radius:50%;background:var(--card);display:grid;place-items:center;font-size:19px;font-weight:800}
.pf-checks{flex:1;min-width:180px;display:flex;flex-direction:column;gap:4px}
.pf-ck{display:flex;align-items:center;gap:9px;font-size:13px;font-weight:600;color:var(--ink);padding:5px 6px;border-radius:8px;text-align:left;width:100%}
.pf-ck:not(:disabled):hover{background:var(--hair)}
.pf-ck.ok{color:var(--muted);text-decoration:line-through;text-decoration-color:rgba(0,0,0,.2)}
.pf-ck:disabled{cursor:default}
.pf-ck-ic{width:18px;height:18px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;flex:0 0 auto;color:#fff}
.pf-ck.ok .pf-ck-ic{background:var(--green);border-color:var(--green)}
.pf-ck-go{margin-left:auto;color:var(--gold-2)}
.pf-next{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:13px;margin-bottom:16px;
  background:linear-gradient(110deg,var(--amb-bg),transparent);border:1px dashed #e2c98c}
.pf-next-ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,#ecca88,#dca84a);color:#fff;flex:0 0 auto;animation:pf-bob 2.6s ease-in-out infinite}
@keyframes pf-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.pf-next-h{font-size:13.5px;color:var(--muted);font-weight:600}.pf-next-h b{color:var(--ink)}
.pf-next-d{font-size:12px;color:var(--muted);margin-top:2px}
.ach{position:relative;overflow:hidden;animation:na-in .4s ease backwards}
.ach.earned::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);background-size:260% 100%;animation:ach-shine 4.5s ease-in-out infinite}
@keyframes ach-shine{0%{background-position:140% 0}55%,100%{background-position:-40% 0}}
.ach.earned:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(184,146,58,.2)}
.ach.locked{opacity:.75}
.ach-bar{height:6px;border-radius:6px;background:var(--line);overflow:hidden;margin-top:10px}
.ach-bar div{height:100%;border-radius:6px;background:linear-gradient(90deg,#dca84a,#b8923a)}
.ach-p{font-size:11px;font-weight:700;color:var(--muted);margin-top:4px}
[data-theme="dark"] .ach.earned{background:linear-gradient(180deg,#3a2712,var(--card));border-color:#6b4a1c}
[data-theme="dark"] .ach-t{color:var(--ink)}
[data-theme="dark"] .ach.earned::after{background:linear-gradient(115deg,transparent 40%,rgba(255,230,180,.14) 50%,transparent 60%);background-size:260% 100%}
[data-theme="dark"] .pf-next{border-color:#6b4a1c}
/* ---- My Performance ---- */
.ph{position:relative;overflow:hidden;border-radius:18px;color:#fff;box-shadow:0 14px 34px rgba(91,20,20,.25);
  background:radial-gradient(120% 150% at 0% 0%,#8a2222 0%,#5b1414 50%,#3a0d0d 100%)}
.ph::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(55% 100% at 100% 100%,rgba(220,168,74,.5),transparent 60%)}
.ph-up::before{background:radial-gradient(55% 100% at 100% 100%,rgba(90,200,130,.32),transparent 60%),radial-gradient(55% 100% at 80% 0%,rgba(220,168,74,.35),transparent 60%)}
.ph::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(105deg,transparent 35%,rgba(255,240,205,.12) 50%,transparent 65%);background-size:250% 100%;animation:hero-sheen 8s ease-in-out infinite}
.ph-in{position:relative;z-index:1;display:grid;grid-template-columns:1.1fr 1fr;gap:24px;align-items:center;padding:26px 28px}
@media(max-width:900px){.ph-in{grid-template-columns:1fr}}
.ph-eb{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#ffd58a}
.ph-h{font-size:25px;font-weight:800;line-height:1.25;margin-top:8px;letter-spacing:-.01em;text-shadow:0 2px 14px rgba(0,0,0,.3)}
.ph-sub{font-size:13px;color:#f1e4c4;margin-top:6px}
.ph-play{display:inline-flex;align-items:center;gap:10px;margin-top:16px;padding:7px 18px 7px 7px;border-radius:30px;font-weight:800;font-size:14px;
  background:linear-gradient(135deg,#ffe3a3,#f0a83a);color:#3a0d0d;box-shadow:0 8px 22px rgba(240,168,58,.4);transition:transform .15s}
.ph-play:hover{transform:translateY(-2px) scale(1.02)}
.ph-play-ic{width:32px;height:32px;border-radius:50%;background:#3a0d0d;color:#ffd58a;display:grid;place-items:center;animation:pf-pulse 1.8s ease-out infinite}
.ph-kpis{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ph-kpi{background:rgba(20,8,8,.38);border:1px solid rgba(255,255,255,.13);border-radius:14px;padding:13px 15px;backdrop-filter:blur(4px)}
.ph-kpi b{display:block;font-size:26px;font-weight:800;color:#ffd58a;line-height:1.05;letter-spacing:-.02em}
.ph-kpi span{font-size:11.5px;color:#f1e4c4;font-weight:600}
.grid-tr{display:grid;grid-template-columns:1.6fr 1fr;gap:18px}
.grid-tr>*{min-width:0}
@media(max-width:1000px){.grid-tr{grid-template-columns:1fr}}
.seg-group{display:flex;gap:8px;flex-wrap:wrap}
.seg{display:inline-flex;background:var(--hair);border:1px solid var(--line);border-radius:10px;padding:3px}
.seg button{font-size:12px;font-weight:700;padding:5px 11px;border-radius:7px;color:var(--muted);transition:.15s}
.seg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 4px rgba(80,40,10,.14)}
.tt{background:var(--card);border:1px solid var(--line);border-radius:11px;padding:9px 12px;box-shadow:0 10px 26px rgba(60,30,10,.18)}
.tt-x{font-size:11px;color:var(--muted);font-weight:700}
.tt-v{font-size:22px;font-weight:800;line-height:1.1}
.tt-l{font-size:11px;color:var(--muted)}
.dna-bar{display:flex;height:22px;border-radius:11px;overflow:hidden;background:var(--line);gap:2px}
.dna-seg{height:100%;transform-origin:left;animation:dna-grow .8s cubic-bezier(.2,.8,.2,1) both}
@keyframes dna-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.dna-legend{display:flex;flex-direction:column;gap:7px;margin-top:14px}
.dna-l{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--muted)}
.dna-l b{color:var(--ink);font-size:15px;min-width:44px}
.dna-dot{width:10px;height:10px;border-radius:3px;flex:0 0 auto}
.dna-facts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px;border-top:1px solid var(--line);padding-top:14px;text-align:center}
.dna-facts b{display:block;font-size:19px;font-weight:800}
.dna-facts span{font-size:10.5px;color:var(--muted);font-weight:700;line-height:1.3;display:block;margin-top:2px}
.tl-row{display:flex;gap:12px;overflow-x:auto;padding:12px 2px 8px;scroll-snap-type:x mandatory;scrollbar-width:thin}
.tl-card{position:relative;flex:0 0 168px;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;
  padding:16px 12px 13px;border:1px solid var(--line);border-radius:14px;background:var(--card);transition:transform .16s,box-shadow .16s,border-color .16s;
  animation:na-in .4s ease backwards;cursor:pointer;font:inherit;color:inherit}
.tl-card:hover{transform:translateY(-4px);box-shadow:0 12px 26px rgba(120,70,20,.14);border-color:#d8c79c}
.tl-card.best{border-color:#e2c98c;background:linear-gradient(180deg,var(--amb-bg),var(--card))}
.tl-best{position:absolute;top:-9px;left:50%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;
  padding:2px 9px;border-radius:20px;background:linear-gradient(135deg,#ecca88,#dca84a);color:#fff;white-space:nowrap}
.tl-ring{--p:0;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--c) calc(var(--p)*1%),var(--line) 0)}
.tl-ring b{width:50px;height:50px;border-radius:50%;background:var(--card);display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800}
.tl-ring small{font-size:10px;color:var(--muted)}
.tl-title{font-size:12.5px;font-weight:700;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:33px}
.tl-meta{font-size:11px;color:var(--muted)}
.tl-d{display:inline-flex;align-items:center;gap:2px;font-size:11px;font-weight:800;padding:2px 8px;border-radius:20px}
.tl-d.up{background:var(--grn-bg);color:#1f8a4c}.tl-d.dn{background:var(--red-bg);color:#c0392b}
.topic-row.drill{animation:na-in .4s ease backwards;padding:6px 8px;margin:0 -8px 5px;border-radius:9px;transition:background .15s}
.topic-row.drill:hover{background:var(--hair)}
.topic-fill{transform-origin:left;animation:dna-grow .9s cubic-bezier(.2,.8,.2,1) both}
/* Story mode */
.st-root{position:fixed;inset:0;z-index:200;display:grid;place-items:center;color:#fff;overflow:hidden}
.stbg-a{background:radial-gradient(120% 120% at 20% 0%,#9a2a2a,#4a0f0f 55%,#1e0606)}
.stbg-b{background:radial-gradient(120% 120% at 80% 0%,#b57a1e,#5b2a0c 55%,#1e0b04)}
.stbg-c{background:radial-gradient(120% 120% at 10% 100%,#1f6b4a,#0f3326 55%,#061510)}
.stbg-d{background:radial-gradient(120% 120% at 90% 100%,#2a7a4c,#5b4a12 60%,#1b1405)}
.stbg-e{background:radial-gradient(120% 120% at 50% 0%,#a33a2a,#5b1414 55%,#1e0606)}
.st-glow{position:absolute;width:70vmin;height:70vmin;border-radius:50%;background:radial-gradient(circle,rgba(255,213,138,.28),transparent 65%);
  animation:st-float 9s ease-in-out infinite;pointer-events:none}
@keyframes st-float{0%,100%{transform:translate(-18%,-10%) scale(1)}50%{transform:translate(18%,12%) scale(1.15)}}
.st-bars{position:absolute;top:14px;left:16px;right:16px;display:flex;gap:5px;z-index:3}
.st-bar{flex:1;height:4px;border-radius:4px;background:rgba(255,255,255,.25);overflow:hidden}
.st-bar i{display:block;height:100%;width:0;background:#fff;border-radius:4px}
.st-bar i.done{width:100%}
.st-bar i.on{animation:st-fill 5.2s linear forwards}
.st-bar i.on.still{animation:none;width:100%;opacity:.7}
@keyframes st-fill{from{width:0}to{width:100%}}
.st-top{position:absolute;top:28px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:center;z-index:3}
.st-brand{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#ffd58a}
.st-ic{width:36px;height:36px;border-radius:50%;display:inline-grid;place-items:center;color:#fff;background:rgba(255,255,255,.12);margin-left:8px}
.st-ic:hover{background:rgba(255,255,255,.22)}
.st-tap{position:absolute;top:70px;bottom:0;width:20%;z-index:2;display:flex;align-items:center;color:transparent;transition:color .2s}
.st-tap:hover{color:rgba(255,255,255,.7)}
.st-tap.l{left:0;justify-content:flex-start;padding-left:14px}.st-tap.r{right:0;justify-content:flex-end;padding-right:14px}
.st-slide{position:relative;z-index:2;text-align:center;max-width:640px;padding:0 28px;animation:st-in .7s cubic-bezier(.2,.8,.2,1) both}
@keyframes st-in{from{opacity:0;transform:translateY(26px) scale(.97)}to{opacity:1;transform:none}}
.st-eb{font-size:13px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#ffd58a}
.st-big{font-size:clamp(72px,16vw,150px);font-weight:900;line-height:1;letter-spacing:-.04em;margin-top:14px;
  background:linear-gradient(180deg,#fff,#ffd58a);-webkit-background-clip:text;background-clip:text;color:transparent}
.st-unit{font-size:16px;font-weight:800;color:#f1e4c4;margin-top:6px;text-transform:uppercase;letter-spacing:.08em}
.st-h{font-size:clamp(20px,3.4vw,28px);font-weight:800;line-height:1.3;margin-top:22px;animation:st-in .7s .25s cubic-bezier(.2,.8,.2,1) both}
.st-d{font-size:15px;color:#f1e4c4;margin-top:10px;line-height:1.55;animation:st-in .7s .45s cubic-bezier(.2,.8,.2,1) both}
.st-ctas{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:26px;animation:st-in .7s .6s both;position:relative;z-index:4}
.st-btn{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:30px;font-weight:800;font-size:14.5px;
  background:linear-gradient(135deg,#ffe3a3,#f0a83a);color:#3a0d0d}
.st-btn.ghost{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.25)}
[data-theme="dark"] .tl-card:hover{border-color:#5a3a22}
[data-theme="dark"] .tl-card.best{border-color:#6b4a1c}
[data-theme="dark"] .topic-track{background:var(--hair)}
@media (prefers-reduced-motion: reduce){
  .ph::after,.st-glow,.st-slide,.st-h,.st-d,.st-ctas,.dna-seg,.topic-fill,.tl-card,.topic-row.drill,.ph-play-ic{animation:none}
}
/* ---- Home ---- */
.hh{grid-template-columns:1fr auto;align-items:center}
.hh-main{min-width:0}
.hh-status{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:14.5px;font-weight:700;color:#fff6e2;text-shadow:0 1px 10px rgba(40,10,10,.35)}
.hh-status svg{color:#ffd58a;flex:0 0 auto}
.hh-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.hh-chip{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:800;padding:5px 11px;border-radius:20px;
  background:rgba(20,8,8,.36);border:1px solid rgba(255,255,255,.16);color:#fff3da;backdrop-filter:blur(4px)}
.hh-chip svg{color:#ffd58a}
.hh-chip.lv{background:linear-gradient(135deg,rgba(255,227,163,.28),rgba(240,168,58,.22));border-color:rgba(255,213,138,.45)}
.hh-chip.fire svg{color:#ffb35c;animation:hh-flick 1.6s ease-in-out infinite}
@keyframes hh-flick{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.18) rotate(-6deg)}}
.hh-xp{height:5px;max-width:330px;border-radius:5px;background:rgba(255,255,255,.18);margin-top:10px;overflow:hidden}
.hh-xp i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#ffe3a3,#f0a83a);transform-origin:left;animation:dna-grow 1.2s .2s cubic-bezier(.2,.8,.2,1) both}
.hh-ctas{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.hh-go{display:inline-flex;align-items:center;gap:10px;padding:7px 20px 7px 7px;border-radius:30px;font-weight:800;font-size:14.5px;
  background:linear-gradient(135deg,#ffe3a3,#f0a83a);color:#3a0d0d;box-shadow:0 8px 22px rgba(240,168,58,.42);transition:transform .15s}
.hh-go:hover{transform:translateY(-2px) scale(1.02)}
.hh-go-ic{width:32px;height:32px;border-radius:50%;background:#3a0d0d;color:#ffd58a;display:grid;place-items:center;animation:pf-pulse 1.8s ease-out infinite}
.hh-brief{display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border-radius:30px;font-weight:800;font-size:14px;color:#fff;
  background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);transition:background .15s,transform .15s}
.hh-brief:hover{background:rgba(255,255,255,.22);transform:translateY(-2px)}
.hh-quote{margin-top:16px;font-size:12.5px;opacity:.92}
.hh-cd{position:relative;text-align:center;min-width:170px}
.hh-ring{width:150px;height:150px;display:block;margin:0 auto;filter:drop-shadow(0 6px 18px rgba(0,0,0,.25))}
.hh-cd-in{position:absolute;top:0;left:0;right:0;height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.hh-cd-in b{font-size:38px;font-weight:900;line-height:1;color:#ffe3a3;letter-spacing:-.02em}
.hh-cd-in span{font-size:10.5px;font-weight:700;color:#f1e4c4;max-width:96px;line-height:1.25;margin-top:4px}
.hh-cd-t{font-size:12.5px;font-weight:800;color:#fff;margin-top:8px}
.hh-cd-j{font-size:11px;color:#f1e4c4;margin-top:2px}
@media(max-width:720px){.hh{grid-template-columns:1fr}.hh-cd{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;align-items:center;text-align:left;min-width:0}
  .hh-ring{width:96px;height:96px;grid-row:span 3}.hh-cd-in{width:96px;height:96px;right:auto}.hh-cd-in b{font-size:26px}.hh-cd-in span{display:none}
  .hh-cd-t{margin-top:0;align-self:end}.hh-cd-j{align-self:start}}
/* reveal */
.rv{opacity:0;transform:translateY(18px);transition:opacity .6s ease,transform .6s cubic-bezier(.2,.8,.2,1)}
.rv.in{opacity:1;transform:none}
/* quests */
.qs-ring{position:relative;width:44px;height:44px;flex:0 0 auto}
.qs-ring svg{width:44px;height:44px;display:block}
.qs-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:11px;font-weight:800;color:var(--ink)}
.na-item.done{background:var(--hair);border-style:dashed}
.na-item.done .na-h{color:var(--muted);text-decoration:line-through;text-decoration-color:rgba(31,138,76,.5)}
.na-item.done .na-cta{color:#1f8a4c}
.na-done{background:#1f8a4c;color:#fff;animation:qs-pop .45s cubic-bezier(.2,1.6,.4,1) both}
@keyframes qs-pop{from{transform:scale(.4)}to{transform:scale(1)}}
.qs-cele{position:relative;overflow:hidden;display:flex;align-items:center;gap:8px;margin:-2px 0 12px;padding:10px 12px;border-radius:12px;
  background:linear-gradient(135deg,var(--grn-bg),#fff6dc);border:1px solid #bfe3cc;font-size:13px;font-weight:800;color:#1f8a4c}
.qs-conf{position:absolute;inset:0;pointer-events:none}
.qs-conf i{position:absolute;top:-6px;width:6px;height:9px;border-radius:2px;animation:qs-fall 2.4s ease-in infinite}
.qs-conf i:nth-child(3n){background:#dca84a}.qs-conf i:nth-child(3n+1){background:#1f8a4c}.qs-conf i:nth-child(3n+2){background:#c0392b}
.qs-conf i:nth-child(1){left:8%}.qs-conf i:nth-child(2){left:17%;animation-delay:.5s}.qs-conf i:nth-child(3){left:26%;animation-delay:1.1s}
.qs-conf i:nth-child(4){left:35%;animation-delay:.3s}.qs-conf i:nth-child(5){left:44%;animation-delay:1.6s}.qs-conf i:nth-child(6){left:53%;animation-delay:.8s}
.qs-conf i:nth-child(7){left:62%;animation-delay:1.3s}.qs-conf i:nth-child(8){left:71%;animation-delay:.2s}.qs-conf i:nth-child(9){left:79%;animation-delay:1.9s}
.qs-conf i:nth-child(10){left:86%;animation-delay:.6s}.qs-conf i:nth-child(11){left:92%;animation-delay:1.4s}.qs-conf i:nth-child(12){left:97%;animation-delay:1s}
@keyframes qs-fall{0%{transform:translateY(0) rotate(0);opacity:0}10%{opacity:1}100%{transform:translateY(60px) rotate(260deg);opacity:0}}
.qs-cele svg{position:relative}
/* trend legend */
.hm-legend{display:flex;gap:16px;justify-content:center;margin-top:6px;font-size:11.5px;color:var(--muted);font-weight:700}
.hm-legend span{display:inline-flex;align-items:center;gap:6px}
.hm-legend i{width:14px;height:3px;border-radius:3px;display:inline-block}
.hm-legend i.dash{background:repeating-linear-gradient(90deg,#c0603f 0 5px,transparent 5px 8px)!important}
.tt-row{display:flex;align-items:baseline;gap:7px}
.tt-row+.tt-row{margin-top:2px}
/* last attempt */
.la-card{display:flex;flex-direction:column}
.la-ring{position:relative;display:flex;justify-content:center;margin-bottom:10px;animation:qs-pop .6s cubic-bezier(.2,1.3,.4,1) both}
.la-grade{position:absolute;top:2px;left:calc(50% + 46px);min-width:34px;height:34px;padding:0 6px;border-radius:17px;display:grid;place-items:center;
  color:#fff;font-weight:900;font-size:14px;box-shadow:0 6px 14px rgba(0,0,0,.18);border:2px solid var(--card)}
.la-delta{align-self:center;display:inline-flex;align-items:center;gap:3px;font-size:12px;font-weight:800;padding:3px 11px;border-radius:20px;margin-bottom:12px}
.la-delta.up{background:var(--grn-bg);color:#1f8a4c}.la-delta.dn{background:var(--red-bg);color:#c0392b}
.la-cws{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.la-cws span{display:flex;flex-direction:column;align-items:center;padding:8px 4px;border-radius:10px;font-size:11px;font-weight:700;color:var(--muted)}
.la-cws b{font-size:18px;font-weight:800;line-height:1.1}
.la-cws .c{background:var(--grn-bg)}.la-cws .c b{color:#1f8a4c}
.la-cws .w{background:var(--red-bg)}.la-cws .w b{color:#c0392b}
.la-cws .s{background:var(--hair)}.la-cws .s b{color:var(--ink)}
.la-card .btn{margin-top:auto}
/* available tests */
.av-row{display:flex;align-items:flex-start;gap:12px;padding:12px 10px;margin:0 -10px;border-bottom:1px solid var(--line);border-radius:10px;
  transition:background .15s,transform .15s;animation:na-in .4s ease backwards}
.av-row:last-child{border-bottom:0}
.av-row:hover{background:var(--hair);transform:translateX(3px)}
.av-ic{width:40px;height:40px;border-radius:10px;background:#faf2dc;color:#b8923a;display:grid;place-items:center;flex:0 0 auto;transition:transform .2s}
.av-row:hover .av-ic{transform:rotate(-6deg) scale(1.08)}
/* strength bars */
.sw-row{display:flex;flex-direction:column;gap:4px}
.sw-item span:last-child{white-space:nowrap}
.sw-bar{height:5px;border-radius:5px;background:rgba(0,0,0,.07);overflow:hidden}
.sw-bar i{display:block;height:100%;border-radius:5px;transform-origin:left;animation:dna-grow .9s cubic-bezier(.2,.8,.2,1) both}
/* heatmap */
.hm-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:-4px 0 14px}
.hm-sum div{background:var(--hair);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.hm-sum b{display:block;font-size:21px;font-weight:800;color:var(--ink);line-height:1.1}
.hm-sum span{font-size:11px;color:var(--muted);font-weight:700}
.heat{grid-auto-columns:minmax(13px,28px);gap:5px;justify-content:center}
.heat .heat-cell.hc{width:100%;height:auto;aspect-ratio:1;border-radius:5px}
.heat-cell.hc{animation:hc-in .35s ease both;transition:transform .12s}
.heat-cell.hc:hover{transform:scale(1.35);box-shadow:0 2px 6px rgba(0,0,0,.18)}
.heat-cell.today{outline:2px solid #dca84a;outline-offset:1px;animation:hc-in .35s ease both,hc-glow 1.8s 1s ease-in-out infinite}
@keyframes hc-in{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
@keyframes hc-glow{0%,100%{outline-color:#dca84a}50%{outline-color:rgba(220,168,74,.25)}}
.st-of{font-size:.45em;letter-spacing:0;-webkit-text-fill-color:#f1e4c4;opacity:.9}
[data-theme="dark"]{--heat0:#3d2c1f}
/* ---- Test Series ---- */
.ts-hero{position:relative;overflow:hidden;border-radius:18px;color:#fff;margin-bottom:20px;box-shadow:0 14px 34px rgba(91,20,20,.25);
  background:radial-gradient(120% 150% at 0% 0%,#8a2222 0%,#5b1414 52%,#2e0a0a 100%)}
.ts-hero::before{content:"";position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(50% 90% at 100% 0%,rgba(220,168,74,.42),transparent 62%),
    repeating-linear-gradient(135deg,rgba(255,255,255,.025) 0 14px,transparent 14px 28px)}
.ts-hero::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(105deg,transparent 35%,rgba(255,240,205,.12) 50%,transparent 65%);background-size:250% 100%;animation:hero-sheen 8s ease-in-out infinite}
.ts-hero-in{position:relative;z-index:1;display:grid;grid-template-columns:1.15fr 1fr;gap:26px;align-items:center;padding:26px 28px}
@media(max-width:900px){.ts-hero-in{grid-template-columns:1fr;padding:22px 20px}}
.ts-eb{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#ffd58a}
.ts-h{font-size:26px;font-weight:800;line-height:1.2;margin-top:8px;letter-spacing:-.01em;text-shadow:0 2px 14px rgba(0,0,0,.3)}
.ts-sub{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:10px;font-size:13px;color:#f1e4c4;font-weight:600}
.ts-sub span{display:inline-flex;align-items:center;gap:6px}
.ts-sub svg{color:#ffd58a}
.ts-ring-row{display:flex;align-items:center;gap:16px;margin-top:18px}
.ts-ring{position:relative;width:92px;height:92px;flex:0 0 auto}
.ts-ring svg{width:92px;height:92px;display:block;filter:drop-shadow(0 4px 12px rgba(0,0,0,.25))}
.ts-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:21px;font-weight:900;color:#ffe3a3}
.ts-ring-l{display:flex;flex-direction:column;gap:3px;min-width:0}
.ts-ring-l b{font-size:14.5px}
.ts-ring-l span{font-size:12.5px;color:#f1e4c4}
.ts-dice{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:6px 13px;border-radius:20px;font-size:12.5px;font-weight:800;color:#fff;
  background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);transition:background .15s,transform .15s}
.ts-dice:hover{background:rgba(255,255,255,.22);transform:translateY(-2px) rotate(-1deg)}
.ts-dice:active svg{animation:ts-spin .5s}
@keyframes ts-spin{to{transform:rotate(360deg)}}
.ts-next{position:relative;background:rgba(20,8,8,.4);border:1px solid rgba(255,213,138,.3);border-radius:16px;padding:18px 20px;backdrop-filter:blur(5px);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.08);animation:st-in .7s .15s cubic-bezier(.2,.8,.2,1) both}
.ts-next-eb{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#3a0d0d;
  background:linear-gradient(135deg,#ffe3a3,#f0a83a);padding:3px 10px;border-radius:20px}
.ts-next-s{font-size:12px;color:#f1e4c4;margin-top:12px;font-weight:600}
.ts-next-t{font-size:18px;font-weight:800;line-height:1.3;margin-top:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ts-next-m{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.ts-next-m span{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;padding:3px 10px;border-radius:20px;background:rgba(255,255,255,.1);color:#fff3da}
.ts-next-m span.free{background:rgba(90,200,130,.25);color:#c9f5d8}
.ts-go{display:inline-flex;align-items:center;gap:10px;margin-top:16px;padding:7px 20px 7px 7px;border-radius:30px;font-weight:800;font-size:14.5px;
  background:linear-gradient(135deg,#ffe3a3,#f0a83a);color:#3a0d0d;box-shadow:0 8px 22px rgba(240,168,58,.4);transition:transform .15s}
.ts-go:hover{transform:translateY(-2px) scale(1.02)}
.ts-go-ic{width:32px;height:32px;border-radius:50%;background:#3a0d0d;color:#ffd58a;display:grid;place-items:center;animation:pf-pulse 1.8s ease-out infinite}
.ts-next-done{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:10px 0}
.ts-next-done svg{color:#86e0a8}
.ts-next-done b{font-size:16px}
.ts-next-done span{font-size:12.5px;color:#f1e4c4}
/* bar + tabs */
.ts-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.ts-tabs{display:inline-flex;gap:4px;padding:4px;border-radius:14px;background:var(--card);border:1px solid var(--line);box-shadow:0 1px 3px rgba(80,40,10,.05);max-width:100%;overflow-x:auto}
.ts-tabs button{display:inline-flex;align-items:center;gap:7px;padding:8px 14px;border-radius:10px;font-size:13px;font-weight:800;color:var(--muted);white-space:nowrap;transition:background .2s,color .2s}
.ts-tabs button:hover:not(.on){background:var(--hair);color:var(--ink)}
.ts-tabs button.on{background:linear-gradient(135deg,#8a2222,#5b1414);color:#fff;box-shadow:0 6px 14px rgba(91,20,20,.25)}
.ts-n{font-size:11px;font-weight:800;min-width:20px;padding:1px 6px;border-radius:10px;background:var(--hair);color:var(--ink);text-align:center}
.ts-tabs button.on .ts-n{background:rgba(255,255,255,.2);color:#fff}
.ts-search{min-width:220px}
@media(max-width:560px){.ts-search{min-width:0;flex:1 1 100%}}
.ts-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.ts-chip{font-size:12.5px;font-weight:700;padding:6px 13px;border-radius:20px;border:1.5px solid var(--line);background:var(--card);color:var(--muted);transition:.15s}
.ts-chip b{font-weight:800;color:var(--ink);margin-left:2px}
.ts-chip:hover{border-color:#d8c79c}
.ts-chip.on{border-color:#b8923a;background:#faf2dc;color:#7a5a1c}
.ts-empty{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;color:var(--muted);padding:40px 20px;font-size:14px}
.ts-empty svg{color:#d4a64a;opacity:.7}
/* series tracks */
.ts-track{margin-bottom:16px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,var(--hair),transparent 120px);padding:6px 14px 14px;animation:na-in .45s ease backwards}
.ts-track-h{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 2px;font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.ts-track-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:0 0 auto;color:#fff;background:linear-gradient(135deg,#dca84a,#b8923a);box-shadow:0 6px 14px rgba(184,146,58,.3)}
.ts-track-t{flex:1;min-width:0;display:flex;flex-direction:column}
.ts-track-m{font-size:12px;color:var(--muted);font-weight:600;margin-top:2px}
.ts-track-bar{width:130px;height:7px;border-radius:7px;background:var(--line);overflow:hidden;flex:0 0 auto}
.ts-track-bar i{display:block;height:100%;border-radius:7px;background:linear-gradient(90deg,#3fa86a,#1f8a4c);transform-origin:left;animation:dna-grow 1s cubic-bezier(.2,.8,.2,1) both}
@media(max-width:560px){.ts-track-bar{display:none}}
.ts-chev{color:var(--muted);transition:transform .25s;flex:0 0 auto}
.ts-chev.open{transform:rotate(90deg)}
.ts-grid{margin-top:6px}
/* cards */
.tc{position:relative;overflow:hidden;animation:na-in .4s ease backwards;border-top:3px solid var(--line)}
.tc::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 30%,rgba(255,236,190,.35) 50%,transparent 70%);
  background-size:250% 100%;background-position:130% 0;transition:background-position .9s ease}
.tc:hover::after{background-position:-30% 0}
.tc:hover{transform:translateY(-4px);box-shadow:0 14px 30px rgba(120,70,20,.14)}
.tc-todo{border-top-color:#e2d3ad}
.tc-next{border-top-color:#dca84a;box-shadow:0 0 0 1px rgba(220,168,74,.35),0 10px 24px rgba(220,168,74,.16)}
.tc-done{border-top-color:#1f8a4c}
.tc.spot{animation:tc-spot 1.2s ease-in-out 3;border-color:#dca84a}
@keyframes tc-spot{0%,100%{box-shadow:0 0 0 0 rgba(220,168,74,.0)}50%{box-shadow:0 0 0 6px rgba(220,168,74,.45),0 12px 28px rgba(220,168,74,.3)}}
.tc-rib{position:absolute;top:10px;right:-30px;transform:rotate(35deg);width:120px;display:flex;justify-content:center;align-items:center;gap:3px;
  font-size:9.5px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;padding:3px 0;color:#3a0d0d;background:linear-gradient(135deg,#ffe3a3,#f0a83a);z-index:2;box-shadow:0 2px 6px rgba(0,0,0,.12)}
.tc-rib.pick{background:linear-gradient(135deg,#ffd0e0,#e8708f);color:#4a0d1e}
.tc-rib.gold{background:linear-gradient(135deg,#ecca88,#dca84a);color:#fff}
.tc-next .test-top,.tc-rep-card.best .test-top,.tc.spot .test-top{padding-right:46px}
.tc-rep-card.best .test-top{padding-right:40px}.tc-rep-card.best .tc-score{margin-top:14px}
[data-theme="dark"] .test-title{color:var(--ink)}
[data-theme="dark"] .lb-search,[data-theme="dark"] .sort-select{background:var(--card);border-color:var(--line);color:var(--ink)}
[data-theme="dark"] .lb-search input{color:var(--ink)}
/* ---- Study material ---- */
.mt-hero{position:relative;overflow:hidden;border-radius:18px;color:#fff;margin-bottom:20px;box-shadow:0 14px 34px rgba(91,20,20,.25);
  background:radial-gradient(120% 150% at 100% 0%,#8a2222 0%,#5b1414 50%,#2a0909 100%)}
.mt-hero::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(45% 80% at 0% 0%,rgba(220,168,74,.38),transparent 62%)}
.mt-hero::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(105deg,transparent 35%,rgba(255,240,205,.12) 50%,transparent 65%);background-size:250% 100%;animation:hero-sheen 8s ease-in-out infinite}
/* a faint row of book spines along the bottom of the hero */
.mt-shelf{position:absolute;left:0;right:0;bottom:0;height:46px;display:flex;align-items:flex-end;gap:3px;padding:0 18px;opacity:.18;pointer-events:none}
.mt-shelf i{flex:1;border-radius:3px 3px 0 0;background:linear-gradient(180deg,#ffd58a,#b8923a)}
.mt-shelf i:nth-child(3n){height:70%;background:linear-gradient(180deg,#f3b4a0,#c0603f)}
.mt-shelf i:nth-child(3n+1){height:92%}
.mt-shelf i:nth-child(3n+2){height:55%;background:linear-gradient(180deg,#bfe3cc,#3fa86a)}
.mt-shelf i:nth-child(5n){height:100%;transform:rotate(-6deg);transform-origin:bottom}
.mt-hero-in{position:relative;z-index:1;display:grid;grid-template-columns:1.15fr 1fr;gap:26px;align-items:center;padding:26px 28px 34px}
@media(max-width:900px){.mt-hero-in{grid-template-columns:1fr;padding:22px 20px 30px}}
.mt-explored{display:flex;align-items:center;gap:14px;margin-top:16px}
.mt-ring,.mt-ring svg{width:80px;height:80px}
.mt-ring b{font-size:18px}
.mt-tiles{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.mt-tile{display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:12px;color:#fff3da;font-size:12.5px;font-weight:700;
  background:rgba(20,8,8,.36);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(4px);transition:transform .15s,background .15s,border-color .15s}
.mt-tile svg{color:#ffd58a}
.mt-tile b{font-size:17px;font-weight:900;color:#fff}
.mt-tile:hover{transform:translateY(-2px);background:rgba(20,8,8,.5)}
.mt-tile.on{background:linear-gradient(135deg,rgba(255,227,163,.32),rgba(240,168,58,.26));border-color:rgba(255,213,138,.7)}
.mt-why{font-size:12px;color:#ffd58a;margin-top:10px;font-weight:700}
/* recently opened */
.mt-recent{margin-bottom:18px}
.mt-sec{display:flex;align-items:center;gap:7px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--gold-2);margin-bottom:10px}
.mt-recent-row{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x mandatory;scrollbar-width:thin}
.mt-rc{flex:0 0 250px;scroll-snap-align:start;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:var(--card);border:1px solid var(--line);
  text-align:left;font:inherit;color:var(--ink);cursor:pointer;transition:transform .15s,box-shadow .15s;animation:na-in .4s ease backwards}
.mt-rc:hover{transform:translateY(-2px);box-shadow:0 8px 18px rgba(120,70,20,.12)}
.mt-rc>svg{color:var(--muted);flex:0 0 auto}
.mt-rc-ic{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;color:#fff;flex:0 0 auto}
.mt-rc-t{flex:1;min-width:0;font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mt-subjs{margin-top:-2px}
.ts-chip.weak{display:inline-flex;align-items:center;gap:5px;border-color:#f1cfcf;color:#c0392b}
.ts-chip.weak.on{background:var(--red-bg);border-color:#c0392b;color:#c0392b}
/* cards */
.mc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}
.mc{position:relative;display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;
  box-shadow:0 1px 3px rgba(80,40,10,.05);transition:transform .2s,box-shadow .2s;animation:na-in .4s ease backwards}
.mc:hover{transform:translateY(-5px);box-shadow:0 16px 32px rgba(120,70,20,.16)}
.mc-cover{position:relative;height:96px;overflow:hidden;color:#fff}
.mc-cover::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.22) 50%,transparent 70%);
  background-size:250% 100%;background-position:130% 0;transition:background-position .9s ease}
.mc:hover .mc-cover::after{background-position:-30% 0}
.mc-type{position:absolute;left:12px;top:12px;display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;
  padding:3px 9px;border-radius:20px;background:rgba(0,0,0,.25);backdrop-filter:blur(3px)}
.mc-big{position:absolute;right:10px;bottom:-12px;opacity:.28;transform:rotate(-10deg);transition:transform .3s,opacity .3s}
.mc:hover .mc-big{transform:rotate(0) scale(1.12);opacity:.45}
.mc-flags{position:absolute;left:12px;bottom:10px;display:flex;gap:6px}
.mc-flag{display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;padding:2px 8px;border-radius:20px}
.mc-flag.new{background:#ffe3a3;color:#3a0d0d}
.mc-flag.focus{background:#fff;color:#c0392b}
.mc-body{display:flex;flex-direction:column;gap:7px;padding:14px 16px 16px;flex:1}
.mc-subj{align-self:flex-start;font-size:11px;font-weight:800;padding:2px 9px;border-radius:20px}
.mc-t{font-size:14.5px;font-weight:800;color:var(--ink);line-height:1.3;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.mc-d{font-size:12.5px;color:var(--muted);line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mc-foot{display:flex;align-items:center;gap:8px;margin-top:auto;padding-top:8px;flex-wrap:wrap}
.mc-acc{font-size:11px;font-weight:800;padding:3px 9px;border-radius:20px;background:var(--amb-bg);color:#a8761e}
.mc-acc.free{background:var(--grn-bg);color:#1f8a4c}
.mc-seen{display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:700;color:var(--muted)}
.mc-open{margin-left:auto;display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:20px;font-size:12.5px;font-weight:800;color:#fff;
  background:linear-gradient(135deg,#8a2222,#5b1414);box-shadow:0 4px 12px rgba(91,20,20,.22);transition:transform .15s,box-shadow .15s}
.mc-open:hover{transform:translateY(-1px);box-shadow:0 8px 18px rgba(91,20,20,.3)}
.mc.seen .mc-cover{filter:saturate(.75)}
[data-theme="dark"] .ts-chip.weak{border-color:#5a2a2a}
@media (prefers-reduced-motion: reduce){.mt-hero::after,.mc,.mt-rc{animation:none}}
/* ---- Leaderboard ---- */
.lb-big{display:flex;align-items:baseline;gap:2px;margin-top:8px;font-size:64px;font-weight:900;line-height:1;letter-spacing:-.03em;
  background:linear-gradient(180deg,#fff,#ffd58a);-webkit-background-clip:text;background-clip:text;color:transparent}
.lb-big span{font-size:34px}
.lb-big small{font-size:18px;font-weight:800;margin-left:8px;-webkit-text-fill-color:#f1e4c4}
.lb-h{font-size:20px;margin-top:6px}
.ts-hero .ts-dice{margin-top:14px}
.lb-chase{display:flex;align-items:center;gap:10px;margin:14px 0 12px}
.lb-chase .lb-av{border:2px solid rgba(255,255,255,.4)}
.lb-chase-bar{flex:1;height:10px;border-radius:10px;background:rgba(255,255,255,.14);overflow:hidden}
.lb-chase-bar i{display:block;height:100%;border-radius:10px;background:linear-gradient(90deg,#ffe3a3,#f0a83a);transform-origin:left;animation:dna-grow 1.2s .3s cubic-bezier(.2,.8,.2,1) both}
.lb-you-tag{margin-left:8px;font-size:10.5px;font-weight:900;letter-spacing:.06em;padding:2px 7px;border-radius:20px;background:#dca84a;color:#fff;vertical-align:2px}
.pod{display:grid;grid-template-columns:repeat(3,1fr);align-items:end;gap:14px;max-width:620px;margin:6px auto 22px}
.pod-col{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;min-width:0}
.pod-crown{font-size:26px;line-height:1;animation:pf-bob 2.4s ease-in-out infinite}
.pod-av{position:relative}
.pod-av .lb-av{box-shadow:0 8px 20px rgba(91,20,20,.22);border:3px solid var(--card)}
.p1 .pod-av .lb-av{box-shadow:0 0 0 3px #f4cf86,0 10px 26px rgba(220,168,74,.45)}
.pod-medal{position:absolute;right:-6px;bottom:-4px;background:var(--card);border-radius:50%;padding:2px}
.pod-name{font-size:13px;font-weight:800;color:var(--ink);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pod-pct{font-size:18px;font-weight:900;color:#b8923a}
.pod-block{width:100%;border-radius:12px 12px 4px 4px;display:grid;place-items:start center;padding-top:10px;color:#fff;transform-origin:bottom;
  animation:pod-up .9s cubic-bezier(.2,.9,.3,1.1) both;box-shadow:inset 0 2px 0 rgba(255,255,255,.25)}
.pod-block b{font-size:28px;font-weight:900;opacity:.9}
.p1 .pod-block{height:120px;background:linear-gradient(180deg,#ecca88,#c39d44);animation-delay:.25s}
.p2 .pod-block{height:90px;background:linear-gradient(180deg,#cfc3a8,#9c8c6c);animation-delay:.1s}
.p3 .pod-block{height:68px;background:linear-gradient(180deg,#d9a46a,#a8723c);animation-delay:.4s}
.pod-col.you .pod-name{color:#b8923a}
@keyframes pod-up{from{transform:scaleY(0)}to{transform:scaleY(1)}}
.lb-row.lr{animation:na-in .4s ease backwards;transition:background .15s}
.lb-row.lr:hover{background:var(--hair)}
.lb-row.me{position:sticky;bottom:0;z-index:2;box-shadow:0 -6px 16px rgba(120,70,20,.1)}
.lb-meter{width:140px;height:8px;border-radius:8px;background:var(--line);overflow:hidden;flex:0 0 auto}
.lb-meter i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#dca84a,#b8923a);transform-origin:left;animation:dna-grow .9s cubic-bezier(.2,.8,.2,1) both}
.lb-row.me .lb-meter i{background:linear-gradient(90deg,#c0603f,#8a2222)}
@media(max-width:640px){.lb-meter{display:none}.pod{gap:8px}.pod-name{font-size:11.5px}}
[data-theme="dark"] .lb-row.me{background:#3a2a14}
[data-theme="dark"] .lb-name{color:var(--ink)}
/* ---- Batches ---- */
.bt-hero-in{grid-template-columns:1.4fr auto}
.bt-kpis{display:flex;gap:10px;flex-wrap:wrap}
.bt-kpis div{min-width:110px;background:rgba(20,8,8,.38);border:1px solid rgba(255,255,255,.13);border-radius:14px;padding:13px 16px;backdrop-filter:blur(4px)}
.bt-kpis b{display:block;font-size:26px;font-weight:800;color:#ffd58a;line-height:1.05}
.bt-kpis span{font-size:11.5px;color:#f1e4c4;font-weight:600}
@media(max-width:560px){.bt-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr))}.bt-kpis div{min-width:0;padding:11px 12px}.bt-kpis b{font-size:22px}}
.bt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
.bt-card{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;
  box-shadow:0 1px 3px rgba(80,40,10,.05);transition:transform .2s,box-shadow .2s;animation:na-in .45s ease backwards}
.bt-card:hover{transform:translateY(-5px);box-shadow:0 16px 32px rgba(120,70,20,.16)}
.bt-card.expired{opacity:.8}
.bt-cover{position:relative;overflow:hidden;color:#fff;padding:16px 18px 18px;min-height:118px;display:flex;flex-direction:column;align-items:flex-start;gap:8px}
.bt-cover .batch-tag{position:absolute;right:14px;top:14px}
.bt-exam{font-size:10.5px;font-weight:900;letter-spacing:.12em;padding:3px 9px;border-radius:20px;background:rgba(0,0,0,.25)}
.bt-days{position:absolute;right:14px;top:14px;display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:800;padding:3px 9px;border-radius:20px;background:rgba(255,255,255,.18)}
.bt-name{font-size:17px;font-weight:800;line-height:1.25;max-width:85%;text-shadow:0 2px 10px rgba(0,0,0,.25);margin-top:auto}
.bt-big{position:absolute;right:-8px;bottom:-14px;opacity:.18;transform:rotate(-12deg);transition:transform .3s}
.bt-card:hover .bt-big{transform:rotate(0) scale(1.1)}
.bt-body{padding:16px 18px 18px;display:flex;flex-direction:column;gap:12px;flex:1}
.bt-body .btn{margin-top:auto}
.bt-prog{display:flex;align-items:center;gap:14px}
.bt-ring{position:relative;width:68px;height:68px;flex:0 0 auto}
.bt-ring svg{width:68px;height:68px;display:block}
.bt-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:15px;font-weight:900;color:var(--ink)}
.bt-arc{transition:stroke-dasharray 1s cubic-bezier(.2,.8,.2,1)}
.bt-prog-t{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.bt-prog-t b{font-size:14px;color:var(--ink)}
.bt-prog-t span{font-size:12px;color:var(--muted)}
.bt-time{display:block;height:5px;border-radius:5px;background:var(--line);overflow:hidden;margin-top:4px}
.bt-time i{display:block;height:100%;background:repeating-linear-gradient(135deg,#c0603f 0 6px,#d97a55 6px 12px);border-radius:5px}
.bt-next{display:flex;align-items:center;gap:6px;font-size:12.5px;padding:8px 11px;border-radius:10px;background:var(--hair);border:1px dashed var(--line);min-width:0}
.bt-next svg{color:#dca84a;flex:0 0 auto}
.bt-next span{color:var(--muted);font-weight:600;flex:0 0 auto}
.bt-next b{color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:900px){.bt-hero-in{grid-template-columns:1fr}}
/* ---- Refer extras ---- */
.rf-wbar{height:8px;border-radius:8px;background:rgba(184,146,58,.18);overflow:hidden;margin:12px 0 6px;max-width:300px}
.rf-wbar i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#dca84a,#1f8a4c);transform-origin:left;animation:dna-grow 1.2s .2s cubic-bezier(.2,.8,.2,1) both}
.rf-ms{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px;margin-bottom:20px}
.rf-ms-track{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px}
.rf-ms-track::before{content:"";position:absolute;left:12.5%;right:12.5%;top:22px;height:4px;border-radius:4px;background:var(--line)}
.rf-ms-fill{position:absolute;left:12.5%;top:22px;height:4px;border-radius:4px;background:linear-gradient(90deg,#dca84a,#1f8a4c);transform-origin:left;animation:dna-grow 1.2s .3s cubic-bezier(.2,.8,.2,1) both}
.rf-m{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
.rf-m-ic{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;font-size:20px;background:var(--hair);border:2px dashed var(--line);filter:grayscale(1);opacity:.7;transition:.3s}
.rf-m.on .rf-m-ic{background:linear-gradient(135deg,#ffe3a3,#f0a83a);border:2px solid #fff;filter:none;opacity:1;box-shadow:0 6px 16px rgba(240,168,58,.4);animation:qs-pop .5s cubic-bezier(.2,1.6,.4,1) backwards}
.rf-m b{font-size:12.5px;color:var(--ink)}
.rf-m span{font-size:11px;color:var(--muted);font-weight:600}
/* ---- Feedback ---- */
.fb-hero .ts-hero-in{grid-template-columns:1.4fr auto}
@media(max-width:900px){.fb-hero .ts-hero-in{grid-template-columns:1fr}}
.fb-emo{font-size:15px;line-height:1}
.fb-kind{display:inline-flex;align-items:center;gap:7px;transition:transform .15s,background .15s,border-color .15s}
.fb-kind:hover{transform:translateY(-2px)}
.fb-kind.on .fb-emo{animation:qs-pop .4s cubic-bezier(.2,1.6,.4,1)}
.fb-stars{align-items:center}
.fb-rate-l{margin-left:8px;font-size:13px;font-weight:800;color:#b8923a;animation:na-in .25s ease}
.fb-meta-row{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;margin-top:6px}
.fb-count{font-size:11.5px;color:var(--muted);font-weight:700;flex:0 0 auto}
.fb-count.hi{color:#c0392b}
.fb-send:disabled{opacity:.5;cursor:not-allowed}
.fb-done{text-align:center;padding:30px 10px}
.fb-done-ic{width:76px;height:76px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;color:#fff;
  background:linear-gradient(135deg,#3fa86a,#1f8a4c);box-shadow:0 10px 26px rgba(31,138,76,.35);animation:qs-pop .6s cubic-bezier(.2,1.6,.4,1) both}
.fb-done h2{margin:0;font-size:19px}
.fb-done p{color:var(--muted);font-size:13.5px;line-height:1.6;max-width:360px;margin:8px auto 18px}
.fb-item.fi{animation:na-in .4s ease backwards;border-left:4px solid var(--line)}
.fb-item.s-resolved{border-left-color:#1f8a4c}.fb-item.s-in_progress{border-left-color:#dca84a}.fb-item.s-seen{border-left-color:#c39d44}
.fb-flow{display:flex;align-items:center;margin-top:12px}
.fb-flow-dot{width:16px;height:16px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;background:var(--line);color:#fff}
.fb-flow-dot.on{background:#1f8a4c}
.fb-flow-dot.cur:not(:last-child){box-shadow:0 0 0 4px rgba(31,138,76,.18)}
.fb-flow-ln{flex:1;height:3px;background:var(--line)}
.fb-flow-ln.on{background:#1f8a4c}
@media (prefers-reduced-motion: reduce){.pod-crown,.pod-block,.lb-row.lr,.lb-meter i,.bt-card,.rf-m.on .rf-m-ic,.fb-done-ic,.fb-item.fi{animation:none}}


@media(max-width:560px){
  .tc .test-top{flex-direction:row;flex-wrap:wrap;align-items:flex-start}
  .tc .test-top>.badge{order:3;margin-left:42px}
  .tc .test-top:has(>.badge)>.tc-tt{flex-basis:calc(100% - 52px)}
  .ts-tl-card{flex-direction:column;align-items:stretch;padding:14px}
  .ts-tl-card .ts-bell{width:100%!important}
  .ts-tabs{width:100%}
  .ts-tabs button{flex:1;justify-content:center;padding:8px 6px;gap:5px}
  .ts-tabs button svg{display:none}
  .ts-tl::before{left:29px}
  .ts-tl-date{width:52px;height:58px}
  .ts-tl-row{gap:10px}
}
.tc-num{width:32px;height:32px;border-radius:10px;flex:0 0 auto;display:grid;place-items:center;font-size:13.5px;font-weight:900;background:var(--hair);color:#b8923a;border:1px solid var(--line)}
.tc-next .tc-num{background:linear-gradient(135deg,#ffe3a3,#f0a83a);color:#3a0d0d;border-color:transparent}
.tc-done .tc-num{background:#1f8a4c;color:#fff;border-color:transparent}
.tc-score{--p:0;width:48px;height:48px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;background:conic-gradient(var(--c) calc(var(--p)*1%),var(--line) 0)}
.tc-score b{width:38px;height:38px;border-radius:50%;background:var(--card);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900}
.tc-score small{font-size:9px;color:var(--muted)}
.tc-score.big{width:54px;height:54px}.tc-score.big b{width:42px;height:42px;font-size:17px}
.tc-tt{flex:1;min-width:0}
.tc-meta{flex-wrap:wrap;gap:8px 14px}
.tc-actions{display:flex;gap:8px;margin-top:auto}
.tc-actions .btn{width:auto}
.tc-actions .btn:first-child{flex:1 1 auto}
.tc-actions .tc-rep{flex:0 0 auto;padding-inline:13px}
.tc-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto}
.tc-foot .btn{width:auto}
.tc-rep-card.best{border-top-color:#dca84a;background:linear-gradient(180deg,var(--amb-bg),var(--card) 60%)}
/* upcoming timeline */
.ts-tl{position:relative;display:flex;flex-direction:column;gap:14px;padding-left:4px}
.ts-tl::before{content:"";position:absolute;left:33px;top:10px;bottom:10px;width:2px;background:repeating-linear-gradient(180deg,var(--line) 0 6px,transparent 6px 11px)}
.ts-tl-row{position:relative;display:flex;gap:16px;align-items:stretch;animation:na-in .45s ease backwards}
.ts-tl-date{position:relative;z-index:1;width:60px;flex:0 0 auto;height:64px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;
  background:linear-gradient(160deg,#8a2222,#5b1414);color:#fff;box-shadow:0 8px 18px rgba(91,20,20,.25)}
.ts-tl-date b{font-size:24px;font-weight:900;line-height:1}
.ts-tl-date span{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#ffd58a}
.ts-tl-card{flex:1;min-width:0;display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;transition:transform .15s,box-shadow .15s}
.ts-tl-card:hover{transform:translateX(4px);box-shadow:0 10px 24px rgba(120,70,20,.1)}
.ts-cd{display:inline-block;font-size:11px;font-weight:800;padding:2px 9px;border-radius:20px;background:var(--amb-bg);color:#a8761e;margin-bottom:6px}
.ts-cd.soon{background:var(--red-bg);color:#c0392b;animation:ts-blink 1.6s ease-in-out infinite}
@keyframes ts-blink{50%{opacity:.55}}
.ts-bell{width:auto!important;flex:0 0 auto}
.ts-bell:not(.on) svg{transform-origin:50% 0}
.ts-bell:not(.on):hover svg{animation:ts-ring .6s ease}
@keyframes ts-ring{20%{transform:rotate(16deg)}40%{transform:rotate(-14deg)}60%{transform:rotate(9deg)}80%{transform:rotate(-5deg)}}
/* attempted summary */
.ts-sum{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px}
@media(max-width:700px){.ts-sum{grid-template-columns:1fr 1fr}}
.ts-sum div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;border-left:4px solid #dca84a}
.ts-sum div:nth-child(2){border-left-color:#1f8a4c}.ts-sum div:nth-child(3){border-left-color:#8a2222}.ts-sum div:nth-child(4){border-left-color:#c0603f}
.ts-sum b{display:block;font-size:24px;font-weight:800;line-height:1.1;color:var(--ink)}
.ts-sum span{font-size:11.5px;color:var(--muted);font-weight:700}
[data-theme="dark"] .ts-chip.on{background:#3a2a14;color:#f2dcae}
[data-theme="dark"] .tc::after{background:linear-gradient(105deg,transparent 30%,rgba(255,236,190,.08) 50%,transparent 70%);background-size:250% 100%;background-position:130% 0}
[data-theme="dark"] .tc:hover::after{background-position:-30% 0}
@media (prefers-reduced-motion: reduce){
  .ts-hero::after,.ts-go-ic,.ts-next,.ts-track,.ts-track-bar i,.tc,.tc.spot,.ts-tl-row,.ts-cd.soon{animation:none}
}

[data-theme="dark"] .sw-bar{background:rgba(255,255,255,.1)}
[data-theme="dark"] .qs-cele{background:linear-gradient(135deg,var(--grn-bg),var(--hair));border-color:#2c5a3e}
[data-theme="dark"] .av-ic{background:#3a2a14}
@media (prefers-reduced-motion: reduce){
  .rv{opacity:1;transform:none;transition:none}
  .hh-chip.fire svg,.hh-xp i,.hh-go-ic,.qs-conf,.na-done,.la-ring,.av-row,.sw-bar i,.heat-cell.hc,.heat-cell.today{animation:none}
}

[data-theme="dark"] .field label{color:#d9c6a6}
[data-theme="dark"] .pf-stat-ic{filter:brightness(1.7) saturate(.9)}
[data-theme="dark"] .pf-ck.ok{text-decoration-color:rgba(255,255,255,.2)}
@media (prefers-reduced-motion: reduce){
  .pf-hero::after,.ach.earned::after,.pf-next-ic,.pf-save-hot,.pf-stat,.ach{animation:none}
}
@media (prefers-reduced-motion: reduce){
  .hero-live::after,.hero-embers i{animation:none;display:none}
  .na-item{animation:none}
  .stat:hover,.na-item:hover{transform:none}
}
.mb{margin-bottom:18px}

/* RING */
.ring-wrap{position:relative;display:grid;place-items:center}
.ring-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}

/* HEATMAP */
.heat{display:grid;grid-template-rows:repeat(7,1fr);grid-auto-flow:column;gap:4px}
.heat-cell{width:13px;height:13px;border-radius:3px}
.heat-legend{display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--muted);margin-top:12px;justify-content:flex-end}

/* BADGES */
.badge{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;padding:3px 9px;border-radius:20px;white-space:nowrap}
.chip{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;padding:5px 11px;border-radius:8px}
.dot{width:8px;height:8px;border-radius:50%}

/* TEST CARDS */
.test-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
.test-card{background:#ffffff;border:1px solid var(--line);border-radius:14px;padding:18px;box-shadow:0 1px 3px rgba(20,120,140,.05);display:flex;flex-direction:column;gap:12px;transition:.15s}
.test-card:hover{box-shadow:0 6px 20px rgba(20,120,140,.1);transform:translateY(-2px)}
.test-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.test-title{font-size:15.5px;font-weight:800;color:#2e1c12;line-height:1.25}
.test-series{font-size:12px;color:var(--muted);margin-top:3px}
.test-group-head{grid-column:1/-1;display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;margin:14px 2px -2px;padding-bottom:8px;border-bottom:1px solid var(--line)}
.test-group-head:first-child{margin-top:0}
.test-group-name{font-family:var(--font-display);font-size:17px;color:var(--ink)}
.test-group-n{font-size:12.5px;color:var(--muted);font-weight:600}
.test-meta{display:flex;gap:16px;font-size:12.5px;color:#7a6450;font-weight:600}
.test-meta span{display:flex;align-items:center;gap:5px}
.test-score{display:flex;align-items:center;gap:14px;padding:12px;background:#fffaef;border-radius:10px;border:1px solid #fdf6e3}
.test-score-n{font-size:22px;font-weight:800;line-height:1}
.test-score-l{font-size:11px;color:var(--muted);font-weight:600;margin-top:3px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;font-size:13.5px;font-weight:700;padding:11px 16px;border-radius:9px;transition:.14s;border:1.5px solid transparent;width:100%}
.btn-primary{background:linear-gradient(135deg,#8a2222,#6b1a1a);color:#ffffff;box-shadow:0 5px 16px rgba(20,150,180,.38)}
.btn-primary:hover{background:linear-gradient(135deg,#c8a24a,#a8842f);box-shadow:0 8px 22px rgba(20,150,180,.48)}
.btn-gold{background:var(--gold-2);color:#ffffff}
.btn-gold:hover{filter:brightness(.94)}
.btn-ghost{background:#ffffff;border-color:#e6d6b2;color:#5c4636}
.btn-ghost:hover{border-color:#d8c79c;background:#fdf6e3}
.btn-sm{padding:8px 13px;font-size:12.5px;width:auto}
.tabs{display:flex;gap:8px;margin-bottom:18px;flex-wrap:wrap}
.tab{font-size:13px;font-weight:700;padding:9px 16px;border-radius:20px;border:1.5px solid #e6dcc4;color:#5c4636;background:#ffffff;transition:.13s}
.tab.active{background:var(--navy);border-color:var(--navy);color:#ffffff}
.tab:hover:not(.active){border-color:#d8c79c}

/* PERFORMANCE */
.panel-title{font-size:16px;font-weight:800;margin:5px 0 2px;letter-spacing:-.01em}
.panel-note{font-size:12.5px;color:var(--muted);margin:0 0 16px}
.topic-row{display:flex;align-items:center;gap:12px;margin-bottom:11px}
.topic-name{font-size:13px;font-weight:600;width:160px;flex:0 0 auto;color:#4a3322;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.topic-track{flex:1;height:9px;background:#fdf6e3;border-radius:6px;overflow:hidden}
.topic-fill{height:100%;border-radius:6px}
.topic-band{font-size:10.5px;font-weight:800;padding:3px 9px;border-radius:20px;flex:0 0 auto;text-transform:uppercase;letter-spacing:.03em}
.sw-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:560px){.sw-grid{grid-template-columns:1fr}}
.sw-box{border-radius:12px;padding:16px;border:1px solid}
.sw-box.s{background:var(--grn-bg);border-color:#c9e8d5}
.sw-box.w{background:var(--red-bg);border-color:#f1cfcf}
.sw-box h4{margin:0 0 10px;font-size:13px;font-weight:800;display:flex;align-items:center;gap:7px}
.sw-list{display:flex;flex-direction:column;gap:7px}
.sw-item{display:flex;justify-content:space-between;font-size:13px;font-weight:600}

/* BATCH */
.batch-card{background:#ffffff;border:1px solid var(--line);border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(20,120,140,.05);transition:.18s}
.batch-card:hover{transform:translateY(-3px);box-shadow:0 12px 28px rgba(58,14,14,.1);border-color:#e8d6ae}
.batch-card.expired{opacity:.75}
.batch-bar{height:5px}
.batch-body{padding:20px}
.batch-name{font-size:16px;font-weight:800;color:#2e1c12}
.batch-exam{font-size:12.5px;color:var(--muted);margin-top:3px}
.batch-tag{font-size:11px;font-weight:800;padding:4px 9px;border-radius:7px;white-space:nowrap;flex:0 0 auto;text-transform:uppercase;letter-spacing:.03em}
.batch-tag.expired{background:#f1e6d8;color:#8a7860}
.batch-tag.urgent{background:#fbeaea;color:#c0392b}
.progress{height:9px;background:#fdf6e3;border-radius:6px;overflow:hidden;margin:14px 0 7px}
.progress-fill{height:100%;border-radius:6px}

/* LEADERBOARD */
.lb-you{background:radial-gradient(ellipse 55% 50% at 16% 4%, rgba(255,255,255,.55), transparent 72%),radial-gradient(ellipse 46% 42% at 83% 2%, rgba(255,255,255,.40), transparent 72%),linear-gradient(135deg,#8a2222,#b8923a);border-radius:16px;color:#ffffff;padding:22px 26px;display:grid;grid-template-columns:auto 1fr auto auto;gap:22px;align-items:center;box-shadow:0 14px 36px rgba(18,140,170,.24);margin-bottom:20px}
@media(max-width:700px){.lb-you{grid-template-columns:1fr;text-align:center;gap:14px}}
.lb-share{display:flex;align-items:center;gap:7px;background:rgba(255,255,255,.16);border:1.5px solid rgba(255,255,255,.35);
  color:#fff;font-weight:700;font-size:13px;padding:10px 16px;border-radius:10px;transition:.15s;backdrop-filter:blur(4px)}
.lb-share:hover{background:rgba(255,255,255,.26);transform:translateY(-1px)}
.lb-search{display:flex;align-items:center;gap:8px;background:#fdf6e3;border:1.5px solid #eee0c0;border-radius:10px;
  padding:8px 12px;color:#bcae94;min-width:200px}
.sort-select{background:#fdf6e3;border:1.5px solid #eee0c0;border-radius:10px;padding:9px 12px;font-size:13px;font-weight:600;color:#5c4636;cursor:pointer;font-family:inherit}
.lb-search input{border:none;background:none;outline:none;font-size:13px;color:#4a3322;width:100%;font-family:inherit}
.lb-row.top3{background:linear-gradient(90deg, rgba(220,168,74,.08), transparent)}
.lb-row.top3 .lb-av,.lb-row.top3 .prof-av{box-shadow:0 0 0 2px #f4cf86}
.lb-rank-big{font-size:40px;font-weight:800;line-height:1;color:#f2dcae}
.lb-row{display:flex;align-items:center;gap:14px;padding:14px 18px;border-bottom:1px solid #fdf6e3}
.lb-row:last-child{border-bottom:none}
.lb-row.me{background:#fcf3df}
.lb-pos{width:34px;font-weight:800;font-size:15px;text-align:center;flex:0 0 auto}
.lb-av{width:38px;height:38px;border-radius:10px;display:grid;place-items:center;font-weight:800;font-size:13px;color:#ffffff;flex:0 0 auto}
.lb-name{flex:1;font-weight:700;font-size:14px;color:#2e1c12}
.lb-move{display:flex;align-items:center;gap:3px;font-size:12px;font-weight:700}
.lb-score{font-weight:800;font-size:15px;width:60px;text-align:right;flex:0 0 auto}

/* ACHIEVEMENTS */
.ach-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px}
.ach{border:1px solid var(--line);border-radius:13px;padding:18px;text-align:center;background:#ffffff;transition:.14s}
.ach.earned{border-color:#f4e0b8;background:linear-gradient(180deg,#fdf6e8,#ffffff)}
.ach.locked{opacity:.55}
.ach-ic{width:50px;height:50px;border-radius:14px;display:grid;place-items:center;margin:0 auto 12px}
.ach-t{font-size:14px;font-weight:800;color:#2e1c12}
.ach-d{font-size:11.5px;color:var(--muted);margin-top:4px;line-height:1.4}

/* MATERIALS */
.mat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
.mat-card{display:flex;gap:14px;align-items:center;background:#ffffff;border:1px solid var(--line);border-radius:13px;padding:16px;box-shadow:0 1px 3px rgba(20,120,140,.05);transition:.16s}
.mat-card:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(58,14,14,.1);border-color:#e8d6ae}
.mat-ic{width:46px;height:46px;border-radius:11px;display:grid;place-items:center;flex:0 0 auto}
.mat-t{font-size:14px;font-weight:700;color:#2e1c12;line-height:1.3}
.mat-sub{font-size:12px;color:var(--muted);margin-top:3px}
.mat-subj-tag{font-weight:600}
.btn-locked{background:#f6ecd2;color:#8a6a2a;border:1.5px solid #e8d29a}
.btn-locked:hover{background:#efe0b8}

/* PROFILE */
.prof-head{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.prof-av{width:78px;height:78px;border-radius:18px;background:linear-gradient(140deg,#cda74f,#b8923a);color:#ffffff;display:grid;place-items:center;font-size:28px;font-weight:800;flex:0 0 auto}
.prof-av-wrap{position:relative;flex:0 0 auto}
.prof-av-edit{position:absolute;bottom:-6px;right:-6px;width:28px;height:28px;border-radius:50%;background:#5b1414;color:#fff;
  display:grid;place-items:center;box-shadow:0 3px 10px rgba(58,14,14,.35);border:2px solid #fff;transition:.15s}
.prof-av-edit:hover{background:#8a2222;transform:scale(1.08)}
/* Same coarse-pointer clash as the toggle switch: this is a <button>, the
   44px floor further down wins over a bare ".prof-av-edit{min-height:0}",
   and a 28-wide/44-tall box with border-radius:50% renders as a stretched
   oval bulging up over the avatar photo instead of a small round badge.
   ".sd-root .prof-av-wrap .prof-av-edit" has enough specificity to win;
   the ::after keeps the real 44px tap target invisibly. */
.sd-root .prof-av-wrap .prof-av-edit{min-height:0}
.prof-av-edit::after{content:"";position:absolute;left:-8px;right:-8px;top:-8px;bottom:-8px}
.prof-av-remove{background:none;border:none;padding:0;font-size:12px;font-weight:700;color:#c0392b;margin-top:6px;cursor:pointer;text-decoration:underline}
.prof-name{font-size:22px;font-weight:800;letter-spacing:-.01em}
.prof-meta{font-size:13px;color:var(--muted);margin-top:4px}
.field{margin-bottom:16px}
.field label{display:block;font-size:12.5px;font-weight:700;color:#4a3322;margin-bottom:6px}
/* background and font-family must be stated. Without them a <textarea> keeps
   the browser's own form-control defaults — monospace, and a dark canvas under
   a dark colour-scheme — which put dark text on a near-black box while every
   input beside it stayed cream. */
.inp{width:100%;padding:11px 13px;border:1.5px solid #e6d6b2;border-radius:9px;font-size:14px;
  color:var(--ink);outline:none;background:var(--card);font-family:inherit;line-height:1.55}
.inp::placeholder{color:var(--muted);opacity:1}
textarea.inp{resize:vertical;min-height:88px}
.inp:focus{border-color:var(--navy);box-shadow:0 0 0 3px rgba(20,150,180,.1)}
.toggle-row{display:flex;align-items:center;justify-content:space-between;padding:13px 0;border-bottom:1px solid #fdf6e3}
.toggle-row:last-child{border-bottom:none}
.switch{width:44px;height:25px;border-radius:20px;background:#d6cbb0;position:relative;transition:.18s;flex:0 0 auto}
.switch.on{background:var(--green)}
.switch::after{content:"";position:absolute;top:3px;left:3px;width:19px;height:19px;border-radius:50%;background:#ffffff;transition:.18s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.switch.on::after{left:22px}
/* .switch is a <button>, so the coarse-pointer 44px floor further down this
   file also targets it -- but ".sd-root button" (class+element) outranks a
   bare ".switch" (class only), so a plain min-height:0 here loses the fight
   and the switch silently renders 44x44 on a real phone: a near-circle with
   the 19px knob stranded near the top instead of a 44x25 pill. Matching
   ".sd-root .toggle-row" one level up wins the specificity back; width is
   already 44px so only the vertical reach needs the invisible ::before to
   keep a 44px-tall tap target without the visible track growing. */
.sd-root .toggle-row .switch{min-height:0}
.switch::before{content:"";position:absolute;left:0;right:0;top:-9.5px;bottom:-9.5px}

/* MODAL */
.overlay{position:fixed;inset:0;background:rgba(13,27,42,.55);display:flex;align-items:flex-start;justify-content:center;z-index:60;padding:30px 18px;overflow-y:auto;backdrop-filter:blur(2px)}
.modal{background:#ffffff;border-radius:16px;width:100%;max-width:640px;box-shadow:0 24px 60px rgba(0,0,0,.3);margin:auto}
.modal-head{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid var(--line)}
.modal-head h3{margin:0;font-size:17px;font-weight:800}
/* Same coarse-pointer clash as the switch and avatar-edit badge above: this
   is a <button> with no min-height stated at all, so it silently inherits
   the 44px floor and renders 34 wide x 44 tall -- a stretched rounded
   rectangle instead of a small square. ".modal-head .x" is already two
   classes deep (0,2,0), which beats the floor rule on its own, so min-height
   just needs stating here; the ::after keeps the real tap target at 44px. */
.modal-head .x{width:34px;height:34px;border-radius:8px;display:grid;place-items:center;color:#9c8c70;position:relative;min-height:0}
.modal-head .x::after{content:"";position:absolute;inset:-5px}
.modal-head .x:hover{background:#f7efdd;color:var(--ink)}
.modal-body{padding:22px 24px}
.modal-foot{padding:16px 24px;display:flex;gap:11px;justify-content:flex-end;border-top:1px solid var(--line);background:#fffaef;border-radius:0 0 16px 16px}

/* TOAST */
.toasts{position:fixed;bottom:22px;right:22px;display:flex;flex-direction:column;gap:10px;z-index:90}
.toast{display:flex;align-items:center;gap:10px;background:var(--ink);color:#ffffff;font-size:13.5px;font-weight:600;padding:12px 16px;border-radius:11px;box-shadow:0 10px 30px rgba(0,0,0,.25)}
.toast svg{color:#7fe0a3;flex:0 0 auto}

.empty{text-align:center;padding:44px 20px;color:var(--muted)}
.empty-ic{width:54px;height:54px;border-radius:14px;background:#fdf6e3;display:grid;place-items:center;margin:0 auto 14px;color:#bcae94}
.loader{display:grid;place-items:center;min-height:100vh;width:100%;color:var(--muted);font-size:14px}

.rf-wallet{display:grid;grid-template-columns:1.1fr 1fr;gap:0;border:1px solid var(--line);
  border-radius:16px;overflow:hidden;background:var(--card);margin-bottom:20px}
.rf-wal-main{padding:24px;background:linear-gradient(140deg,#fdf8ec,#faf2dc)}
[data-theme="dark"] .rf-wal-main{background:linear-gradient(140deg,#241a12,#1c150f)}
.rf-wal-label{font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:800}
.rf-wal-amt{font-size:38px;font-weight:800;color:var(--ink);line-height:1.05;margin:7px 0 3px;
  display:flex;align-items:baseline;gap:3px}
.rf-wal-amt small{font-size:20px;font-weight:700}
.rf-wal-sub{font-size:12.5px;color:var(--muted)}
.rf-wal-side{padding:24px;display:flex;flex-direction:column;justify-content:center;gap:14px}
.rf-gate{display:flex;align-items:flex-start;gap:9px;font-size:12.5px;line-height:1.5}
.rf-gate .tick{width:18px;height:18px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;
  font-size:11px;font-weight:800;margin-top:1px}
.rf-gate.ok .tick{background:#e8f6ee;color:#1f8a4c}
.rf-gate.no .tick{background:#f6ecd2;color:#8a6a2a}
.rf-ledger-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}
.rf-ledger-row:last-child{border-bottom:0}
.rf-ledger-row .amt{font-weight:800;font-size:14.5px;margin-left:auto;white-space:nowrap}
.rf-ledger-row .amt.rev{color:var(--muted);text-decoration:line-through}

/* FEEDBACK */
.fb-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:20px;align-items:start}
.fb-kinds{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:4px}
.fb-kind{padding:9px 15px;border-radius:100px;border:1.5px solid var(--line);background:var(--card);
  font:inherit;font-size:13px;font-weight:700;color:var(--muted);cursor:pointer;transition:.16s}
.fb-kind:hover{border-color:var(--gold-2,#b8923a)}
.fb-kind.on{background:#7a1f1f;border-color:#7a1f1f;color:#fff}
.fb-stars{display:flex;gap:5px}
.fb-star{background:none;border:0;padding:4px;cursor:pointer;color:#dccfae;transition:transform .14s,color .14s;
  line-height:0}
.fb-star:hover{transform:scale(1.14)}
.fb-star.on{color:#e0a92a}
.fb-note{font-size:12px;color:var(--muted);margin-top:6px;line-height:1.55}
.fb-item{border:1px solid var(--line);border-radius:13px;padding:15px 16px;margin-bottom:11px;
  background:var(--card)}
.fb-item-head{display:flex;align-items:center;gap:9px;margin-bottom:8px;flex-wrap:wrap}
.fb-msg{font-size:13.5px;line-height:1.6;color:var(--ink);margin:0}
.fb-reply{margin-top:11px;padding:11px 13px;border-radius:10px;background:#f3f8f4;border:1px solid #d8eadd;
  font-size:13px;line-height:1.6;color:#1f5c39}
.fb-reply b{display:block;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;
  color:#2f9e58;margin-bottom:4px}
[data-theme="dark"] .fb-reply{background:rgba(47,158,88,.12);border-color:rgba(47,158,88,.32);color:#bfe3cc}
[data-theme="dark"] .fb-reply b{color:#6fd39a}
@media(max-width:860px){
  .fb-grid{grid-template-columns:1fr}
}

/* REFER & EARN */
.rf-hero{background:linear-gradient(150deg,#7a1f1f,#4e1114);color:#fdf6e3;border-radius:16px;
  padding:26px;position:relative;overflow:hidden}
.rf-hero::after{content:"";position:absolute;right:-50px;top:-50px;width:220px;height:220px;border-radius:50%;
  background:radial-gradient(circle,rgba(201,162,39,.34),transparent 70%);pointer-events:none}
.rf-hero-in{position:relative;z-index:2}
.rf-hero h3{margin:0 0 7px;font-size:19px;font-weight:800;display:flex;align-items:center;gap:9px}
.rf-hero p{margin:0;font-size:13.5px;color:#e6d8be;line-height:1.62;max-width:54ch}
.rf-code{display:inline-flex;align-items:center;gap:11px;margin:18px 0 13px;
  background:rgba(255,255,255,.1);border:1px dashed rgba(255,255,255,.42);border-radius:12px;
  padding:9px 17px;font-size:21px;font-weight:800;letter-spacing:.17em}
.rf-linkrow{display:flex;gap:9px;flex-wrap:wrap}
.rf-linkbox{flex:1 1 250px;min-width:0;background:rgba(255,255,255,.95);color:#4a3524;border:0;
  border-radius:10px;padding:0 14px;height:42px;font:inherit;font-size:13px;font-weight:600;
  text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
.rf-act{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:42px;padding:0 16px;
  border-radius:10px;font:inherit;font-size:13px;font-weight:700;border:0;cursor:pointer;transition:.15s;flex:0 0 auto}
.rf-act-gold{background:var(--gold-2,#b8923a);color:#fff}
.rf-act-gold:hover{filter:brightness(1.08)}
.rf-act-line{background:rgba(255,255,255,.12);color:#fdf6e3;border:1.5px solid rgba(255,255,255,.34)}
.rf-act-line:hover{background:rgba(255,255,255,.2)}
.rf-fine{margin-top:16px;font-size:11.5px;line-height:1.6;color:#cbb99c;max-width:62ch;position:relative;z-index:2}
.rf-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:20px 0}
.rf-step{background:var(--card);border:1px solid var(--line);border-radius:13px;padding:17px}
.rf-step .n{width:26px;height:26px;border-radius:8px;background:#faf2dc;color:#8a6a2a;font-size:12.5px;
  font-weight:800;display:grid;place-items:center;margin-bottom:9px}
.rf-step b{display:block;font-size:13.5px;margin-bottom:4px}
.rf-step span{font-size:12.5px;color:var(--muted);line-height:1.55}
.rf-row{display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid var(--line)}
.rf-row:last-child{border-bottom:0}
.rf-row .who{flex:1;min-width:0}
.rf-row .who b{display:block;font-size:13.5px}
.rf-row .who span{font-size:12px;color:var(--muted)}

@media(max-width:860px){
  .sb{position:fixed;left:0;top:0;transform:translateX(-100%);transition:transform .22s;box-shadow:8px 0 30px rgba(0,0,0,.2)}
  .sb.open{transform:translateX(0)}
  .hamburger{display:flex}
  .content{padding:18px}
  /* The full pill pair is desktop-width; the segmented capsule replaces it
     here, at the same 34px height as the compacted hamburger/bell/avatar
     below, so the whole row reads as one family instead of four different
     sized circles. */
  .tb-chrome{display:none}
  .tb-chrome-mobile{display:inline-flex}
  /* These are <button>s, so ".sd-root button{min-height:44px}" (class+
     element, further down this file under @media(pointer:coarse)) outranks
     a bare ".hamburger,.bell,.tb-av{min-height:0}" here -- confirmed by
     measuring getBoundingClientRect() under real touch emulation, which
     still showed 44px tall despite this rule. Prefixing with .sd-root wins
     the specificity fight so the intended 34px actually reaches a real
     phone, matching the 34px segmented control beside them. */
  .sd-root .hamburger,.sd-root .bell,.sd-root .tb-av{width:34px;height:34px;min-height:0;position:relative}
  /* Hit area only, matching .jn-seg-btn's own pattern: taller than the
     visible box so a coarse pointer still gets 44px, narrower on the sides
     than a full 44px would need so two adjacent buttons 6px apart (bell and
     the segment, logout and the avatar) never claim the same pixel. */
  .hamburger::after,.bell::after,.tb-av::after{
    content:"";position:absolute;left:-3px;right:-3px;top:-5px;bottom:-5px}
  .bell-dot{top:5px;right:5px}
  /* The bell's dropdown was anchored right:0 to a wrapper sitting mid-row, so
     a 320px panel ran off the left edge of a phone. Pinned to the viewport
     with a margin each side instead -- always on screen, whatever is beside
     the bell. */
  .notif{position:fixed;top:64px;left:12px;right:12px;width:auto;max-height:72vh;overflow-y:auto}
  .scrim{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:39}
  .rf-steps{grid-template-columns:1fr}
  .rf-wallet{grid-template-columns:1fr}
  .rf-wal-main,.rf-wal-side{padding:20px}
  .rf-hero{padding:20px}
  .rf-code{font-size:18px;letter-spacing:.13em}
  .rf-act{flex:1 1 auto}
}

/* ---------- MOBILE ----------
   The stat cards fell to a single column on a phone and four numbers then
   took 720px of scrolling. The cause was arithmetic, not intent:
   minmax(170px,1fr) with a 16px gap needs 356px and the container is 323px,
   so auto-fit dropped to one track by two pixels a side. Stated as two
   columns explicitly, with the padding brought in to match. */
@media(max-width:560px){
  .stats{grid-template-columns:1fr 1fr;gap:11px;margin-bottom:16px}
  .stats > *{padding:14px 13px}
  .stat-n,.stats .n{font-size:26px}
  .card-pad{padding:17px}
  .sec-head{margin-bottom:13px}
  .sec-head h2{font-size:15px}
  /* The plan/status badge was a nowrap pill sharing the card's top row with
     the title, and in Hindi "आपकी योजना में शामिल है" is wide enough to squeeze
     the title into a two-line sliver beside it. Stacked instead: the badge
     becomes a small tag above a full-width title. column-reverse because the
     title comes first in the DOM. All three card kinds share this two-child
     top, so the reverse is safe. */
  .test-top{flex-direction:column-reverse;align-items:flex-start;gap:8px}
`;

/* ============================================================
   SMALL COMPONENTS
   ============================================================ */
function Ring({ value, size = 150, stroke = 13, color, children, track = "#fdf6e3" }) {
  const r = (size - stroke) / 2, C = 2 * Math.PI * r, off = C * (1 - Math.min(1, Math.max(0, value)));
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={off} style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <div className="ring-c">{children}</div>
    </div>
  );
}
/* Counts a number up from 0 when it first appears (ease-out cubic). Instant
   for anyone who asked the OS for reduced motion. */
function useCountUp(target, ms = 1000) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const goal = Number(target) || 0;
    if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setV(goal); return undefined; }
    let raf, start;
    const step = (ts) => {
      if (start === undefined) start = ts;
      const k = Math.min(1, (ts - start) / ms);
      setV(goal * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}
function AnimNum({ value, decimals = 0, suffix = "" }) {
  const v = useCountUp(value);
  return <>{v.toFixed(decimals)}{suffix}</>;
}

/* Monday-start week, Mon..Sun, each with that day's activity count. */
function weekDays(activity) {
  const key = (d) => new Date(d).toDateString();
  const byDay = new Map(activity.map((a) => [key(a.date), a.count]));
  const today = new Date();
  const mon = new Date(today);
  mon.setHours(0, 0, 0, 0);
  mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    return { d, count: byDay.get(key(d)) || 0, today: key(d) === key(today), future: d > today };
  });
}

/* Readiness, 0-100: half recent score, three tenths recent accuracy, one fifth
   regularity (active days in the last four weeks against a 12-day bar). */
function readinessOf(attempts, activity) {
  const r = attempts.slice(-5);
  if (!r.length) return null;
  const avg = (f) => r.reduce((x, a) => x + (f(a) || 0), 0) / r.length;
  const score = Math.max(0, avg((a) => a.scorePct));
  const acc = avg((a) => a.accuracy);
  const active = activity.slice(-28).filter((d) => d.count > 0).length;
  const reg = Math.min(100, (active / 12) * 100);
  return { total: Math.round(0.5 * score + 0.3 * acc + 0.2 * reg), score: Math.round(score), acc: Math.round(acc), reg: Math.round(reg), active };
}

/* Reveal-on-scroll for the home sections: each .rv fades/slides in the first
   time it enters the viewport. Without IntersectionObserver, or with reduced
   motion, everything is shown at once. */
function useReveal(ref) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const els = Array.from(root.querySelectorAll(".rv"));
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") { els.forEach((e) => e.classList.add("in")); return undefined; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  });
}

/* Today's quest log: which of the click-tracked quests (review, pyq) the
   student opened today. Kept per calendar day in localStorage. */
const questKey = () => "jn_quests_" + new Date().toDateString();
function useQuestLog() {
  const [log, setLog] = useState(() => { try { return JSON.parse(localStorage.getItem(questKey()) || "{}"); } catch { return {}; } });
  const mark = (k) => setLog((l) => {
    const n = { ...l, [k]: 1 };
    try { localStorage.setItem(questKey(), JSON.stringify(n)); } catch { /* private mode */ }
    return n;
  });
  return [log, mark];
}

function longestStreak(activity) {
  let best = 0, cur = 0;
  activity.forEach((d) => { cur = d.count > 0 ? cur + 1 : 0; best = Math.max(best, cur); });
  return best;
}

/* Home hero: greeting, a one-line status of the day, level / streak / XP
   chips, the day's mission button, the briefing button and a countdown ring. */
function HomeHero({ profile, derived, greet, quote, lvl, todayDone, hasTest, onMission, onBrief }) {
  const { t } = useLang();
  const name = (profile.name || t("sd_aspirant")).split(" ")[0];
  const days = profile.targetDate ? daysUntil(profile.targetDate) : null;
  const journey = (() => {
    if (!profile.memberSince || !profile.targetDate) return null;
    const a = new Date(profile.memberSince).getTime(), b = new Date(profile.targetDate).getTime();
    if (!(b > a)) return null;
    return Math.max(0, Math.min(100, Math.round(((Date.now() - a) / (b - a)) * 100)));
  })();
  const jShown = useCountUp(journey ?? 0, 1400);
  const dShown = useCountUp(days ?? 0, 1100);
  const status = todayDone ? t("sd_hh_done") : derived.streak > 0 ? t("sd_hh_keep").replace("{n}", derived.streak) : t("sd_hh_start");
  const R = 54, C = 2 * Math.PI * R;
  return (
    <div className="hero hero-live hh">
      <span className="hero-embers" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span>
      <div className="hh-main">
        <div className="hero-greet">{greet}, {name} 👋</div>
        <div className="hh-status">{todayDone ? <CheckCircle2 size={16} /> : <Flame size={16} />}{status}</div>
        <div className="hh-chips">
          <span className="hh-chip lv"><Sparkles size={13} />{t("sd_pf_lv")} {lvl.lv} · {t("sd_pf_lvname_" + lvl.lv)}</span>
          <span className={"hh-chip" + (derived.streak > 0 ? " fire" : "")}><Flame size={13} />{t("sd_hh_streak").replace("{n}", derived.streak)}</span>
          <span className="hh-chip"><Zap size={13} /><AnimNum value={lvl.xp} /> XP</span>
        </div>
        <div className="hh-xp" title={lvl.ceil ? t("sd_pf_xp_next").replace("{n}", lvl.ceil - lvl.xp).replace("{l}", lvl.lv + 1) : t("sd_pf_xp_max")}>
          <i style={{ width: Math.round(lvl.prog * 100) + "%" }} />
        </div>
        <div className="hh-ctas">
          <button className="hh-go" onClick={onMission}><span className="hh-go-ic"><Play size={16} /></span>{hasTest ? t("sd_hh_mission") : t("sd_hh_browse")}</button>
          <button className="hh-brief" onClick={onBrief}><Sparkles size={15} />{t("sd_hh_brief")}</button>
        </div>
        <div className="hero-quote hh-quote"><Sparkles size={14} style={{ color: "#f2dcae" }} />{t(quote)}</div>
      </div>
      {days != null && (
        <div className="hh-cd">
          <svg viewBox="0 0 128 128" className="hh-ring" aria-hidden="true">
            <circle cx="64" cy="64" r={R} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="9" />
            <circle cx="64" cy="64" r={R} fill="none" stroke="url(#hhRing)" strokeWidth="9" strokeLinecap="round"
                    strokeDasharray={`${(C * jShown) / 100} ${C}`} transform="rotate(-90 64 64)" />
            <defs><linearGradient id="hhRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffe3a3" /><stop offset="100%" stopColor="#f0a83a" /></linearGradient></defs>
          </svg>
          <div className="hh-cd-in">
            <b>{Math.round(dShown)}</b>
            <span>{t("sd_days_target")}</span>
          </div>
          <div className="hh-cd-t">{profile.target}</div>
          {journey != null && <div className="hh-cd-j">{t("sd_pf_journey").replace("{n}", journey)}</div>}
        </div>
      )}
    </div>
  );
}

/* "Today's briefing": the home page's own 30-second slide deck. */
function HomeBrief({ profile, derived, greet, quote, ready, week, weak, test, onClose, onStart, go }) {
  const { t, lang } = useLang();
  const name = (profile.name || t("sd_aspirant")).split(" ")[0];
  const days = profile.targetDate ? daysUntil(profile.targetDate) : null;
  const toPyq = () => { window.history.pushState(null, "", "#/pyq"); window.dispatchEvent(new PopStateEvent("popstate")); };
  const slides = [
    { k: "hello", bg: "stbg-a", eb: greet,
      big: days != null ? <AnimNum value={days} /> : <AnimNum value={derived.n} />,
      unit: days != null ? t("sd_hb_days_u").replace("{x}", profile.target || "") : t("sd_st_tests"),
      h: t("sd_hb_hello_h").replace("{name}", name), d: t(quote) },
    { k: "streak", bg: "stbg-b", eb: t("sd_hb_streak_eb"), big: <AnimNum value={derived.streak} />, unit: t("sd_pf_streak"),
      h: derived.streak > 0 ? t("sd_hb_streak_on") : t("sd_hb_streak_off"), d: t("sd_hb_streak_d").replace("{n}", derived.activeDays) },
    { k: "week", bg: "stbg-c", eb: t("sd_hb_week_eb"), big: <><AnimNum value={week.done} /><span className="st-of">/{week.goal}</span></>, unit: t("sd_goal_unit"),
      h: week.done >= week.goal ? t("sd_goal_met") : t("sd_goal_left").replace("{n}", week.goal - week.done) },
    ready && { k: "ready", bg: "stbg-d", eb: t("sd_hb_ready_eb"), big: <AnimNum value={ready.total} />, unit: t("sd_hb_ready_u"),
      h: t("sd_ready_" + (ready.total >= 65 ? "high" : ready.total >= 40 ? "mid" : "low")),
      d: t("sd_hb_ready_d").replace("{s}", ready.score).replace("{a}", ready.acc).replace("{r}", ready.active) },
    weak && { k: "focus", bg: "stbg-e", eb: t("sd_hb_focus_eb"), big: <AnimNum value={weak.acc} suffix="%" />, unit: weak.name,
      h: t("sd_hb_focus_h").replace("{s}", weak.name), d: t("sd_hb_focus_d") },
    test
      ? { k: "mission", bg: "stbg-a", eb: t("sd_hb_mis_eb"), big: <AnimNum value={test.totalQuestions} />, unit: t("sd_hb_mis_u").replace("{m}", test.durationMin),
          h: titleIn(lang, test), d: t("sd_hb_mis_d"), cta: [{ ic: <Play size={16} />, label: t("sd_hb_go"), on: () => onStart(test.id) }] }
      : { k: "mission", bg: "stbg-a", eb: t("sd_hb_mis_eb"), big: "✓", unit: t("sd_hb_none_u"),
          h: t("sd_hb_none_h"), d: t("sd_hb_none_d"), cta: [{ ic: <Target size={16} />, label: t("sd_hb_pyq"), on: toPyq }, { ic: <FileText size={15} />, label: t("sd_view_all"), on: () => go("tests"), ghost: true }] },
  ].filter(Boolean);
  return <StoryDeck slides={slides} title={t("sd_hh_brief")} onClose={onClose} />;
}

/* Today's quests: the old "Do this next" list, now with a done state per
   quest, a ring of how many are done and a small celebration when all are. */
function DailyQuests({ available, last, weakest, todayDone, onStart, setAnalysis, go }) {
  const { t, lang } = useLang();
  const [log, mark] = useQuestLog();
  const toPyq = () => { mark("pyq"); window.history.pushState(null, "", "#/pyq"); window.dispatchEvent(new PopStateEvent("popstate")); };
  const items = [];
  if (available[0] || todayDone) items.push({ k: "test", ic: <Play size={17} />, c: "na-gold", done: todayDone,
    h: t("sd_na_test"), d: available[0] ? titleIn(lang, available[0]) : t("sd_hh_done"), cta: t("sd_start"),
    on: () => (available[0] ? onStart(available[0].id) : go("tests")) });
  if (last && last.wrong > 0) items.push({ k: "review", ic: <RotateCcw size={17} />, c: "na-red", done: !!log.review,
    h: t("sd_na_review").replace("{n}", last.wrong), d: last.title, cta: t("sd_na_review_cta"), on: () => { mark("review"); setAnalysis(last); } });
  if (weakest) items.push({ k: "pyq", ic: <Target size={17} />, c: "na-green", done: !!log.pyq,
    h: t("sd_na_pyq").replace("{s}", weakest.name), d: t("sd_na_pyq_d").replace("{n}", weakest.acc), cta: t("sd_na_pyq_cta"), on: toPyq });
  if (!items.length) items.push({ k: "tests", ic: <FileText size={17} />, c: "na-gold", done: false, h: t("sd_na_browse"), d: t("sd_na_browse_d"), cta: t("sd_view_all"), on: () => go("tests") });
  const nDone = items.filter((x) => x.done).length;
  const all = items.length > 1 && nDone === items.length;
  const R = 17, C = 2 * Math.PI * R;
  return (
    <div className={"card card-pad nx-card" + (all ? " qs-all" : "")}>
      <div className="sec-head" style={{ marginBottom: 12 }}>
        <div><div className="eyebrow">{t("sd_qs_eb")}</div><div className="panel-title">{t("sd_qs_title")}</div></div>
        <div className="qs-ring" title={t("sd_qs_done").replace("{d}", nDone).replace("{n}", items.length)}>
          <svg viewBox="0 0 42 42" aria-hidden="true">
            <circle cx="21" cy="21" r={R} fill="none" stroke="var(--line)" strokeWidth="4.5" />
            <circle cx="21" cy="21" r={R} fill="none" stroke={all ? "#1f8a4c" : "#dca84a"} strokeWidth="4.5" strokeLinecap="round"
                    strokeDasharray={`${(C * nDone) / items.length} ${C}`} transform="rotate(-90 21 21)" style={{ transition: "stroke-dasharray .7s" }} />
          </svg>
          <b>{nDone}/{items.length}</b>
        </div>
      </div>
      {all && (
        <div className="qs-cele" role="status">
          <span className="qs-conf" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</span>
          <Trophy size={16} />{t("sd_qs_all")}
        </div>
      )}
      <div className="na-list">
        {items.map((it, i) => (
          <button key={it.k} className={"na-item" + (it.done ? " done" : "")} onClick={it.on} style={{ animationDelay: i * 80 + "ms" }}>
            <span className={"na-ic " + (it.done ? "na-done" : it.c)}>{it.done ? <Check size={17} /> : it.ic}</span>
            <span className="na-body"><span className="na-h">{it.h}</span><span className="na-d">{it.d}</span></span>
            <span className="na-cta">{it.done ? t("sd_qs_tick") : it.cta}{!it.done && <ChevronRight size={14} />}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ReadinessCard({ r }) {
  const { t } = useLang();
  const shown = useCountUp(r.total);
  const lvl = r.total >= 65 ? "high" : r.total >= 40 ? "mid" : "low";
  const col = lvl === "high" ? SEM.strong : lvl === "mid" ? SEM.average : SEM.weak;
  const R = 52, C = 2 * Math.PI * R, arc = C * 0.75;
  return (
    <div className="card card-pad rd-card">
      <div className="eyebrow">{t("sd_ready_eyebrow")}</div>
      <div className="panel-title">{t("sd_ready_title")}</div>
      <div className="rd-wrap">
        <svg viewBox="0 0 128 112" className="rd-gauge" aria-hidden="true">
          <circle cx="64" cy="64" r={R} fill="none" stroke="var(--line)" strokeWidth="11" strokeLinecap="round"
                  strokeDasharray={`${arc} ${C}`} transform="rotate(135 64 64)" />
          <circle cx="64" cy="64" r={R} fill="none" stroke={col} strokeWidth="11" strokeLinecap="round"
                  strokeDasharray={`${(arc * shown) / 100} ${C}`} transform="rotate(135 64 64)" />
        </svg>
        <div className="rd-num"><b style={{ color: col }}>{Math.round(shown)}</b><span>/100</span></div>
      </div>
      <div className={"rd-lvl rd-" + lvl}>{t("sd_ready_" + lvl)}</div>
      <div className="rd-parts">
        <div><span>{t("sd_ready_score")}</span><b>{r.score}%</b></div>
        <div><span>{t("sd_ready_acc")}</span><b>{r.acc}%</b></div>
        <div><span>{t("sd_ready_reg")}</span><b>{r.active}/28</b></div>
      </div>
    </div>
  );
}

function WeeklyGoalCard() {
  const { t } = useLang();
  const { profile, setProfile, activity } = useData();
  const goal = Math.min(14, Math.max(1, Number(profile.prefs?.weeklyGoal) || 3));
  const days = weekDays(activity);
  const done = days.reduce((x, d) => x + d.count, 0);
  const pct = Math.min(100, Math.round((done / goal) * 100));
  const met = done >= goal;
  const setGoal = async (g) => {
    const prefs = { ...(profile.prefs || {}), weeklyGoal: g };
    setProfile({ ...profile, prefs });
    try { await DB.updateProfile(profile.id, { prefs }); } catch (e) { console.error(e); }
  };
  const DOW = ["sd_d_mo", "sd_d_tu", "sd_d_we", "sd_d_th", "sd_d_fr", "sd_d_sa", "sd_d_su"];
  return (
    <div className={"card card-pad wg-card" + (met ? " met" : "")}>
      <div className="sec-head" style={{ marginBottom: 6 }}>
        <div><div className="eyebrow">{t("sd_goal_eyebrow")}</div><div className="panel-title">{t("sd_goal_title")}</div></div>
        <div className="wg-step" role="group" aria-label={t("sd_goal_set")}>
          <button aria-label={t("sd_goal_less")} disabled={goal <= 1} onClick={() => setGoal(goal - 1)}>−</button>
          <b>{goal}</b>
          <button aria-label={t("sd_goal_more")} disabled={goal >= 14} onClick={() => setGoal(goal + 1)}>+</button>
        </div>
      </div>
      <div className="wg-count"><b>{done}</b> / {goal} <span>{t("sd_goal_unit")}</span></div>
      <div className="wg-bar"><div className="wg-fill" style={{ width: pct + "%" }} /></div>
      <div className="wg-days">
        {days.map((d, i) => (
          <div key={i} className={"wg-day" + (d.count > 0 ? " on" : "") + (d.today ? " today" : "") + (d.future ? " fut" : "")}>
            <span className="wg-dot">{d.count > 0 ? d.count : ""}</span>
            <span className="wg-dl">{t(DOW[i])}</span>
          </div>
        ))}
      </div>
      <div className="wg-note">{met ? t("sd_goal_met") : t("sd_goal_left").replace("{n}", goal - done)}</div>
    </div>
  );
}

function StatCard({ icon, color, n, label, sub, subColor }) {
  return (
    <div className="stat">
      <div className="stat-ic" style={{ background: color.bg, color: color.fg }}>{icon}</div>
      <div className="stat-n">{n}</div>
      <div className="stat-l">{label}</div>
      {sub && <div className="stat-sub" style={subColor ? { color: subColor, fontWeight: 700 } : undefined}>{sub}</div>}
    </div>
  );
}
function Badge({ color, children }) { return <span className="badge" style={{ background: color.bg, color: color.fg }}>{children}</span>; }
function Avatar({ name, bg = "#b8923a", cls = "lb-av" }) {
  return <span className={cls} style={{ background: bg }}>{name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>;
}
function heatColor(c) { return ["var(--heat0,#fdf6e3)", "#cfe7d8", "#86cfa0", "#3fa86a", "#1f8a4c"][c]; }

/* ============================================================
   ATTEMPT ANALYSIS MODAL
   ============================================================ */
/**
 * The per-question solutions for one past attempt (§7: the review is reachable
 * later, not only right after submitting). Renders the shared ReviewCard from
 * the attempt's stored review rows, so it matches the post-test result screen.
 */
function SolutionsSection({ review }) {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  if (!Array.isArray(review) || review.length === 0) return null;
  return (
    <div style={{ marginTop: 16 }}>
      <button className="btn btn-ghost btn-sm" onClick={() => setShow((s) => !s)}>
        <Eye size={15} />{show ? t("sd_hide_sol") : t("sd_view_sol")}
      </button>
      {show && (
        <div style={{ marginTop: 12 }}>
          <ReviewStyles />
          {review.map((r, i) => <ReviewCard key={r.id ?? i} r={r} />)}
        </div>
      )}
    </div>
  );
}

/**
 * My-Performance drill-down (§7): every question the student got wrong in one
 * subject, across all attempts, in the same ReviewCard the result screen uses —
 * filtered instead of scoped to one test. Data comes from the my_review RPC.
 */
function SubjectDrilldown({ subject, onClose }) {
  const { t } = useLang();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await DB.myReview(subject, { wrongOnly: true });
        if (alive) setRows(r);
      } catch (e) { if (alive) setErr(e?.message || t("sd_review_load_failed")); }
    })();
    return () => { alive = false; };
    // t is deliberately excluded: it only names a fallback error string, and
    // including it would refetch this subject's review every time the
    // reader switches language while the modal happens to be open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject]);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 720 }}>
        <div className="modal-head"><h3>{subject} — {t("sd_mistakes")}</h3><button className="x" onClick={onClose}><X size={19} /></button></div>
        <div className="modal-body">
          <ReviewStyles />
          {err && <div style={{ color: "var(--red)", fontSize: 13, marginBottom: 10 }}>{err}</div>}
          {rows === null && !err && <p style={{ fontSize: 13, color: "var(--muted)" }}>{t("sd_loading")}</p>}
          {rows !== null && rows.length === 0 && (
            <EmptyState compact icon={<CheckCircle2 size={24} />} title={t("sd_no_mistakes")} text={t("sd_no_mistakes_sub")} />
          )}
          {rows && rows.map((r, i) => <ReviewCard key={r.responseId ?? i} r={r} defaultOpen={rows.length <= 3} />)}
        </div>
        <div className="modal-foot"><button className="btn btn-ghost btn-sm" onClick={onClose}>{t("sd_close")}</button></div>
      </div>
    </div>
  );
}

function AnalysisModal({ a, onClose, onRetake }) {
  const { t } = useLang();
  const pct = a.scorePct ?? (a.maxScore > 0 ? (a.score / a.maxScore) * 100 : 0);
  const grade = gradeFor(pct);
  const weak = (a.topics || []).filter((t) => t.band === "weak");
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head"><h3>{a.title}</h3><button className="x" onClick={onClose}><X size={19} /></button></div>
        <div className="modal-body">
          <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap", marginBottom: 20 }}>
            <Ring value={pct / 100} size={128} color={grade.c}>
              <div style={{ fontSize: 26, fontWeight: 800 }}>{a.score}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>/{a.maxScore}</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: grade.c }}>{t("sd_grade").replace("{x}", grade.g)}</div>
            </Ring>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Mini n={a.percentile != null ? a.percentile : "—"} l={t("ex_percentile")} c="var(--gold-2)" />
                <Mini n={a.rank != null ? "#" + a.rank : "—"} l={a.totalStudents ? t("sd_of_total").replace("{x}", a.totalStudents) : t("sd_not_ranked")} c="var(--navy)" />
                <Mini n={a.accuracy.toFixed(0) + "%"} l={t("sd_accuracy")} c="var(--green)" />
                <Mini n={fmtDuration(a.timeSec)} l={t("sd_time_taken")} c="var(--blue)" />
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
            <SmallStat n={a.correct} l="Correct" c="var(--green)" bg="var(--grn-bg)" />
            <SmallStat n={a.wrong} l="Wrong" c="var(--red)" bg="var(--red-bg)" />
            <SmallStat n={a.skipped} l="Skipped" c="var(--muted)" bg="#f7efdd" />
          </div>

          <div className="eyebrow" style={{ marginBottom: 10 }}>{t("sd_secwise")}</div>
          {(a.sections || []).length === 0 && (
            <div style={{ fontSize: 13, color: "var(--muted)" }}>{t("sd_nosec")}</div>
          )}
          {(a.sections || []).map((s) => {
            const p = (s.score / s.max) * 100;
            const col = p >= 65 ? SEM.strong : p >= 40 ? SEM.average : SEM.weak;
            return (
              <div key={s.name} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 700 }}>{s.name}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: col }}>{+Number(s.score).toFixed(2)} / {s.max}</span>
                </div>
                <div className="topic-track"><div className="topic-fill" style={{ width: p + "%", background: col }} /></div>
              </div>
            );
          })}

          {weak.length > 0 && (
            <div className="sw-box w" style={{ marginTop: 16 }}>
              <h4><Target size={15} style={{ color: SEM.weak }} />{t("sd_revise_first")}</h4>
              <p style={{ margin: 0, fontSize: 13, color: "var(--ink)", lineHeight: 1.55 }}>
                You lost the most marks in <b>{weak.map((t) => t.name).join(", ")}</b>. Go through those topics before your next attempt.
              </p>
            </div>
          )}

          <SolutionsSection review={a.review} />
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
          {a.testId && onRetake && (
            <button className="btn btn-gold btn-sm" onClick={() => onRetake(a.testId)}><RotateCcw size={15} />{t("sd_reattempt")}</button>
          )}
        </div>
      </div>
    </div>
  );
}
function Mini({ n, l, c }) { return <div><div style={{ fontSize: 20, fontWeight: 800, color: c, lineHeight: 1 }}>{n}</div><div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 4, fontWeight: 600 }}>{l}</div></div>; }
function SmallStat({ n, l, c, bg }) { return <div style={{ flex: 1, background: bg, borderRadius: 10, padding: "12px 14px" }}><div style={{ fontSize: 20, fontWeight: 800, color: c, lineHeight: 1 }}>{n}</div><div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 5, fontWeight: 600 }}>{l}</div></div>; }

/* ============================================================
   VIEW: HOME
   ============================================================ */
function HomeView({ go, setAnalysis, onStart }) {
  const { t, lang } = useLang();
  // The available-tests row below maps with (t) => (...) for each test
  // record, which shadows this t (the translator) for its whole body. tr is
  // the same function under a name nothing else in this view reuses.
  const tr = t;
  const { profile, attempts, tests, subjects, activity, derived, enrollments } = useData();
  const rootRef = useRef(null);
  useReveal(rootRef);
  const [brief, setBrief] = useState(false);
  const hr = new Date().getHours();
  const greet = t(hr < 12 ? "sd_morning" : hr < 17 ? "sd_afternoon" : "sd_evening");
  const quote = QUOTES[new Date().getDate() % QUOTES.length];

  const recent = attempts.slice(-6);
  // A repeated date label gets a counter so the best-point marker can't land
  // on the wrong one of two same-day tests.
  const seen = {};
  const trend = recent.map((a) => {
    const d = fmtDate(a.date);
    seen[d] = (seen[d] || 0) + 1;
    return {
      name: seen[d] > 1 ? d + " (" + seen[d] + ")" : d,
      score: +a.scorePct.toFixed(0),
      pct: typeof a.percentile === "number" ? a.percentile : null,
    };
  });
  const last = attempts[attempts.length - 1];
  const prevA = attempts[attempts.length - 2];
  const lastDelta = last && prevA ? last.scorePct - prevA.scorePct : null;
  const strong = subjects.slice(0, 3);
  const weak = [...subjects].slice(-3).reverse();
  const available = tests.filter((t) => !t.attemptedByMe && !t.isUpcoming);
  const firstRun = attempts.length === 0;
  const ready = useMemo(() => readinessOf(attempts, activity), [attempts, activity]);
  const earned = achievementsFor(derived).filter((a) => a.earned).length;
  const lvl = levelOf(derived, earned);
  const todayDone = (activity[activity.length - 1]?.count || 0) > 0;
  const goal = Math.min(14, Math.max(1, Number(profile.prefs?.weeklyGoal) || 3));
  const week = { goal, done: weekDays(activity).reduce((x, d) => x + d.count, 0) };
  const weakest = weak[0] && weak[0].acc < 70 ? weak[0] : null;
  const avgScore = trend.length ? trend.reduce((x, p) => x + p.score, 0) / trend.length : 0;
  const bestPt = trend.reduce((b, p) => (b == null || p.score > b.score ? p : b), null);
  const hmTests = activity.reduce((x, d) => x + d.count, 0);
  const hmActive = activity.filter((d) => d.count > 0).length;
  const hmBest = longestStreak(activity);
  const mission = () => (available[0] ? onStart(available[0].id) : go("tests"));

  return (
    <div ref={rootRef}>
      <HomeHero profile={profile} derived={derived} greet={greet} quote={quote} lvl={lvl} todayDone={todayDone}
                hasTest={!!available[0]} onMission={mission} onBrief={() => setBrief(true)} />

      {firstRun ? (
        <div className="card card-pad mb" style={{ textAlign: "center", padding: "44px 24px" }}>
          <div style={{ width: 62, height: 62, borderRadius: 18, margin: "0 auto 16px", display: "grid", placeItems: "center", background: "linear-gradient(135deg,#ecca88,#dca84a)", color: "#fff" }}>
            <Play size={28} />
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 21, color: "var(--ink)" }}>{t("sd_first_mock")}</div>
          <p style={{ fontSize: 14, color: "var(--muted)", maxWidth: 440, margin: "10px auto 20px", lineHeight: 1.7 }}>
            {t("sd_first_mock_sub")}
          </p>
          {available.length > 0 ? (
            <>
              {/* The title used to sit inside the button's own quote marks --
                  "Start "{title}"" -- which any translator (the site's own,
                  or a phone's browser-level one) reorders around the
                  embedded proper noun. It broke into a literal "{title}"
                  शुरू करें with the closing quote stranded alone. The title
                  is its own line now, free to truncate; the button carries
                  only a short, unconditional verb. */}
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ink)", marginBottom: 12,
                            maxWidth: 380, marginInline: "auto", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {titleIn(lang, available[0])}
              </div>
              <button className="btn btn-primary" style={{ width: "auto", display: "inline-flex" }} onClick={() => onStart(available[0].id)}>
                <Play size={16} />{t("sd_start_first")}
              </button>
            </>
          ) : (
            <div style={{ fontSize: 13.5, color: "var(--muted)" }}>
              {t("sd_no_tests_published")}
            </div>
          )}
        </div>
      ) : (
        <div className="stats">
          <StatCard icon={<FileText size={20} />} color={{ bg: "#faf2dc", fg: "#b8923a" }} n={<AnimNum value={derived.n} />} label={t("sd_tests_att")}
                    sub={t(derived.n === 1 ? "sd_just_start" : "sd_keep_going")} />
          <StatCard icon={<Target size={20} />} color={{ bg: "#e8f6ee", fg: "#1f8a4c" }} n={<AnimNum value={derived.avgScore} suffix="%" />} label={t("sd_avg_score")}
                    sub={derived.lastDelta === null ? t("sd_across_all")
                      : <>{derived.lastDelta >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />} {Math.abs(derived.lastDelta).toFixed(0)}% {t("sd_vs_last")}</>}
                    subColor={derived.lastDelta === null ? undefined : derived.lastDelta >= 0 ? "#1f8a4c" : "#c0392b"} />
          <StatCard icon={<Award size={20} />} color={{ bg: "#fcf3df", fg: "#d4a64a" }}
                    n={derived.bestPct != null ? <AnimNum value={derived.bestPct} decimals={Number.isInteger(derived.bestPct) ? 0 : 1} /> : "—"} label={t("sd_best_pct")}
                    sub={derived.bestPct != null && last ? t("sd_in_test").replace("{x}", last.title.slice(0, 18)) : t("sd_ranked_once")} />
          <StatCard icon={<Flame size={20} />} color={{ bg: "#fbeaea", fg: "#c0392b" }} n={<><AnimNum value={derived.streak} /> {t(derived.streak === 1 ? "sd_day" : "sd_days")}</>} label={t("sd_streak_l")}
                    sub={derived.streak === 0 ? t("sd_practise_today") : derived.activeDays + " " + t("sd_active_days")} />
        </div>
      )}

      {!firstRun && (
        <div className="grid3 mb rv">
          <DailyQuests available={available} last={last} weakest={weakest} todayDone={todayDone}
                       onStart={onStart} setAnalysis={setAnalysis} go={go} />
          {ready && <ReadinessCard r={ready} />}
          <WeeklyGoalCard />
        </div>
      )}

      {!firstRun && (
        <div className="grid2 mb rv">
          <div className="card card-pad">
            <div className="sec-head"><div><div className="eyebrow">{t("sd_trajectory")}</div><div className="panel-title">{t("sd_trend_l")}</div></div>
              <button className="btn btn-ghost btn-sm" onClick={() => go("performance")}>{t("sd_full_analytics")}<ChevronRight size={15} /></button></div>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ top: 22, right: 30, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gScore" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b8923a" stopOpacity={0.32} /><stop offset="100%" stopColor="#b8923a" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip content={<TrendTip unit="%" />} cursor={{ stroke: "#b8923a", strokeDasharray: "4 4" }} />
                  {trend.length > 1 && <ReferenceLine y={avgScore} stroke="var(--muted)" strokeDasharray="5 5"
                                 label={{ value: t("sd_tr_avg") + " " + avgScore.toFixed(0) + "%", position: "insideBottomRight", fontSize: 11, fill: "var(--muted)" }} />}
                  <Area dataKey="score" name={t("sd_tr_score")} type="monotone" stroke="#b8923a" strokeWidth={2.8} fill="url(#gScore)"
                        dot={{ r: 3.5, fill: "var(--card)", stroke: "#b8923a", strokeWidth: 2 }} activeDot={{ r: 6 }} animationDuration={900} />
                  <Line dataKey="pct" name={t("sd_tr_pct")} type="monotone" stroke="#c0603f" strokeWidth={2.2} strokeDasharray="6 4" dot={{ r: 3, fill: "#c0603f" }} connectNulls />
                  {bestPt && trend.length > 1 && <ReferenceDot x={bestPt.name} y={bestPt.score} r={7} fill="#b8923a" stroke="#fff" strokeWidth={2.5}
                                           label={{ value: "★ " + bestPt.score + "%", position: "top", fontSize: 11, fontWeight: 800, fill: "#b8923a" }} />}
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="hm-legend">
              <span><i style={{ background: "#b8923a" }} />{t("sd_tr_score")}</span>
              <span><i className="dash" style={{ background: "#c0603f" }} />{t("sd_tr_pct")}</span>
            </div>
          </div>

          <div className="card card-pad la-card">
            <div className="eyebrow">{t("sd_last_attempt")}</div>
            <div className="panel-title" style={{ marginBottom: 12 }}>{last ? last.title : "—"}</div>
            <div className="la-ring">
              <Ring value={last ? last.scorePct / 100 : 0} size={150} color={last ? gradeFor(last.scorePct).c : "#b8923a"}>
                <div style={{ fontSize: 28, fontWeight: 800 }}>{last ? last.score : 0}<span style={{ fontSize: 15, color: "var(--muted)" }}>/{last ? last.maxScore : 0}</span></div>
                <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600 }}>{last ? t("sd_accuracy_of").replace("{n}", last.accuracy.toFixed(0)) : ""}</div>
              </Ring>
              {last && <span className="la-grade" style={{ background: gradeFor(last.scorePct).c }}>{gradeFor(last.scorePct).g}</span>}
            </div>
            {lastDelta != null && (
              <div className={"la-delta " + (lastDelta >= 0 ? "up" : "dn")}>
                {lastDelta >= 0 ? <ArrowUp size={13} /> : <ArrowDown size={13} />}{Math.abs(lastDelta).toFixed(0)}% {t("sd_vs_last")}
              </div>
            )}
            {last && (
              <div className="la-cws">
                <span className="c"><b>{last.correct}</b>{t("sd_dna_c")}</span>
                <span className="w"><b>{last.wrong}</b>{t("sd_dna_w")}</span>
                <span className="s"><b>{last.skipped}</b>{t("sd_dna_s")}</span>
              </div>
            )}
            {last && <button className="btn btn-primary" onClick={() => setAnalysis(last)}><Eye size={16} />{t("sd_view_full")}</button>}
          </div>
        </div>
      )}

      <div className="grid2 mb rv">
        <div className="card card-pad">
          <div className="sec-head"><div><div className="eyebrow">{t("sd_pickup")}</div><div className="panel-title">{t("sd_available")}</div></div>
            <button className="btn btn-ghost btn-sm" onClick={() => go("tests")}>{t("sd_view_all")}<ChevronRight size={15} /></button></div>
          {available.length === 0 ? (
            <div style={{ padding: "26px 0", textAlign: "center", color: "var(--muted)", fontSize: 13.5 }}>
              {t(tests.length === 0 ? "sd_no_tests_yet" : "sd_all_attempted")}
            </div>
          ) : available.slice(0, 3).map((t, i) => (
            /* alignItems:flex-start, not center -- the title below can run to
               two lines, and centering pinned the icon and button to a
               vertical midpoint that moved every time a title next to it
               wrapped, so the row never looked settled. */
            <div key={t.id} className="av-row" style={{ animationDelay: i * 70 + "ms" }}>
              <div className="av-ic"><FileText size={19} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* Single-line ellipsis truncated "BPSC Bihar Special II" and
                    "BPSC Bihar Special III" to the same "BPSC Bihar..." --
                    two different tests, indistinguishable in the one place a
                    student picks which to start. Two lines gives roughly
                    double the characters before it has to cut anything, and
                    -webkit-line-clamp is the standard way to ellipsize after
                    a fixed number of lines rather than a fixed height. */}
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)", lineHeight: 1.3,
                              display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {titleIn(lang, t)}
                </div>
                {/* Qs/min and the Free/Included status used to be one run-on
                    line -- "150 Qs · 120 min · Included in your plan" -- with
                    no protection against wrapping, so a narrow card broke it
                    after "min" and left a bare "· Included in your plan" as
                    its own line, a separator stranded at the front. The count
                    and the status are now two flex children with their own
                    nowrap: the status wraps to a new line as a whole pill
                    when it doesn't fit, never mid-phrase. */}
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 8px", marginTop: 4 }}>
                  <span style={{ fontSize: 12, color: "var(--muted)", whiteSpace: "nowrap" }}>
                    {t.totalQuestions} {tr("sd_qs")} · {t.durationMin} {tr("ex_min")}
                  </span>
                  <Badge color={t.isFree ? { bg: "#e8f6ee", fg: "#1f8a4c" } : { bg: "#fcf3df", fg: "#d4a64a" }}>
                    {t.isFree ? tr("sd_free") : tr("sd_included")}
                  </Badge>
                </div>
              </div>
              <button className="btn btn-gold btn-sm" onClick={() => onStart(t.id)} style={{ flex: "0 0 auto" }}><Play size={14} />{tr("sd_start")}</button>
            </div>
          ))}
        </div>

        <div className="card card-pad">
          <div className="sec-head"><div><div className="eyebrow">{t("sd_str_focus")}</div><div className="panel-title">{t("sd_where_stand")}</div></div></div>
          {subjects.length === 0 ? (
            <div style={{ padding: "26px 0", textAlign: "center", color: "var(--muted)", fontSize: 13.5 }}>
              {t("sd_subj_empty")}
            </div>
          ) : (
            <div className="sw-grid">
              <div className="sw-box s">
                <h4><CheckCircle2 size={15} style={{ color: SEM.strong }} />{t("sd_strongest")}</h4>
                <div className="sw-list">{strong.map((s, i) => (
                  <div className="sw-row" key={s.name}>
                    <div className="sw-item"><span>{s.name}</span><span style={{ color: SEM.strong }}>{s.acc}%</span></div>
                    <div className="sw-bar"><i style={{ width: s.acc + "%", background: SEM.strong, animationDelay: i * 90 + "ms" }} /></div>
                  </div>
                ))}</div>
              </div>
              <div className="sw-box w">
                <h4><Target size={15} style={{ color: SEM.weak }} />{t("sd_needs_work")}</h4>
                <div className="sw-list">{weak.map((s, i) => (
                  <div className="sw-row" key={s.name}>
                    <div className="sw-item"><span>{s.name}</span><span style={{ color: SEM.weak }}>{s.acc}%</span></div>
                    <div className="sw-bar"><i style={{ width: s.acc + "%", background: SEM.weak, animationDelay: i * 90 + "ms" }} /></div>
                  </div>
                ))}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card card-pad mb rv">
        <div className="sec-head"><div><div className="eyebrow">{t("sd_last12")}</div><div className="panel-title">{t("sd_activity")}</div></div>
          <span style={{ fontSize: 13, color: "var(--muted)", fontWeight: 600 }}><Flame size={14} style={{ verticalAlign: -2, color: "var(--red)" }} /> {derived.streak} {t("sd_pf_streak")}</span></div>
        <div className="hm-sum">
          <div><b><AnimNum value={hmActive} /></b><span>{t("sd_hm_active")}</span></div>
          <div><b><AnimNum value={hmTests} /></b><span>{t("sd_hm_tests")}</span></div>
          <div><b><AnimNum value={hmBest} /></b><span>{t("sd_hm_best")}</span></div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <div className="heat">{activity.map((d, i) => (
            <div key={i} className={"heat-cell hc" + (i === activity.length - 1 ? " today" : "")}
                 style={{ background: heatColor(d.count), animationDelay: Math.floor(i / 7) * 28 + "ms" }}
                 title={(i === activity.length - 1 ? t("sd_hm_today") + " · " : "") + fmtDate(d.date) + ": " + (d.count === 0 ? t("sd_no_activity") : t("sd_n_tests").replace("{n}", d.count))} />
          ))}</div>
        </div>
        <div className="heat-legend">{t("sd_less")} {[0, 1, 2, 3, 4].map((c) => <span key={c} className="heat-cell" style={{ background: heatColor(c) }} />)} {t("sd_more")}</div>
      </div>

      {brief && <HomeBrief profile={profile} derived={derived} greet={greet} quote={quote} ready={ready} week={week} weak={weakest || weak[0] || null}
                           test={available[0] || null} onClose={() => setBrief(false)} onStart={onStart} go={go} />}

      {/* "status" isn't just bookkeeping -- a cancelled or refunded row still
          carries whatever expires_at was written the day it was granted
          (often a year out), so without this filter a student who cancelled
          would see their old plan here looking perfectly valid. This mirrors
          the same status==="active" check the DB layer already uses to decide
          real access (hasActiveEnrollment, myPlanCodes in lib/db.js) -- the
          card should never claim more than what actually gates a test. */}
      {(() => {
        const active = enrollments.filter((e) => e.status === "active");
        return active.length > 0 && (
          <div className="card card-pad mb">
            <div className="eyebrow">{t("sd_your_access")}</div>
            <div className="panel-title" style={{ marginBottom: 10 }}>{t("sd_active_enrol")}</div>
            {active.map((e, i) => (
              <div key={e.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0",
                                        borderBottom: i === active.length - 1 ? "none" : "1px solid var(--line)", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 700, color: "var(--ink)", fontSize: 14 }}>{e.batches?.name || e.plan_code || "Full access"}</div>
                  {/* fmtDate drops the year, which is fine for near-term dates
                      elsewhere in this file but not here: a normal plan runs
                      enrolled_at to enrolled_at+365 days, so "Since 20 Aug" /
                      "Valid till 20 Aug" printed the identical string for two
                      dates a year apart, reading as if it expired same-day. */}
                  <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{t("sd_since").replace("{d}", fmtLongDate(e.enrolled_at))}</div>
                </div>
                <Badge color={{ bg: "#e8f6ee", fg: "#1f8a4c" }}>
                  {e.expires_at ? t("sd_valid_till").replace("{d}", fmtLongDate(e.expires_at)) : t("sd_lifetime")}
                </Badge>
              </div>
            ))}
          </div>
        );
      })()}
    </div>
  );
}

/* ============================================================
   VIEW: TEST SERIES
   ============================================================ */
function TestsView({ setAnalysis, onStart, toast }) {
  const { t, lang } = useLang();
  /* The rows below bind each test to a variable called t, which shadows the
     translate function; tr is the same function under a name they cannot hide. */
  const tr = t;
  const { tests, attempts, reminders, setReminders, profile } = useData();
  const [tab, setTab] = useState("available");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("date");
  const [filter, setFilter] = useState("all");
  const [closed, setClosed] = useState(() => new Set());
  const [spot, setSpot] = useState(null);

  // Available keeps the series order (Level 1 before Level 2, Test 1 before
  // Test 2); Upcoming reads as a timetable, the next paper first.
  const available = tests.filter((t) => !t.isUpcoming);
  const upcoming = tests.filter((t) => t.isUpcoming)
    .sort((a, b) => new Date(a.scheduledFor) - new Date(b.scheduledFor));
  const attempted = [...attempts].reverse();

  // Best attempt per test, so a finished card can show how it went.
  const bestBy = useMemo(() => {
    const m = new Map();
    attempts.forEach((a) => { if (a.testId && (!m.has(a.testId) || a.scorePct > m.get(a.testId).scorePct)) m.set(a.testId, a); });
    return m;
  }, [attempts]);
  const doneN = available.filter((t) => t.attemptedByMe).length;
  const todo = available.filter((t) => !t.attemptedByMe);
  const nextUp = todo[0] || null;

  const needle = q.trim().toLowerCase();
  const matches = (t) => !needle || t.title.toLowerCase().includes(needle)
    || (t.titleHi || "").toLowerCase().includes(needle)
    || (t.seriesTitle || "").toLowerCase().includes(needle);
  const seriesOf = (t) => (t.seriesTitle ? seriesIn(lang, { title: t.seriesTitle, titleHi: t.seriesTitleHi }) : tr("sd_standalone"));
  const passes = (t) => filter === "all" || (filter === "todo" && !t.attemptedByMe) || (filter === "done" && t.attemptedByMe) || (filter === "free" && t.isFree);
  const availableFiltered = available.filter((t) => matches(t) && passes(t));
  const upcomingFiltered = upcoming.filter(matches);

  const sortedAttempted = [...attempted].sort((a, b) => {
    if (sort === "score") return b.scorePct - a.scorePct;
    if (sort === "rank") return (a.rank ?? 1e9) - (b.rank ?? 1e9);
    return new Date(b.date) - new Date(a.date);
  });
  const prevOf = useMemo(() => {
    const m = new Map();
    attempts.forEach((a, i) => { if (i > 0) m.set(a.id, attempts[i - 1]); });
    return m;
  }, [attempts]);
  const bestAttemptId = attempts.reduce((b, a) => (!b || a.scorePct > b.scorePct ? a : b), null)?.id;
  const avg = (f) => (attempts.length ? attempts.reduce((x, a) => x + (f(a) || 0), 0) / attempts.length : 0);

  const toggleReminder = async (t) => {
    const on = !reminders.has(t.id);
    const next = new Set(reminders);
    on ? next.add(t.id) : next.delete(t.id);
    setReminders(next);
    try {
      await DB.toggleReminder(profile.id, t.id, on);
      toast(on ? "🔔 " + tr("sd_reminder_set_for").replace("{x}", t.title) : tr("sd_reminder_removed"));
    } catch (e) {
      console.error(e);
      setReminders(reminders); // roll back to what the server still believes
      toast(tr("sd_reminder_save_failed"));
    }
  };

  /* "Surprise me": pick a random test not yet taken, open its series, scroll
     to its card and make it glow for a few seconds. */
  const surprise = () => {
    if (!todo.length) return;
    const pick = todo[Math.floor(Math.random() * todo.length)];
    setTab("available"); setFilter("all"); setQ("");
    setClosed((c) => { const n = new Set(c); n.delete(pick.seriesId || pick.seriesTitle || ""); return n; });
    setSpot(pick.id);
    setTimeout(() => document.getElementById("tc-" + pick.id)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
  };
  useEffect(() => {
    if (!spot) return undefined;
    const id = setTimeout(() => setSpot(null), 4200);
    return () => clearTimeout(id);
  }, [spot]);

  const toggleGroup = (k) => setClosed((c) => { const n = new Set(c); n.has(k) ? n.delete(k) : n.add(k); return n; });
  const daysTo = (d) => Math.max(0, Math.ceil((new Date(d).getTime() - Date.now()) / 86400000));
  const nextSched = upcoming[0] ? daysTo(upcoming[0].scheduledFor) : null;
  const pctDone = available.length ? Math.round((doneN / available.length) * 100) : 0;
  const shownPct = useCountUp(pctDone, 1200);
  const R = 46, C = 2 * Math.PI * R;
  const MON = (d) => new Date(d).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", { month: "short" });

  return (
    <div className="ts">
      {/* ---------- Arena hero ---------- */}
      <div className="ts-hero">
        <span className="hero-embers" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span>
        <div className="ts-hero-in">
          <div className="ts-hl">
            <div className="ts-eb"><Trophy size={14} />{tr("sd_ts_eb")}</div>
            <div className="ts-h">{available.length === 0 ? tr("sd_ts_h_empty") : doneN === available.length ? tr("sd_ts_h_all") : tr("sd_ts_h").replace("{d}", doneN).replace("{n}", available.length)}</div>
            <div className="ts-sub">
              <span><Layers size={14} />{tr("sd_ts_left").replace("{n}", todo.length)}</span>
              {nextSched != null && <span><Calendar size={14} />{nextSched === 0 ? tr("sd_ts_next_today") : tr("sd_ts_next_in").replace("{n}", nextSched)}</span>}
              {reminders.size > 0 && <span><Bell size={14} />{tr(reminders.size === 1 ? "sd_ts_rem1" : "sd_ts_rems").replace("{n}", reminders.size)}</span>}
            </div>
            <div className="ts-ring-row">
              <div className="ts-ring">
                <svg viewBox="0 0 108 108" aria-hidden="true">
                  <circle cx="54" cy="54" r={R} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="9" />
                  <circle cx="54" cy="54" r={R} fill="none" stroke="url(#tsRing)" strokeWidth="9" strokeLinecap="round"
                          strokeDasharray={`${(C * shownPct) / 100} ${C}`} transform="rotate(-90 54 54)" />
                  <defs><linearGradient id="tsRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffe3a3" /><stop offset="100%" stopColor="#f0a83a" /></linearGradient></defs>
                </svg>
                <b>{Math.round(shownPct)}%</b>
              </div>
              <div className="ts-ring-l">
                <b>{tr("sd_ts_progress")}</b>
                <span>{tr("sd_ts_progress_d").replace("{d}", doneN).replace("{n}", available.length)}</span>
                {todo.length > 1 && <button className="ts-dice" onClick={surprise}><Sparkles size={14} />{tr("sd_ts_surprise")}</button>}
              </div>
            </div>
          </div>
          <div className="ts-next">
            {nextUp ? (
              <>
                <div className="ts-next-eb"><Zap size={13} />{tr("sd_ts_upnext")}</div>
                <div className="ts-next-s">{seriesOf(nextUp)}</div>
                <div className="ts-next-t">{titleIn(lang, nextUp)}</div>
                <div className="ts-next-m">
                  <span><Layers size={13} />{nextUp.totalQuestions} {tr("sd_qs")}</span>
                  <span><Clock size={13} />{nextUp.durationMin} {tr("ex_min")}</span>
                  {nextUp.isFree && <span className="free">{tr("sd_free")}</span>}
                </div>
                <button className="ts-go" onClick={() => onStart(nextUp.id)}><span className="ts-go-ic"><Play size={15} /></span>{tr("sd_start_test")}</button>
              </>
            ) : (
              <div className="ts-next-done">
                <CheckCircle2 size={34} />
                <b>{available.length ? tr("sd_ts_h_all") : tr("sd_ts_h_empty")}</b>
                <span>{upcoming.length ? tr("sd_ts_wait_up") : tr("sd_ts_wait")}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---------- Tabs + tools ---------- */}
      <div className="ts-bar">
        <div className="ts-tabs" role="tablist">
          {[["available", <Play size={14} key="i" />, tr("sd_ts_tab_a"), available.length],
            ["upcoming", <Calendar size={14} key="i" />, tr("sd_ts_tab_u"), upcoming.length],
            ["attempted", <CheckCircle2 size={14} key="i" />, tr("sd_ts_tab_d"), attempted.length]].map(([k, ic, l, n]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
              {ic}{l}<span className="ts-n">{n}</span>
            </button>
          ))}
        </div>
        {tab !== "attempted" && <div className="lb-search ts-search"><Search size={15} /><input placeholder={t("sd_search_tests")} value={q} onChange={(e) => setQ(e.target.value)} /></div>}
        {tab === "attempted" && attempted.length > 1 && (
          <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="date">{t("sd_sort_recent")}</option>
            <option value="score">{t("sd_sort_score")}</option>
            <option value="rank">{t("sd_sort_rank")}</option>
          </select>
        )}
      </div>

      {tab === "available" && available.length > 0 && (
        <div className="ts-chips">
          {[["all", tr("sd_ts_f_all"), available.length], ["todo", tr("sd_ts_f_todo"), todo.length], ["done", tr("sd_ts_f_done"), doneN], ["free", tr("sd_free"), available.filter((x) => x.isFree).length]]
            .filter(([k, , n]) => k === "all" || n > 0).map(([k, l, n]) => (
              <button key={k} className={"ts-chip" + (filter === k ? " on" : "")} onClick={() => setFilter(k)}>{l} <b>{n}</b></button>
            ))}
        </div>
      )}

      {/* ---------- Available: series tracks ---------- */}
      {tab === "available" && (
        <div>
          {availableFiltered.length === 0 && (
            <div className="card card-pad ts-empty">
              <Search size={26} />
              {available.length === 0 ? tr("sd_no_tests_published") : q ? tr("sd_no_match").replace("{q}", q) : tr("sd_ts_f_none")}
            </div>
          )}
          {/* One track per series ("Level 1: NCERT Foundation"), so a
              forty-test catalogue reads as levels rather than one long run. */}
          {groupBySeries(availableFiltered).map((g, gi) => {
            const k = g.key || "standalone";
            const gd = g.tests.filter((x) => x.attemptedByMe).length;
            const open = !closed.has(g.key || "");
            return (
              <section key={k} className="ts-track" style={{ animationDelay: gi * 70 + "ms" }}>
                <button className="ts-track-h" onClick={() => toggleGroup(g.key || "")} aria-expanded={open}>
                  <span className="ts-track-ic">{gd === g.tests.length ? <Trophy size={18} /> : <BookOpen size={18} />}</span>
                  <span className="ts-track-t">
                    <span className="test-group-name">{g.title ? seriesIn(lang, g) : tr("sd_other_tests")}</span>
                    <span className="ts-track-m">{tr(g.tests.length === 1 ? "sd_group_one" : "sd_group_tests").replace("{n}", g.tests.length)} · {tr("sd_ts_done_of").replace("{d}", gd).replace("{n}", g.tests.length)}</span>
                  </span>
                  <span className="ts-track-bar"><i style={{ width: (gd / g.tests.length) * 100 + "%" }} /></span>
                  <ChevronRight size={18} className={"ts-chev" + (open ? " open" : "")} />
                </button>
                {open && (
                  <div className="test-grid ts-grid">
                    {g.tests.map((t, i) => {
                      const best = bestBy.get(t.id);
                      const state = t.attemptedByMe ? "done" : t === nextUp ? "next" : "todo";
                      const gr = best ? gradeFor(best.scorePct) : null;
                      return (
                        <div className={"test-card tc tc-" + state + (spot === t.id ? " spot" : "")} key={t.id} id={"tc-" + t.id} style={{ animationDelay: i * 45 + "ms" }}>
                          {state === "next" && spot !== t.id && <span className="tc-rib"><Zap size={11} />{tr("sd_ts_upnext")}</span>}
                          {spot === t.id && <span className="tc-rib pick"><Sparkles size={11} />{tr("sd_ts_picked")}</span>}
                          <div className="test-top">
                            <span className="tc-num">{state === "done" ? <Check size={16} /> : i + 1}</span>
                            <div className="tc-tt"><div className="test-title">{titleIn(lang, t)}</div><div className="test-series">{seriesOf(t)}</div></div>
                            {best ? (
                              <span className="tc-score" style={{ "--p": Math.max(0, best.scorePct), "--c": gr.c }} title={tr("sd_ts_best_try")}><b>{best.scorePct.toFixed(0)}<small>%</small></b></span>
                            ) : (
                              <Badge color={t.attemptedByMe ? { bg: "#e8f6ee", fg: "#1f8a4c" } : t.isFree ? { bg: "#faf2dc", fg: "#b8923a" } : { bg: "#fcf3df", fg: "#d4a64a" }}>
                                {t.attemptedByMe ? tr("sd_done") : t.isFree ? tr("sd_free") : tr("sd_included")}
                              </Badge>
                            )}
                          </div>
                          <div className="test-meta tc-meta">
                            <span><Layers size={14} />{t.totalQuestions} {tr("sd_qs")}</span>
                            <span><Clock size={14} />{t.durationMin} {tr("ex_min")}</span>
                            {t.totalMarks ? <span><Target size={14} />{t.totalMarks} {tr("sd_ts_marks")}</span> : null}
                          </div>
                          <div className="tc-actions">
                            <button className={"btn " + (t.attemptedByMe ? "btn-ghost" : "btn-primary")} onClick={() => onStart(t.id)}>
                              {t.attemptedByMe ? <><RotateCcw size={16} />{tr("sd_reattempt")}</> : <><Play size={16} />{tr("sd_start_test")}</>}
                            </button>
                            {best && <button className="btn btn-ghost tc-rep" onClick={() => setAnalysis(best)} aria-label={tr("sd_view_anal")} title={tr("sd_view_anal")}><Eye size={16} /></button>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* ---------- Upcoming: timeline ---------- */}
      {tab === "upcoming" && (
        <div className="ts-tl">
          {upcomingFiltered.length === 0 && (
            <div className="card card-pad ts-empty"><Calendar size={26} />{upcoming.length === 0 ? tr("sd_none_scheduled") : tr("sd_no_match").replace("{q}", q)}</div>
          )}
          {upcomingFiltered.map((t, i) => {
            const dd = daysTo(t.scheduledFor);
            const on = reminders.has(t.id);
            return (
              <div className="ts-tl-row" key={t.id} style={{ animationDelay: i * 70 + "ms" }}>
                <div className="ts-tl-date"><b>{new Date(t.scheduledFor).getDate()}</b><span>{MON(t.scheduledFor)}</span></div>
                <div className="ts-tl-card">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span className={"ts-cd" + (dd <= 2 ? " soon" : "")}>{dd === 0 ? tr("sd_ts_today") : dd === 1 ? tr("sd_ts_tomorrow") : tr("sd_ts_in_days").replace("{n}", dd)}</span>
                    <div className="test-title">{titleIn(lang, t)}</div>
                    <div className="test-series">{seriesOf(t)}</div>
                    <div className="test-meta" style={{ marginTop: 8 }}><span><Layers size={14} />{t.totalQuestions} {tr("sd_qs")}</span><span><Clock size={14} />{t.durationMin} {tr("ex_min")}</span></div>
                  </div>
                  <button className={"btn btn-sm ts-bell" + (on ? " btn-primary on" : " btn-ghost")} onClick={() => toggleReminder(t)}>
                    {on ? <><Check size={16} />{tr("sd_rem_set")}</> : <><Bell size={16} />{tr("sd_set_rem")}</>}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ---------- Attempted: report cards ---------- */}
      {tab === "attempted" && (
        <>
          {attempts.length > 0 && (
            <div className="ts-sum">
              <div><b><AnimNum value={attempts.length} /></b><span>{tr("sd_tests_taken")}</span></div>
              <div><b><AnimNum value={avg((a) => a.scorePct)} suffix="%" /></b><span>{tr("sd_avg_score_s")}</span></div>
              <div><b><AnimNum value={Math.max(...attempts.map((a) => a.scorePct))} suffix="%" /></b><span>{tr("sd_ph_best")}</span></div>
              <div><b><AnimNum value={avg((a) => a.accuracy)} suffix="%" /></b><span>{tr("sd_avg_acc")}</span></div>
            </div>
          )}
          <div className="test-grid">
            {sortedAttempted.length === 0 && (
              <div className="card card-pad ts-empty" style={{ gridColumn: "1/-1" }}><FileText size={26} />{tr("sd_none_attempted")}</div>
            )}
            {sortedAttempted.map((a, i) => {
              const grade = gradeFor(a.scorePct);
              const prev = prevOf.get(a.id);
              const d = prev ? a.scorePct - prev.scorePct : null;
              const isBest = a.id === bestAttemptId && attempts.length > 1;
              return (
                <div className={"test-card tc tc-rep-card" + (isBest ? " best" : "")} key={a.id} style={{ animationDelay: i * 45 + "ms" }}>
                  {isBest && <span className="tc-rib gold"><Trophy size={11} />{tr("sd_tl_best")}</span>}
                  <div className="test-top">
                    <div style={{ flex: 1, minWidth: 0 }}><div className="test-title">{a.title}</div><div className="test-series">{fmtDate(a.date)}{a.series ? " · " + a.series : ""}</div></div>
                    <span className="tc-score big" style={{ "--p": Math.max(0, a.scorePct), "--c": grade.c }}><b>{grade.g}</b></span>
                  </div>
                  <div className="test-score">
                    <div><div className="test-score-n" style={{ color: grade.c }}>{a.score}<span style={{ fontSize: 14, color: "var(--muted)" }}>/{a.maxScore}</span></div><div className="test-score-l">{tr("sd_score")}</div></div>
                    <div style={{ width: 1, alignSelf: "stretch", background: "var(--line)" }} />
                    <div><div className="test-score-n" style={{ color: "var(--gold-2)" }}>{a.accuracy.toFixed(0)}%</div><div className="test-score-l">{tr("sd_accuracy")}</div></div>
                    <div style={{ width: 1, alignSelf: "stretch", background: "var(--line)" }} />
                    <div><div className="test-score-n">{a.rank ? "#" + a.rank : "—"}</div><div className="test-score-l">{tr("sd_rank")}</div></div>
                  </div>
                  <div className="tc-foot">
                    {d != null ? <span className={"tl-d " + (d >= 0 ? "up" : "dn")}>{d >= 0 ? <ArrowUp size={11} /> : <ArrowDown size={11} />}{Math.abs(d).toFixed(0)}% {tr("sd_vs_last")}</span> : <span />}
                    <button className="btn btn-ghost btn-sm" onClick={() => setAnalysis(a)}><Eye size={15} />{t("sd_view_anal")}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ============================================================
   VIEW: PERFORMANCE
   ============================================================ */
function TrendTip({ active, payload, label: x, unit }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="tt">
      <div className="tt-x">{x}</div>
      {payload.length === 1 ? (
        <><div className="tt-v" style={{ color: p.stroke }}>{p.value}{unit}</div><div className="tt-l">{p.name}</div></>
      ) : payload.filter((q) => q.value != null).map((q) => (
        <div key={q.dataKey} className="tt-row"><span className="tt-v" style={{ color: q.stroke }}>{q.value}{q.dataKey === "pct" ? "" : unit}</span><span className="tt-l">{q.name}</span></div>
      ))}
    </div>
  );
}

/* ---------- My Performance: shared numbers ---------- */
function perfFacts(attempts, subjects) {
  const n = attempts.length;
  const sum = (f) => attempts.reduce((x, a) => x + (Number(f(a)) || 0), 0);
  const correct = sum((a) => a.correct), wrong = sum((a) => a.wrong);
  const totalQ = sum((a) => a.totalQ);
  const skipped = Math.max(0, totalQ - correct - wrong);
  const first = attempts[0], last = attempts[n - 1];
  const k = n >= 6 ? 3 : 1;
  const avgOf = (arr) => arr.reduce((x, a) => x + a.scorePct, 0) / arr.length;
  const delta = n >= 2 ? avgOf(attempts.slice(-k)) - avgOf(attempts.slice(0, k)) : null;
  let bestI = 0;
  attempts.forEach((a, i) => { if (a.scorePct > attempts[bestI].scorePct) bestI = i; });
  return {
    n, correct, wrong, skipped, totalQ, first, last, delta, best: attempts[bestI], bestI,
    hours: sum((a) => a.timeSec) / 3600,
    strong: subjects[0] || null, weak: subjects.length > 1 ? subjects[subjects.length - 1] : null,
  };
}

/* A full-screen, auto-advancing slide deck. Arrow keys / side taps to move,
   Space to pause, Esc to close. Each slide: { k, bg, eb, big, unit, h, d, cta }
   where cta is a list of { ic, label, on, ghost } shown with a Replay button. */
function StoryDeck({ slides, title, onClose }) {
  const { t } = useLang();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const S = slides[i];
  const last = i === slides.length - 1;
  const next = useCallback(() => setI((x) => Math.min(x + 1, slides.length - 1)), [slides.length]);
  const prev = useCallback(() => setI((x) => Math.max(x - 1, 0)), []);

  useEffect(() => {
    if (paused || last || reduced) return undefined;
    const id = setTimeout(next, 5200);
    return () => clearTimeout(id);
  }, [i, paused, last, reduced, next]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " ") { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener("keydown", onKey);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = o; };
  }, [next, prev, onClose]);

  return (
    <div className={"st-root " + S.bg} role="dialog" aria-modal="true" aria-label={title}>
      <div className="st-glow" aria-hidden="true" />
      <div className="st-bars">
        {slides.map((x, j) => (
          <span key={x.k} className="st-bar">
            <i className={j < i ? "done" : j === i ? (paused || reduced || last ? "on still" : "on") : ""} />
          </span>
        ))}
      </div>
      <div className="st-top">
        <span className="st-brand"><Sparkles size={14} />{title}</span>
        <span>
          {!last && <button className="st-ic" onClick={() => setPaused((p) => !p)} aria-label={paused ? t("sd_st_resume") : t("sd_st_pause")}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>}
          <button className="st-ic" onClick={onClose} aria-label={t("ex_close")}><X size={18} /></button>
        </span>
      </div>
      <button className="st-tap l" onClick={prev} aria-label={t("sd_st_prev")}><ChevronLeft size={26} /></button>
      <button className="st-tap r" onClick={next} aria-label={t("sd_st_next")}><ChevronRight size={26} /></button>
      <div className="st-slide" key={S.k}>
        <div className="st-eb">{S.eb}</div>
        <div className="st-big">{S.big}</div>
        <div className="st-unit">{S.unit}</div>
        <div className="st-h">{S.h}</div>
        {S.d && <div className="st-d">{S.d}</div>}
        {S.cta && (
          <div className="st-ctas">
            {S.cta.map((c) => (
              <button key={c.label} className={"st-btn" + (c.ghost ? " ghost" : "")} onClick={() => { onClose(); c.on(); }}>{c.ic}{c.label}</button>
            ))}
            <button className="st-btn ghost" onClick={() => setI(0)}><RotateCcw size={15} />{t("sd_st_replay")}</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* "Play my story": the student's own numbers as a slide deck. */
function StoryMode({ facts, derived, name, onClose, onNext }) {
  const { t } = useLang();
  const f = facts;
  const slides = [
    { k: "intro", bg: "stbg-a", eb: t("sd_st_intro_eb"), big: <AnimNum value={f.n} />, unit: t("sd_st_tests"),
      h: t("sd_st_intro_h").replace("{name}", name), d: t("sd_st_intro_d").replace("{h}", f.hours.toFixed(1)) },
    f.n >= 2 && { k: "journey", bg: "stbg-b", eb: t("sd_st_journey_eb"), big: <AnimNum value={f.best.scorePct} suffix="%" />, unit: t("sd_st_best"),
      h: t("sd_st_journey_h").replace("{a}", f.first.scorePct.toFixed(0)).replace("{b}", f.best.scorePct.toFixed(0)),
      d: f.delta != null && f.delta >= 0 ? t("sd_st_journey_up").replace("{d}", f.delta.toFixed(0)) : t("sd_st_journey_dn") },
    f.correct + f.wrong > 0 && { k: "qs", bg: "stbg-c", eb: t("sd_st_qs_eb"), big: <AnimNum value={f.correct + f.wrong} />, unit: t("sd_st_answered"),
      h: t("sd_st_qs_h").replace("{c}", f.correct).replace("{p}", Math.round((f.correct / (f.correct + f.wrong)) * 100)),
      d: t("sd_st_qs_d").replace("{w}", f.wrong).replace("{s}", f.skipped) },
    f.strong && { k: "strong", bg: "stbg-d", eb: t("sd_st_strong_eb"), big: <AnimNum value={f.strong.acc} suffix="%" />, unit: f.strong.name,
      h: t("sd_st_strong_h").replace("{s}", f.strong.name), d: t("sd_st_strong_d") },
    f.weak && { k: "weak", bg: "stbg-e", eb: t("sd_st_weak_eb"), big: <AnimNum value={f.weak.acc} suffix="%" />, unit: f.weak.name,
      h: t("sd_st_weak_h").replace("{s}", f.weak.name), d: t("sd_st_weak_d") },
    derived.bestPct != null && { k: "pct", bg: "stbg-b", eb: t("sd_st_pct_eb"),
      big: <AnimNum value={derived.bestPct} decimals={Number.isInteger(derived.bestPct) ? 0 : 1} />, unit: t("sd_st_pct_u"),
      h: t("sd_st_pct_h").replace("{p}", derived.bestPct), d: derived.bestRank != null ? t("sd_st_rank_d").replace("{r}", derived.bestRank) : "" },
    { k: "outro", bg: "stbg-a", eb: t("sd_st_out_eb"), big: <AnimNum value={Math.min(100, Math.ceil(f.best.scorePct + 5))} suffix="%" />, unit: t("sd_st_target"),
      h: t("sd_st_out_h"), d: t("sd_st_out_d"), cta: [{ ic: <Play size={16} />, label: t("sd_st_cta"), on: onNext }] },
  ].filter(Boolean);
  return <StoryDeck slides={slides} title={t("sd_st_title")} onClose={onClose} />;
}

function PerfHero({ facts, derived, onPlay }) {
  const { t } = useLang();
  const d = facts.delta;
  const mood = d == null ? "flat" : d >= 3 ? "up" : d <= -3 ? "down" : "flat";
  const line = mood === "up" ? t("sd_ph_up").replace("{d}", d.toFixed(0))
    : mood === "down" ? t("sd_ph_down").replace("{d}", Math.abs(d).toFixed(0))
    : t("sd_ph_flat").replace("{a}", derived.avgScore.toFixed(0));
  return (
    <div className={"ph mb ph-" + mood}>
      <span className="hero-embers" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span>
      <div className="ph-in">
        <div className="ph-txt">
          <div className="ph-eb"><TrendingUp size={14} />{t("sd_ph_eb")}</div>
          <div className="ph-h">{line}</div>
          <div className="ph-sub">{t("sd_ph_sub").replace("{n}", facts.n).replace("{h}", facts.hours.toFixed(1))}</div>
          <button className="ph-play" onClick={onPlay}><span className="ph-play-ic"><Play size={16} /></span>{t("sd_st_play")}</button>
        </div>
        <div className="ph-kpis">
          <div className="ph-kpi"><b><AnimNum value={derived.avgScore} suffix="%" /></b><span>{t("sd_avg_score_s")}</span></div>
          <div className="ph-kpi"><b><AnimNum value={facts.best.scorePct} suffix="%" /></b><span>{t("sd_ph_best")}</span></div>
          <div className="ph-kpi"><b>{derived.bestPct != null ? <AnimNum value={derived.bestPct} decimals={Number.isInteger(derived.bestPct) ? 0 : 1} /> : "—"}</b><span>{t("sd_best_pct")}</span></div>
          <div className="ph-kpi"><b>{derived.bestRank != null ? <>#<AnimNum value={derived.bestRank} /></> : "—"}</b><span>{t("sd_pf_bestrank")}</span></div>
        </div>
      </div>
    </div>
  );
}

function AnswerDna({ facts }) {
  const { t } = useLang();
  const { correct: c, wrong: w, skipped: s, totalQ } = facts;
  if (!totalQ) return null;
  const pc = (x) => (x / totalQ) * 100;
  const att = c + w;
  const segs = [["c", c, "#1f8a4c", t("sd_dna_c")], ["w", w, "#c0392b", t("sd_dna_w")], ["s", s, "#b9a77f", t("sd_dna_s")]];
  return (
    <div className="card card-pad">
      <div className="eyebrow">{t("sd_dna_eb")}</div>
      <div className="panel-title">{t("sd_dna_title")}</div>
      <p className="panel-note">{t("sd_dna_note").replace("{n}", totalQ)}</p>
      <div className="dna-bar">
        {segs.map(([k, v, col], i) => v > 0 && (
          <div key={k} className="dna-seg" style={{ width: pc(v) + "%", background: col, animationDelay: i * 120 + "ms" }} />
        ))}
      </div>
      <div className="dna-legend">
        {segs.map(([k, v, col, l]) => (
          <div key={k} className="dna-l"><span className="dna-dot" style={{ background: col }} /><b><AnimNum value={v} /></b><span>{l} · {pc(v).toFixed(0)}%</span></div>
        ))}
      </div>
      <div className="dna-facts">
        <div><b>{att ? Math.round((c / att) * 100) : 0}%</b><span>{t("sd_dna_hit")}</span></div>
        <div><b>{Math.round((att / totalQ) * 100)}%</b><span>{t("sd_dna_rate")}</span></div>
        <div><b>{c ? ((w / c) * 10).toFixed(1) : "—"}</b><span>{t("sd_dna_ratio")}</span></div>
      </div>
    </div>
  );
}

function AttemptTimeline({ attempts, bestI, onOpen }) {
  const { t } = useLang();
  const list = attempts.map((a, i) => ({ a, i, prev: attempts[i - 1] })).slice(-12).reverse();
  return (
    <div className="card card-pad mb">
      <div className="sec-head" style={{ marginBottom: 10 }}>
        <div><div className="eyebrow">{t("sd_tl_eb")}</div><div className="panel-title">{t("sd_tl_title")}</div></div>
        <span style={{ fontSize: 12.5, color: "var(--muted)", fontWeight: 600 }}>{t("sd_tl_hint")}</span>
      </div>
      <div className="tl-row">
        {list.map(({ a, i, prev }, j) => {
          const g = gradeFor(a.scorePct);
          const d = prev ? a.scorePct - prev.scorePct : null;
          return (
            <button key={a.id} className={"tl-card" + (i === bestI ? " best" : "")} onClick={() => onOpen(a)} style={{ animationDelay: j * 50 + "ms" }}>
              {i === bestI && <span className="tl-best"><Trophy size={11} />{t("sd_tl_best")}</span>}
              <span className="tl-ring" style={{ "--p": Math.max(0, a.scorePct), "--c": g.c }}><b>{a.scorePct.toFixed(0)}<small>%</small></b></span>
              <span className="tl-title">{a.title}</span>
              <span className="tl-meta">{fmtDate(a.date)}{a.rank != null ? " · #" + a.rank : ""}</span>
              {d != null && <span className={"tl-d " + (d >= 0 ? "up" : "dn")}>{d >= 0 ? <ArrowUp size={11} /> : <ArrowDown size={11} />}{Math.abs(d).toFixed(0)}%</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PerformanceView({ go, setAnalysis }) {
  const { t } = useLang();
  const { attempts, subjects, derived, peer, profile } = useData();
  const [drill, setDrill] = useState(null);
  const [story, setStory] = useState(false);
  const [metric, setMetric] = useState("score");
  const [range, setRange] = useState(10);

  if (attempts.length === 0) {
    return (
      <div className="card card-pad">
        <EmptyState
          icon={<BarChart3 size={26} />}
          title={t("sd_no_anal")}
          text={t("sd_analytics_empty")}
          action={<button className="btn btn-primary" style={{ width: "auto", display: "inline-flex" }} onClick={() => go("tests")}><Play size={16} />{t("sd_browse_tests")}</button>}
        />
      </div>
    );
  }

  const trend = attempts.map((a) => ({
    name: fmtDate(a.date),
    score: +a.scorePct.toFixed(0),
    pct: typeof a.percentile === "number" ? a.percentile : null,
    acc: +a.accuracy.toFixed(0),
    tpq: a.totalQ > 0 ? +(a.timeSec / a.totalQ).toFixed(0) : 0,
  }));
  const radar = subjects.map((s) => ({ topic: s.name.length > 12 ? s.name.slice(0, 11) + "…" : s.name, You: s.acc }));
  const weakest = subjects.filter((s) => s.band === "weak").map((s) => s.name);
  const first = attempts[0];
  const facts = perfFacts(attempts, subjects);
  const METRICS = {
    score: { label: t("sd_tr_score"), unit: "%", color: "#b8923a" },
    acc: { label: t("sd_tr_acc"), unit: "%", color: "#1f8a4c" },
    pct: { label: t("sd_tr_pct"), unit: "", color: "#c0603f" },
  };
  const M = METRICS[metric];
  // Two tests on the same day would share an x label (and collide on the
  // best-point marker), so a repeated date gets a counter suffix.
  const seen = {};
  const keyed = trend.map((p) => { seen[p.name] = (seen[p.name] || 0) + 1; return seen[p.name] > 1 ? { ...p, name: p.name + " (" + seen[p.name] + ")" } : p; });
  const shown = (range ? keyed.slice(-range) : keyed).filter((p) => p[metric] != null);
  const avgM = shown.length ? shown.reduce((x, p) => x + p[metric], 0) / shown.length : 0;
  const bestPt = shown.reduce((b, p) => (b == null || p[metric] > b[metric] ? p : b), null);

  const cmp = peer
    ? [{ name: "You", value: +derived.avgScore.toFixed(0), fill: "#b8923a" },
       { name: t("sd_batch_avg"), value: Math.round(peer.avgPct), fill: "#b0a080" },
       { name: t("sd_topper"), value: Math.round(peer.bestPct), fill: "#dca84a" }]
    : null;

  return (
    <div>
      <PerfHero facts={facts} derived={derived} onPlay={() => setStory(true)} />

      <div className="stats">
        <StatCard icon={<FileText size={20} />} color={{ bg: "#faf2dc", fg: "#b8923a" }} n={<AnimNum value={derived.n} />} label={t("sd_tests_taken")} />
        <StatCard icon={<Target size={20} />} color={{ bg: "#e8f6ee", fg: "#1f8a4c" }} n={<AnimNum value={derived.avgScore} suffix="%" />} label={t("sd_avg_score_s")}
                  sub={derived.lastDelta === null ? t("sd_best_n") + " " + derived.bestScore.toFixed(0) + "%" : (derived.lastDelta >= 0 ? "↑ " : "↓ ") + Math.abs(derived.lastDelta).toFixed(0) + "% " + t("sd_vs_last")}
                  subColor={derived.lastDelta !== null ? (derived.lastDelta >= 0 ? "#1f8a4c" : "#c0392b") : undefined} />
        <StatCard icon={<CheckCircle2 size={20} />} color={{ bg: "#f6ecd2", fg: "#7a1f1f" }} n={<AnimNum value={derived.avgAcc} suffix="%" />} label={t("sd_avg_acc")} />
        <StatCard icon={<Clock size={20} />} color={{ bg: "#fbeaea", fg: "#c0392b" }} n={fmtDuration(derived.totalTime)} label={t("sd_total_time")} />
      </div>

      <AttemptTimeline attempts={attempts} bestI={facts.bestI} onOpen={setAnalysis} />

      <div className="grid-tr mb">
        <div className="card card-pad">
          <div className="sec-head" style={{ marginBottom: 6 }}>
            <div><div className="eyebrow">{t("sd_trajectory")}</div><div className="panel-title">{t("sd_trend_time")}</div></div>
            <div className="seg-group">
              <div className="seg" role="tablist" aria-label={t("sd_tr_metric")}>
                {[["score", t("sd_tr_score")], ["acc", t("sd_tr_acc")], ["pct", t("sd_tr_pct")]].map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={metric === k} className={metric === k ? "on" : ""} onClick={() => setMetric(k)}>{l}</button>
                ))}
              </div>
              <div className="seg" role="tablist" aria-label={t("sd_tr_range")}>
                {[[5, "5"], [10, "10"], [0, t("sd_tr_all")]].map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={range === k} className={range === k ? "on" : ""} onClick={() => setRange(k)}>{l}</button>
                ))}
              </div>
            </div>
          </div>
          <p className="panel-note">{t("sd_every_attempt")}</p>
          {shown.length === 0 ? (
            <EmptyState compact icon={<TrendingUp size={24} />} title={t("sd_tr_nopct")} text={t("sd_tr_nopct_d")} />
          ) : (
            <div style={{ height: 290 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={shown} margin={{ top: 22, right: 34, left: -18, bottom: 0 }}>
                  <defs><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={M.color} stopOpacity={0.32} /><stop offset="100%" stopColor={M.color} stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} unit={M.unit} />
                  <Tooltip content={<TrendTip unit={M.unit} />} cursor={{ stroke: M.color, strokeDasharray: "4 4" }} />
                  <ReferenceLine y={avgM} stroke="var(--muted)" strokeDasharray="5 5"
                                 label={{ value: t("sd_tr_avg") + " " + avgM.toFixed(0) + M.unit, position: "insideBottomRight", fontSize: 11, fill: "var(--muted)" }} />
                  <Area key={metric + range} dataKey={metric} name={M.label} type="monotone" stroke={M.color} strokeWidth={2.8} fill="url(#g2)"
                        dot={{ r: 3.5, fill: "var(--card)", stroke: M.color, strokeWidth: 2 }} activeDot={{ r: 6 }} animationDuration={900} />
                  {bestPt && <ReferenceDot x={bestPt.name} y={bestPt[metric]} r={7} fill={M.color} stroke="#fff" strokeWidth={2.5}
                                           label={{ value: "★ " + bestPt[metric] + M.unit, position: "top", fontSize: 11, fontWeight: 800, fill: M.color }} />}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <AnswerDna facts={facts} />
      </div>

      <div className="grid2b mb">
        <div className="card card-pad">
          <div className="eyebrow">{t("sd_diagnosis")}</div>
          <div className="panel-title">{t("sd_subj_map")}</div>
          <p className="panel-note">{t("sd_subj_sub")}</p>
          {subjects.length < 3 ? (
            <EmptyState compact icon={<Target size={24} />} title={t("sd_not_enough")}
                        text={t("sd_radar_empty")} />
          ) : (
            <div style={{ height: 270 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radar} outerRadius="72%">
                  <PolarGrid stroke="#eae0c8" />
                  <PolarAngleAxis dataKey="topic" tick={{ fontSize: 10.5, fill: "var(--muted)" }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9, fill: "#cfc3a4" }} axisLine={false} />
                  <Radar dataKey="You" stroke="#b8923a" fill="#b8923a" fillOpacity={0.28} strokeWidth={2} />
                  <Tooltip formatter={(v) => [v + "%", "Accuracy"]} contentStyle={{ borderRadius: 10, border: "1px solid var(--line)", fontSize: 13 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card card-pad">
          <div className="eyebrow">{t("sd_benchmark")}</div>
          <div className="panel-title">{t("sd_vs")}</div>
          <p className="panel-note">
            {t(cmp ? "sd_avg_vs_all" : "sd_cmp_locked")}
          </p>
          {!cmp ? (
            <EmptyState compact icon={<Trophy size={24} />} title={t("sd_ahead")}
                        text={t("sd_ahead_d")} />
          ) : (
            <div style={{ height: 270 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cmp} margin={{ top: 16, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#bcae94" }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip cursor={{ fill: "rgba(20,150,180,.04)" }} formatter={(v) => [v + "%", "Score"]} contentStyle={{ borderRadius: 10, border: "1px solid var(--line)", fontSize: 13 }} />
                  <Bar dataKey="value" radius={[7, 7, 0, 0]} maxBarSize={64}>
                    {cmp.map((e, i) => <Cell key={i} fill={e.fill} />)}
                    <LabelList dataKey="value" position="top" formatter={(v) => v + "%"} style={{ fontSize: 12, fontWeight: 800, fill: "#4a3322" }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="grid2b mb">
        <div className="card card-pad">
          <div className="eyebrow">{t("sd_subjwise")}</div>
          <div className="panel-title">{t("sd_bands")}</div>
          <p className="panel-note" style={{ marginBottom: 18 }}>{t("sd_bands_sub")} {t("sd_tap_subject")}</p>
          {subjects.length === 0 ? (
            <EmptyState compact icon={<Layers size={24} />} title={t("sd_no_subj")} text={t("sd_appears_after_first")} />
          ) : subjects.map((s) => {
            const col = SEM[s.band], bg = s.band === "strong" ? "var(--grn-bg)" : s.band === "average" ? "var(--amb-bg)" : "var(--red-bg)";
            return (
              <div className="topic-row drill" key={s.name} onClick={() => setDrill(s.name)} title={t("sd_view_sol")} style={{ cursor: "pointer", animationDelay: subjects.indexOf(s) * 60 + "ms" }}>
                <span className="topic-name">{s.name}</span>
                <div className="topic-track"><div className="topic-fill" style={{ width: s.acc + "%", background: col }} /></div>
                <span className="topic-band" style={{ background: bg, color: col }}>{t("ex_band_" + s.band)}</span>
                <ChevronRight size={15} style={{ color: "var(--muted)", flex: "0 0 auto" }} />
              </div>
            );
          })}
        </div>

        <div className="card card-pad">
          <div className="eyebrow">{t("sd_timemgmt")}</div>
          <div className="panel-title">{t("sd_avg_time_q")}</div>
          <p className="panel-note">{t("sd_trend_down")}</p>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--line)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#bcae94" }} axisLine={false} tickLine={false} unit="s" />
                <Tooltip formatter={(v) => [v + "s", "Per question"]} contentStyle={{ borderRadius: 10, border: "1px solid var(--line)", fontSize: 13 }} />
                {trend.length > 0 && <ReferenceLine y={trend.reduce((x, p) => x + p.tpq, 0) / trend.length} stroke="var(--muted)" strokeDasharray="5 5" />}
                <Line dataKey="tpq" name="Time/Q" type="monotone" stroke="#c39d44" strokeWidth={2.5} dot={{ r: 3, fill: "#c39d44" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="eyebrow">{t("sd_action_plan")}</div>
        <div className="panel-title">{t("sd_focus_next")}</div>
        <p className="panel-note">{t("sd_plan_sub")}</p>
        <div className="sw-grid">
          <div className="sw-box w">
            <h4><Target size={15} style={{ color: SEM.weak }} />{t("sd_prio_subj")}</h4>
            <p style={{ margin: 0, fontSize: 13, color: "var(--ink)", lineHeight: 1.55 }}>
              {weakest.length === 0
                ? t("sd_no_weak")
                : <Pattern text={t("sd_weakest_d")} x={weakest.join(", ")} />}
            </p>
          </div>
          <div className="sw-box s">
            <h4><TrendingUp size={15} style={{ color: SEM.strong }} />{t("sd_momentum")}</h4>
            <p style={{ margin: 0, fontSize: 13, color: "var(--ink)", lineHeight: 1.55 }}>
              {attempts.length < 2
                ? <Pattern text={t("sd_one_point_d")} x={derived.bestScore.toFixed(0) + "%"} />
                : <Pattern text={t("sd_moved_d").replace("{p}", derived.bestPct != null ? t("sd_best_pct_is").replace("{p}", derived.bestPct) : "")}
                           x={first.scorePct.toFixed(0) + "%"} y={derived.bestScore.toFixed(0) + "%"} />}
            </p>
          </div>
        </div>
      </div>
      {drill && <SubjectDrilldown subject={drill} onClose={() => setDrill(null)} />}
      {story && <StoryMode facts={facts} derived={derived} name={(profile.name || "").split(" ")[0]} onClose={() => setStory(false)} onNext={() => go("tests")} />}
    </div>
  );
}

/* ============================================================
   VIEW: BATCHES
   ============================================================ */
function BatchesView({ go, onStart, toast }) {
  const { t, lang } = useLang();
  const { enrollments: allEnrollments, tests, attempts, access } = useData();
  // A cancelled or refunded row still carries whatever expires_at was written
  // at grant time, often a year out -- date math alone would show it as a
  // perfectly normal, non-expired batch. status==="active" is the same
  // definition the DB layer already uses to decide real access
  // (hasActiveEnrollment, myPlanCodes in lib/db.js).
  const enrollments = allEnrollments.filter((e) => e.status === "active");
  const now = new Date();
  const palette = ["#b8923a", "#7a1f1f", "#1a6b3c", "#a07c2a"];

  if (enrollments.length === 0) {
    return (
      <div className="card card-pad">
        <EmptyState
          icon={<GraduationCap size={26} />}
          title={t("sd_no_batch")}
          text={t("sd_batch_empty_sub")}
          action={<button className="btn btn-primary" style={{ width: "auto", display: "inline-flex" }} onClick={() => go("tests")}><FileText size={16} />{t("sd_see_avail")}</button>}
        />
      </div>
    );
  }

  const attemptedIds = new Set(attempts.map((a) => a.testId));
  const info = enrollments.map((e, i) => {
    // The bundle's own name and exam. The card used to print the plan code
    // ("prelims 2026") for the UPSC Prelims 2027 bundle, and "All exams".
    const name = e.plans?.name || e.batches?.name || (e.plan_code ? e.plan_code.replace(/-/g, " ") : t("sd_full_access"));
    const exam = e.plans?.exam_category ? e.plans.exam_category.toUpperCase()
      : e.batches?.courses?.exam_target || e.batches?.courses?.title || t("sd_all_exams");
    const validTill = e.expires_at || e.batches?.end_date || null;
    const daysLeft = validTill ? Math.ceil((new Date(validTill) - now) / 86400000) : null;
    const expired = daysLeft !== null && daysLeft < 0;
    const urgent = daysLeft !== null && !expired && daysLeft <= 7;
    // A bundle unlocks only its own tests (plan_tests), so progress counts
    // those. It used to count every published test of every exam.
    const own = e.plan_code ? access?.byPlan?.get(e.plan_code) : null;
    const scope = own ? tests.filter((x) => own.has(x.id)) : tests;
    const total = scope.length;
    const done = scope.filter((x) => attemptedIds.has(x.id)).length;
    const p = total > 0 ? (done / total) * 100 : 0;
    const next = scope.find((x) => !attemptedIds.has(x.id) && !x.isUpcoming);
    const startedAt = e.enrolled_at ? new Date(e.enrolled_at).getTime() : null;
    const timeP = startedAt && validTill ? Math.max(0, Math.min(100, ((now - startedAt) / (new Date(validTill) - startedAt)) * 100)) : null;
    return { e, i, name, exam, validTill, daysLeft, expired, urgent, total, done, p, next, timeP, color: palette[i % palette.length] };
  });
  const allDone = info.reduce((x, b) => x + b.done, 0);
  const allTotal = info.reduce((x, b) => x + b.total, 0);
  const soonest = info.filter((b) => b.daysLeft != null && !b.expired).sort((a, b) => a.daysLeft - b.daysLeft)[0] || null;
  const R = 30, C = 2 * Math.PI * R;

  return (
    <div>
      <div className="ts-hero">
        <span className="hero-embers" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span>
        <div className="ts-hero-in bt-hero-in">
          <div>
            <div className="ts-eb"><GraduationCap size={14} />{t("sd_bt_eb")}</div>
            <div className="ts-h">{t(info.length === 1 ? "sd_bt_h1" : "sd_bt_h").replace("{n}", info.length)}</div>
            <div className="ts-sub">
              <span><CheckCircle2 size={14} />{t("sd_bt_done").replace("{d}", allDone).replace("{n}", allTotal)}</span>
              {soonest && <span><Calendar size={14} />{t("sd_bt_soonest").replace("{n}", soonest.daysLeft)}</span>}
            </div>
          </div>
          <div className="bt-kpis">
            <div><b><AnimNum value={allTotal ? (allDone / allTotal) * 100 : 0} suffix="%" /></b><span>{t("sd_bt_k_prog")}</span></div>
            <div><b><AnimNum value={allTotal - allDone} /></b><span>{t("sd_bt_k_left")}</span></div>
          </div>
        </div>
      </div>

      <div className="bt-grid">
        {info.map((b) => (
          <div className={"bt-card" + (b.expired ? " expired" : "")} key={b.e.id} style={{ animationDelay: b.i * 80 + "ms" }}>
            <div className="bt-cover" style={{ background: b.expired ? "linear-gradient(135deg,#a89a88,#7d7264)" : `linear-gradient(135deg,${b.color},#3a0d0d)` }}>
              <span className="bt-exam">{b.exam}</span>
              {b.expired ? <span className="batch-tag expired">{t("sd_expired")}</span>
                : b.urgent ? <span className="batch-tag urgent">{t("sd_days_left").replace("{n}", b.daysLeft)}</span>
                : b.daysLeft != null ? <span className="bt-days"><Clock size={12} />{t("sd_days_left").replace("{n}", b.daysLeft)}</span> : <span className="bt-days">∞ {t("sd_lifetime_l")}</span>}
              <div className="bt-name">{b.name}</div>
              <GraduationCap size={70} strokeWidth={1.2} className="bt-big" aria-hidden="true" />
            </div>
            <div className="bt-body">
              <div className="bt-prog">
                <div className="bt-ring">
                  <svg viewBox="0 0 72 72" aria-hidden="true">
                    <circle cx="36" cy="36" r={R} fill="none" stroke="var(--line)" strokeWidth="7" />
                    <circle cx="36" cy="36" r={R} fill="none" stroke={b.expired ? "#b0a596" : b.color} strokeWidth="7" strokeLinecap="round"
                            strokeDasharray={`${(C * b.p) / 100} ${C}`} transform="rotate(-90 36 36)" className="bt-arc" />
                  </svg>
                  <b>{b.p.toFixed(0)}%</b>
                </div>
                <div className="bt-prog-t">
                  <b>{t("sd_tests_done").replace("{a}", b.done).replace("{b}", b.total)}</b>
                  {/* fmtLongDate, not fmtDate -- a batch commonly runs a full
                      year, and the year-less form would print the same "20 Aug"
                      for both the grant date and a same-day-next-year expiry. */}
                  <span>{b.validTill ? t("sd_valid_till_l").replace("{d}", fmtLongDate(b.validTill)) : t("sd_lifetime_l")}</span>
                  {b.timeP != null && !b.expired && (
                    <span className="bt-time" title={t("sd_bt_time")}><i style={{ width: b.timeP + "%" }} /></span>
                  )}
                </div>
              </div>
              {b.next && !b.expired && (
                <div className="bt-next"><Zap size={13} /><span>{t("sd_bt_next")}</span><b>{shortTestTitle(titleIn(lang, b.next))}</b></div>
              )}
              {b.expired ? (
                <button className="btn btn-locked" onClick={() => toast(t("sd_renew_msg"))}><Lock size={16} />{t("sd_renew")}</button>
              ) : b.next ? (
                <button className="btn btn-primary" onClick={() => onStart(b.next.id)}><Play size={16} />{t("sd_continue")}</button>
              ) : (
                <button className="btn btn-ghost" onClick={() => go("performance")}><BarChart3 size={16} />{t("sd_all_done")}</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   VIEW: STUDY MATERIAL
   ============================================================ */
/* Which materials this student has opened, and when. Per browser, in
   localStorage — enough for "recently opened" and an explored count. */
const MAT_KEY = "jn_mat_opened";
function useOpenedMaterials() {
  const [map, setMap] = useState(() => { try { return JSON.parse(localStorage.getItem(MAT_KEY) || "{}"); } catch { return {}; } });
  const mark = (id) => setMap((m) => {
    const n = { ...m, [id]: Date.now() };
    try { localStorage.setItem(MAT_KEY, JSON.stringify(n)); } catch { /* private mode */ }
    return n;
  });
  return [map, mark];
}

const MAT_TYPES = {
  pdf: { ic: FileText, bg: "linear-gradient(135deg,#c0392b,#7a1f1f)", soft: "#fbeaea", fg: "#c0392b" },
  note: { ic: BookOpen, bg: "linear-gradient(135deg,#dca84a,#a8761e)", soft: "#faf2dc", fg: "#b8923a" },
  video: { ic: Play, bg: "linear-gradient(135deg,#5b1414,#2e0a0a)", soft: "#f6ecd2", fg: "#7a1f1f" },
  link: { ic: Link2, bg: "linear-gradient(135deg,#2f7d5b,#1f4d3a)", soft: "#e8f6ee", fg: "#1f8a4c" },
};

function MatCard({ m, opened, focus, onOpen, i }) {
  const { t } = useLang();
  const ty = MAT_TYPES[m.type] || MAT_TYPES.note;
  const Ic = ty.ic;
  const isNew = m.createdAt && Date.now() - new Date(m.createdAt).getTime() < 14 * 86400000;
  return (
    <div className={"mc" + (opened ? " seen" : "")} style={{ animationDelay: Math.min(i, 12) * 45 + "ms" }}>
      <div className="mc-cover" style={{ background: ty.bg }}>
        <span className="mc-type"><Ic size={13} />{t("sd_type_" + m.type)}</span>
        <span className="mc-big" aria-hidden="true"><Ic size={54} strokeWidth={1.4} /></span>
        <span className="mc-flags">
          {isNew && <span className="mc-flag new">{t("sd_mt_new")}</span>}
          {focus && <span className="mc-flag focus"><Target size={11} />{t("sd_mt_focus")}</span>}
        </span>
      </div>
      <div className="mc-body">
        {m.subject && <span className="mc-subj" style={{ background: ty.soft, color: ty.fg }}>{m.subject}</span>}
        <div className="mc-t">{m.title}</div>
        {m.description && <div className="mc-d">{m.description}</div>}
        <div className="mc-foot">
          <span className={"mc-acc" + (m.isFree ? " free" : "")}>{m.isFree ? t("sd_free") : t("sd_mt_plan")}</span>
          {opened && <span className="mc-seen"><Check size={12} />{t("sd_mt_opened")}</span>}
          <button className="mc-open" onClick={() => onOpen(m)}>
            {m.type === "video" ? <Play size={14} /> : m.type === "link" ? <Link2 size={14} /> : <Eye size={14} />}
            {m.type === "video" ? t("sd_mt_watch") : t("sd_open")}
          </button>
        </div>
      </div>
    </div>
  );
}

function MaterialsView({ toast }) {
  const { t } = useLang();
  /* The filter tabs bind each type to a variable called t, shadowing the
     translate function; tr is the same function under a name they cannot hide. */
  const tr = t;
  const { materials, subjects } = useData();
  const [f, setF] = useState("all");
  const [subj, setSubj] = useState("all");
  const [q, setQ] = useState("");
  const [opened, markOpened] = useOpenedMaterials();
  const types = ["all", "pdf", "note", "video", "link"];
  const countOf = (ty) => (ty === "all" ? materials.length : materials.filter((m) => m.type === ty).length);

  // The student's weakest subjects (from their tests) — materials on these
  // get a "Your focus" flag and the hero suggests one of them.
  const weakNames = new Set([...subjects].slice(-3).filter((s) => s.acc < 70).map((s) => s.name.toLowerCase()));
  const isFocus = (m) => !!m.subject && weakNames.has(m.subject.toLowerCase());
  const subjList = [...new Set(materials.map((m) => m.subject).filter(Boolean))].sort((a, b) => a.localeCompare(b));

  const needle = q.trim().toLowerCase();
  const filtered = materials.filter((m) =>
    (f === "all" || m.type === f)
    && (subj === "all" || m.subject === subj)
    && (!needle || m.title.toLowerCase().includes(needle) || (m.subject || "").toLowerCase().includes(needle)));
  const recent = materials.filter((m) => opened[m.id]).sort((a, b) => opened[b.id] - opened[a.id]).slice(0, 6);
  const seenN = materials.filter((m) => opened[m.id]).length;
  const pick = materials.find((m) => isFocus(m) && !opened[m.id]) || materials.find((m) => !opened[m.id]) || null;
  const pct = materials.length ? Math.round((seenN / materials.length) * 100) : 0;
  const shown = useCountUp(pct, 1200);
  const R = 40, C = 2 * Math.PI * R;

  const openItem = (m) => {
    if (!m.url) { toast(t("sd_no_file_yet")); return; }
    markOpened(m.id);
    // Row-level security already decides what a student can see; anything that
    // reaches this list is genuinely theirs to open.
    window.open(m.url, "_blank", "noopener,noreferrer");
  };

  if (materials.length === 0) {
    return (
      <div className="card card-pad">
        <EmptyState icon={<FolderOpen size={26} />} title={t("sd_no_mat")} text={t("sd_mat_empty_sub")} />
      </div>
    );
  }

  return (
    <div className="mt">
      {/* ---------- Library hero ---------- */}
      <div className="mt-hero">
        <span className="hero-embers" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span>
        <span className="mt-shelf" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} />)}</span>
        <div className="mt-hero-in">
          <div className="mt-hl">
            <div className="ts-eb"><BookOpen size={14} />{tr("sd_mt_eb")}</div>
            <div className="ts-h">{tr("sd_mt_h").replace("{n}", materials.length)}</div>
            <div className="mt-explored">
              <div className="ts-ring mt-ring">
                <svg viewBox="0 0 92 92" aria-hidden="true">
                  <circle cx="46" cy="46" r={R} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="8" />
                  <circle cx="46" cy="46" r={R} fill="none" stroke="url(#mtRing)" strokeWidth="8" strokeLinecap="round"
                          strokeDasharray={`${(C * shown) / 100} ${C}`} transform="rotate(-90 46 46)" />
                  <defs><linearGradient id="mtRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffe3a3" /><stop offset="100%" stopColor="#f0a83a" /></linearGradient></defs>
                </svg>
                <b>{Math.round(shown)}%</b>
              </div>
              <div className="ts-ring-l">
                <b>{tr("sd_mt_explored")}</b>
                <span>{tr("sd_mt_explored_d").replace("{d}", seenN).replace("{n}", materials.length)}</span>
              </div>
            </div>
            <div className="mt-tiles">
              {["pdf", "note", "video", "link"].filter((ty) => countOf(ty) > 0).map((ty) => {
                const Ic = MAT_TYPES[ty].ic;
                return (
                  <button key={ty} className={"mt-tile" + (f === ty ? " on" : "")} onClick={() => setF(f === ty ? "all" : ty)}>
                    <Ic size={16} /><b><AnimNum value={countOf(ty)} /></b><span>{tr("sd_type_" + ty)}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="ts-next mt-pick">
            {pick ? (
              <>
                <div className="ts-next-eb"><Sparkles size={13} />{tr(isFocus(pick) ? "sd_mt_pick_focus" : "sd_mt_pick")}</div>
                <div className="ts-next-s">{pick.subject || tr("sd_type_" + pick.type)}</div>
                <div className="ts-next-t">{pick.title}</div>
                <div className="ts-next-m">
                  <span>{React.createElement((MAT_TYPES[pick.type] || MAT_TYPES.note).ic, { size: 13 })}{tr("sd_type_" + pick.type)}</span>
                  {pick.isFree && <span className="free">{tr("sd_free")}</span>}
                </div>
                {isFocus(pick) && <div className="mt-why">{tr("sd_mt_pick_why").replace("{s}", pick.subject)}</div>}
                <button className="ts-go" onClick={() => openItem(pick)}><span className="ts-go-ic">{pick.type === "video" ? <Play size={15} /> : <Eye size={15} />}</span>{pick.type === "video" ? tr("sd_mt_watch") : tr("sd_mt_read")}</button>
              </>
            ) : (
              <div className="ts-next-done">
                <CheckCircle2 size={34} />
                <b>{tr("sd_mt_all_seen")}</b>
                <span>{tr("sd_mt_all_seen_d")}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---------- Recently opened ---------- */}
      {recent.length > 0 && (
        <div className="mt-recent">
          <div className="mt-sec"><Clock size={15} />{tr("sd_mt_recent")}</div>
          <div className="mt-recent-row">
            {recent.map((m) => {
              const ty = MAT_TYPES[m.type] || MAT_TYPES.note;
              const Ic = ty.ic;
              return (
                <button key={m.id} className="mt-rc" onClick={() => openItem(m)}>
                  <span className="mt-rc-ic" style={{ background: ty.bg }}><Ic size={16} /></span>
                  <span className="mt-rc-t">{m.title}</span>
                  <ChevronRight size={15} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------- Controls ---------- */}
      <div className="ts-bar">
        <div className="ts-tabs" role="tablist">
          {types.filter((ty) => ty === "all" || countOf(ty) > 0).map((ty) => (
            <button key={ty} role="tab" aria-selected={f === ty} className={f === ty ? "on" : ""} onClick={() => setF(ty)}>
              {ty === "all" ? tr("sd_mat_all") : tr("sd_type_" + ty)}<span className="ts-n">{countOf(ty)}</span>
            </button>
          ))}
        </div>
        <div className="lb-search ts-search"><Search size={15} /><input placeholder={t("sd_search_mat")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      {subjList.length > 1 && (
        <div className="ts-chips mt-subjs">
          <button className={"ts-chip" + (subj === "all" ? " on" : "")} onClick={() => setSubj("all")}>{tr("sd_mt_all_subj")}</button>
          {subjList.map((s) => (
            <button key={s} className={"ts-chip" + (subj === s ? " on" : "") + (weakNames.has(s.toLowerCase()) ? " weak" : "")} onClick={() => setSubj(subj === s ? "all" : s)}>
              {weakNames.has(s.toLowerCase()) && <Target size={12} />}{s}
            </button>
          ))}
        </div>
      )}

      {/* ---------- Shelf ---------- */}
      {filtered.length === 0 ? (
        <div className="card card-pad ts-empty">
          <Search size={26} />
          {q ? t("sd_no_mat_q").replace("{q}", q) : f !== "all" ? t("sd_no_mat_f").replace("{f}", t("sd_type_" + f)) : tr("sd_mt_none")}
        </div>
      ) : (
        <div className="mc-grid">
          {filtered.map((m, i) => <MatCard key={m.id} m={m} i={i} opened={!!opened[m.id]} focus={isFocus(m)} onOpen={openItem} />)}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   VIEW: LEADERBOARD
   ============================================================ */
function LbAvatar({ r, size }) {
  return r.avatar_url
    ? <span className="lb-av" style={{ width: size, height: size, backgroundImage: `url(${r.avatar_url})`, backgroundSize: "cover", backgroundPosition: "center" }} />
    : <span className="lb-av" style={{ width: size, height: size, background: r.you ? "#dca84a" : "#b8923a", fontSize: size > 40 ? 18 : 13 }}>
        {r.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
      </span>;
}

function LeaderboardView({ toast }) {
  const { t } = useLang();
  const { profile, leaderboard, derived } = useData();
  const [q, setQ] = useState("");
  const colors = ["#dca84a", "#b0a080", "#b8923a"];

  // Live rows come from leaderboard_board(): is_me + row_key, no user ids.
  // Dev fixtures still carry student_id, hence the fallbacks.
  const rows = leaderboard.map((r) => ({ ...r, key: r.row_key ?? r.student_id, you: r.is_me ?? r.student_id === profile.id }));
  const total = Number(rows[0]?.total) || rows.length;
  const me = rows.find((r) => r.you);
  const needle = q.trim().toLowerCase();
  const filtered = needle ? rows.filter((r) => r.name.toLowerCase().includes(needle)) : rows;

  const share = async () => {
    if (!me) return;
    const text = `I'm ranked #${me.rank} of ${total} on JUNOONIAS, preparing for ${profile.target}. 🪔`;
    try {
      if (navigator.share) await navigator.share({ text, title: "My JUNOONIAS rank" });
      else { await navigator.clipboard.writeText(text); toast(t("sd_rank_copied")); }
    } catch { /* the user dismissed the share sheet */ }
  };

  if (rows.length === 0) {
    return (
      <div className="card card-pad">
        <EmptyState icon={<Trophy size={26} />} title={t("sd_board_empty")}
                    text={t("sd_leaderboard_empty")} />
      </div>
    );
  }

  const above = me && me.rank > 1 ? rows.find((r) => r.rank === me.rank - 1) : null;
  const gap = above ? Math.max(0, Number(above.avg_pct) - Number(me.avg_pct)) : 0;
  const topPct = me ? Math.max(1, Math.round((me.rank / total) * 100)) : null;
  const top3 = [2, 1, 3].map((k) => rows.find((r) => r.rank === k)).filter(Boolean);
  const showPodium = !needle && top3.length === 3;
  const list = showPodium && rows.length > 3 ? filtered.filter((r) => r.rank > 3) : filtered;
  const maxPct = Math.max(1, ...rows.map((r) => Number(r.avg_pct) || 0));

  return (
    <div>
      {/* ---------- Your standing ---------- */}
      <div className="ts-hero">
        <span className="hero-embers" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span>
        <div className="ts-hero-in">
          <div>
            <div className="ts-eb"><Trophy size={14} />{t("sd_lb_eb")}</div>
            {me ? (
              <>
                <div className="lb-big"><span>#</span><AnimNum value={me.rank} /><small>/ {total}</small></div>
                <div className="ts-h lb-h">{t(me.rank <= 3 ? "sd_podium" : me.rank <= 10 ? "sd_top10" : "sd_keep_climb")}</div>
                <div className="ts-sub">
                  <span><Users size={14} />{t("sd_lb_top").replace("{p}", topPct)}</span>
                  <span><Target size={14} />{t("sd_lb_avg").replace("{a}", Number(me.avg_pct).toFixed(0))}</span>
                  <span><FileText size={14} />{t("sd_lb_tests").replace("{n}", me.tests_taken)}</span>
                </div>
                <button className="ts-dice" onClick={share}><Share2 size={14} />{t("sd_share_rank")}</button>
              </>
            ) : (
              <>
                <div className="ts-h">{t("sd_lb_h_none")}</div>
                <div className="ts-sub"><span>{t("sd_not_on_board")} {derived.n > 0 ? t("sd_first_scoring") : ""}</span></div>
              </>
            )}
          </div>
          <div className="ts-next">
            {me && above ? (
              <>
                <div className="ts-next-eb"><TrendingUp size={13} />{t("sd_lb_next")}</div>
                <div className="lb-chase">
                  <LbAvatar r={me} size={44} />
                  <div className="lb-chase-bar"><i style={{ width: Math.min(100, (Number(me.avg_pct) / Math.max(1, Number(above.avg_pct))) * 100) + "%" }} /></div>
                  <LbAvatar r={above} size={44} />
                </div>
                <div className="ts-next-t">{t("sd_lb_gap").replace("{g}", gap.toFixed(1)).replace("{r}", above.rank)}</div>
                <div className="ts-next-s">{t("sd_lb_gap_d").replace("{n}", above.name.split(" ")[0])}</div>
              </>
            ) : me ? (
              <div className="ts-next-done">
                <Trophy size={34} />
                <b>{t("sd_lb_crown")}</b>
                <span>{t("sd_lb_crown_d")}</span>
              </div>
            ) : (
              <div className="ts-next-done">
                <Medal size={34} />
                <b>{t("sd_lb_join")}</b>
                <span>{t("sd_lb_join_d")}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---------- Podium ---------- */}
      {showPodium && (
        <div className="pod">
          {top3.map((r) => (
            <div key={r.key} className={"pod-col p" + r.rank + (r.you ? " you" : "")}>
              {r.rank === 1 && <span className="pod-crown" aria-hidden="true">👑</span>}
              <div className="pod-av"><LbAvatar r={r} size={r.rank === 1 ? 64 : 52} /><Medal size={18} className="pod-medal" style={{ color: colors[r.rank - 1] }} /></div>
              <div className="pod-name">{r.name}{r.you && <span className="lb-you-tag">{t("sd_lb_you")}</span>}</div>
              <div className="pod-pct"><AnimNum value={Number(r.avg_pct)} suffix="%" /></div>
              <div className="pod-block"><b>{r.rank}</b></div>
            </div>
          ))}
        </div>
      )}

      {/* ---------- Table ---------- */}
      <div className="card">
        <div className="sec-head" style={{ padding: "18px 20px 0" }}>
          <div><h2>{t("sd_top_perf")}</h2><div className="note">{t("sd_ranked_by")}</div></div>
          <div className="lb-search"><Search size={15} /><input placeholder={t("sd_find_asp")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        </div>
        <div style={{ marginTop: 14 }}>
          {list.length === 0 && <div style={{ padding: "30px 20px", textAlign: "center", color: "var(--muted)", fontSize: 13.5 }}>{needle ? t("sd_lb_nomatch").replace("{q}", q) : t("sd_lb_only3")}</div>}
          {list.map((r, i) => {
            const podium = !needle && r.rank <= 3;
            return (
              <div className={"lb-row lr" + (r.you ? " me" : "") + (podium ? " top3" : "")} key={r.key} style={{ animationDelay: Math.min(i, 15) * 40 + "ms" }}>
                <div className="lb-pos" style={{ color: podium ? colors[r.rank - 1] : "var(--muted)" }}>
                  {podium ? <Medal size={18} style={{ color: colors[r.rank - 1] }} /> : r.rank}
                </div>
                <LbAvatar r={r} size={38} />
                <div className="lb-name">
                  {r.name}{r.you && <span className="lb-you-tag">{t("sd_lb_you")}</span>}
                  <div style={{ fontSize: 11.5, color: "var(--muted)", fontWeight: 500 }}>{t("sd_tests_acc").replace("{n}", r.tests_taken).replace("{a}", Number(r.avg_accuracy ?? 0).toFixed(0))}</div>
                </div>
                <div className="lb-meter"><i style={{ width: (Number(r.avg_pct) / maxPct) * 100 + "%", animationDelay: Math.min(i, 15) * 40 + "ms" }} /></div>
                <div className="lb-score">{Number(r.avg_pct).toFixed(0)}%</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   VIEW: PROFILE
   ============================================================ */
function ProfileView({ toast }) {
  const { t } = useLang();
  const { profile, setProfile, derived } = useData();
  const [form, setForm] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [avatarErr, setAvatarErr] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileRef = useRef(null);

  const achievements = achievementsFor(derived);
  const earned = achievements.filter((a) => a.earned).length;
  const notif = form.prefs?.notif || { email: true, sms: false, whatsapp: true };

  /* Every profile change is written to the database, not just to this tab. */
  const persist = async (patch, successMsg) => {
    const next = { ...form, ...patch };
    setForm(next);
    setProfile(next);
    try {
      await DB.updateProfile(profile.id, {
        full_name: next.name,
        target_exam: next.target,
        target_date: next.targetDate || null,
        city: next.city || null,
        avatar_url: next.avatarUrl || null,
        prefs: next.prefs || {},
      });
      if (successMsg) toast(successMsg);
      return true;
    } catch (e) {
      console.error(e);
      toast(t("sd_pf_savefail"));
      return false;
    }
  };

  const save = async () => {
    if (!form.name?.trim()) { toast(t("sd_pf_needname")); return; }
    setSaving(true);
    await persist({}, t("sd_pf_saved"));
    setSaving(false);
  };

  const toggleNotif = (key) => {
    const nextNotif = { ...notif, [key]: !notif[key] };
    persist({ prefs: { ...(form.prefs || {}), notif: nextNotif } });
  };

  /* The photo goes to storage and only its URL is stored on the profile row.
     It used to be inlined as a base-64 data URL, which meant every profile read
     dragged the whole image along with it. */
  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // let the same file be picked again after an error
    if (!file) return;
    setAvatarErr("");
    setUploadingPhoto(true);
    try {
      const url = await DB.uploadAvatar(profile.id, file);
      await persist({ avatarUrl: url }, t("sd_pf_photodone"));
    } catch (ex) {
      console.error(ex);
      setAvatarErr(ex?.message || t("sd_pf_photofail"));
    }
    setUploadingPhoto(false);
  };

  const lvl = levelOf(derived, earned);
  const lvShown = useCountUp(lvl.prog * 100, 1200);
  const nextBadge = achievements.filter((a) => !a.earned).sort((a, b) => b.prog - a.prog)[0] || null;
  const days = form.targetDate ? daysUntil(form.targetDate) : null;
  const journey = (() => {
    if (!form.memberSince || !form.targetDate) return null;
    const a = new Date(form.memberSince).getTime(), b = new Date(form.targetDate).getTime(), now = Date.now();
    if (!(b > a)) return null;
    return Math.max(0, Math.min(100, Math.round(((now - a) / (b - a)) * 100)));
  })();
  const dirty = ["name", "target", "targetDate", "city"].some((k) => (form[k] || "") !== (profile[k] || ""));
  const focusField = (id) => { const el = document.getElementById(id); el?.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => el?.focus(), 350); };
  const checks = [
    { k: "photo", ok: !!form.avatarUrl, label: t("sd_pf_ck_photo"), go: () => fileRef.current?.click() },
    { k: "date", ok: !!profile.targetDate, label: t("sd_pf_ck_date"), go: () => focusField("pf-date") },
    { k: "city", ok: !!profile.city, label: t("sd_pf_ck_city"), go: () => focusField("pf-city") },
    { k: "test", ok: derived.n > 0, label: t("sd_pf_ck_test"), go: null },
    { k: "notif", ok: Object.values(notif).some(Boolean), label: t("sd_pf_ck_notif"), go: () => document.getElementById("pf-notif")?.scrollIntoView({ behavior: "smooth", block: "center" }) },
  ];
  const strength = Math.round(((checks.filter((c) => c.ok).length + 1) / (checks.length + 1)) * 100);
  const R = 62, C = 2 * Math.PI * R;

  return (
    <div className="pf">
      {/* ---- Aspirant card ---- */}
      <div className="pf-hero mb">
        <span className="hero-embers" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span>
        <div className="pf-hero-in">
          <div className="pf-av-col">
            <div className="pf-av-ring">
              <svg viewBox="0 0 140 140" aria-hidden="true">
                <circle cx="70" cy="70" r={R} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="7" />
                <circle cx="70" cy="70" r={R} fill="none" stroke="url(#pfRing)" strokeWidth="7" strokeLinecap="round"
                        strokeDasharray={`${(C * lvShown) / 100} ${C}`} transform="rotate(-90 70 70)" />
                <defs><linearGradient id="pfRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffe3a3" /><stop offset="100%" stopColor="#f0a83a" /></linearGradient></defs>
              </svg>
              <div className="pf-av" style={form.avatarUrl ? { backgroundImage: `url(${form.avatarUrl})` } : undefined}>
                {!form.avatarUrl && initials(form.name)}
              </div>
              <button className="prof-av-edit pf-cam" onClick={() => fileRef.current?.click()} disabled={uploadingPhoto}
                      title={t("sd_pf_photo")} aria-label={t("sd_pf_photo")}><Camera size={15} /></button>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onPhoto} />
              <span className="pf-lv">{t("sd_pf_lv")} {lvl.lv}</span>
            </div>
          </div>

          <div className="pf-id">
            <div className="pf-rank-t"><Sparkles size={13} />{t("sd_pf_lvname_" + lvl.lv)}</div>
            <div className="pf-name">{form.name}</div>
            <div className="pf-meta">{profile.target}{form.memberSince ? " · " + t("sd_pf_member").replace("{d}", fmtLongDate(form.memberSince)) : ""}</div>
            {uploadingPhoto && <div className="pf-note">{t("sd_pf_photoup")}</div>}
            {avatarErr && <div className="pf-note err">{avatarErr}</div>}
            {form.avatarUrl && <button className="pf-rm" onClick={() => persist({ avatarUrl: null }, t("sd_pf_photormd"))}>{t("sd_pf_photorm")}</button>}
            <div className="pf-xp">
              <div className="pf-xp-top"><b><AnimNum value={lvl.xp} /> XP</b>
                <span>{lvl.ceil ? t("sd_pf_xp_next").replace("{n}", lvl.ceil - lvl.xp).replace("{l}", lvl.lv + 1) : t("sd_pf_xp_max")}</span></div>
              <div className="pf-xp-bar"><div style={{ width: lvShown + "%" }} /></div>
              <div className="pf-xp-how">{t("sd_pf_xp_how")}</div>
            </div>
            <div className="pf-chips">
              <span className="pf-chip"><Trophy size={13} />{earned}/{achievements.length} {t("sd_pf_badges")}</span>
              <span className="pf-chip"><Flame size={13} />{derived.streak} {t("sd_pf_streak")}</span>
              {derived.bestRank != null && <span className="pf-chip"><Medal size={13} />{t("sd_pf_bestrank")} #{derived.bestRank}</span>}
            </div>
          </div>

          {days != null && (
            <div className="pf-cd">
              <div className="pf-cd-n"><AnimNum value={Math.max(0, days)} /></div>
              <div className="pf-cd-l">{t("sd_days_target")}</div>
              {journey != null && (
                <>
                  <div className="pf-cd-bar"><div style={{ width: journey + "%" }} /></div>
                  <div className="pf-cd-j">{t("sd_pf_journey").replace("{n}", journey)}</div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ---- Journey stats ---- */}
      <div className="pf-stats mb">
        {[
          { ic: <FileText size={18} />, c: "#b8923a", n: <AnimNum value={derived.n} />, l: t("sd_pf_s_tests") },
          { ic: <Clock size={18} />, c: "#7a1f1f", n: <AnimNum value={derived.totalTime / 3600} decimals={derived.totalTime < 36000 ? 1 : 0} suffix="h" />, l: t("sd_pf_s_hours") },
          { ic: <Target size={18} />, c: "#1f8a4c", n: <AnimNum value={derived.avgAcc} suffix="%" />, l: t("sd_pf_s_acc") },
          { ic: <Calendar size={18} />, c: "#c0392b", n: <AnimNum value={derived.activeDays} />, l: t("sd_pf_s_days") },
        ].map((x, i) => (
          <div className="pf-stat" key={i} style={{ "--c": x.c, animationDelay: i * 70 + "ms" }}>
            <span className="pf-stat-ic">{x.ic}</span>
            <div><div className="pf-stat-n">{x.n}</div><div className="pf-stat-l">{x.l}</div></div>
          </div>
        ))}
      </div>

      <div className="grid2b mb">
        <div className="card card-pad">
          <div className="sec-head" style={{ marginBottom: 14 }}>
            <div><div className="eyebrow">{t("sd_pf_settings")}</div><div className="panel-title">{t("sd_pf_details")}</div></div>
            {dirty && <span className="pf-dirty">{t("sd_pf_unsaved")}</span>}
          </div>
          <div className="field"><label htmlFor="pf-name">{t("sd_pf_name")}</label>
            <input id="pf-name" className="inp" value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="field"><label htmlFor="pf-target">{t("sd_pf_target")}</label>
            <input id="pf-target" className="inp" value={form.target || ""} onChange={(e) => setForm({ ...form, target: e.target.value })} placeholder="UPSC Prelims 2026" /></div>
          <div className="pf-row2">
            <div className="field"><label htmlFor="pf-date">{t("sd_pf_tdate")}</label>
              <input id="pf-date" className="inp" type="date" value={form.targetDate || ""} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} /></div>
            <div className="field"><label htmlFor="pf-city">{t("sd_pf_city")}</label>
              <input id="pf-city" className="inp" value={form.city || ""} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Patna" /></div>
          </div>
          <div className="field"><label>{t("sd_pf_email")}</label>
            <input className="inp" value={form.email || ""} disabled style={{ opacity: .65, cursor: "not-allowed" }} />
            <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 5 }}>{t("sd_pf_emailnote")}</div></div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className={"btn btn-primary" + (dirty ? " pf-save-hot" : "")} style={{ width: "auto" }} onClick={save} disabled={saving || !dirty}>
              <Save size={16} />{saving ? t("sd_pf_saving") : t("sd_pf_save")}
            </button>
            {dirty && <button className="btn btn-ghost" style={{ width: "auto" }} onClick={() => setForm({ ...form, name: profile.name, target: profile.target, targetDate: profile.targetDate, city: profile.city })}>{t("sd_pf_discard")}</button>}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="card card-pad">
            <div className="eyebrow">{t("sd_pf_str_eyebrow")}</div>
            <div className="panel-title" style={{ marginBottom: 12 }}>{t("sd_pf_str_title")}</div>
            <div className="pf-str">
              <div className="pf-str-ring" style={{ "--p": strength }}><b>{strength}%</b></div>
              <div className="pf-checks">
                {checks.map((c) => (
                  <button key={c.k} className={"pf-ck" + (c.ok ? " ok" : "")} onClick={c.ok || !c.go ? undefined : c.go} disabled={c.ok || !c.go}>
                    <span className="pf-ck-ic">{c.ok ? <Check size={12} /> : null}</span>{c.label}
                    {!c.ok && c.go && <ChevronRight size={13} className="pf-ck-go" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card card-pad" id="pf-notif">
            <div className="eyebrow">{t("sd_pf_notif")}</div>
            <div className="panel-title" style={{ marginBottom: 8 }}>{t("sd_pf_reminders")}</div>
            {[["email", "Email", t("sd_pf_n_email")],
              ["sms", "SMS", t("sd_pf_n_sms")],
              ["whatsapp", "WhatsApp", t("sd_pf_n_wa")]].map(([key, label, desc]) => (
              <div className="toggle-row" key={key}>
                <div><div style={{ fontWeight: 700, fontSize: 14 }}>{label}</div><div style={{ fontSize: 12.5, color: "var(--muted)" }}>{desc}</div></div>
                <button className={"switch" + (notif[key] ? " on" : "")} onClick={() => toggleNotif(key)}
                        role="switch" aria-checked={!!notif[key]} aria-label={label + " notifications"} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card card-pad mb">
        <div className="sec-head"><div><div className="eyebrow">{t("sd_ach_eyebrow")}</div><div className="panel-title">{t("sd_ach_h")}</div></div>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--gold-2)" }}>{t("sd_ach_count").replace("{a}", earned).replace("{b}", achievements.length)}</span></div>
        {nextBadge && (
          <div className="pf-next">
            <span className="pf-next-ic">{React.createElement(nextBadge.icon, { size: 20 })}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="pf-next-h">{t("sd_pf_next_badge")} <b>{t(nextBadge.tKey)}</b></div>
              <div className="pf-next-d">{t(nextBadge.dKey)} · {nextBadge.label}</div>
              <div className="ach-bar"><div style={{ width: Math.round(nextBadge.prog * 100) + "%" }} /></div>
            </div>
          </div>
        )}
        <div className="ach-grid">
          {achievements.map((a, i) => {
            const Icon = a.icon;
            return (
              <div className={"ach " + (a.earned ? "earned" : "locked")} key={a.key} style={{ animationDelay: i * 45 + "ms" }}>
                <div className="ach-ic" style={{ background: a.earned ? "linear-gradient(135deg,#ecca88,#dca84a)" : "var(--hair)", color: a.earned ? "#ffffff" : "#bcae94" }}>
                  {a.earned ? <Icon size={24} /> : <Lock size={22} />}
                </div>
                <div className="ach-t">{t(a.tKey)}</div>
                <div className="ach-d">{t(a.dKey)}</div>
                {!a.earned && (
                  <>
                    <div className="ach-bar"><div style={{ width: Math.round(a.prog * 100) + "%" }} /></div>
                    <div className="ach-p">{a.label}</div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   APP SHELL
   ============================================================ */
/* ============================================================
   REFER & EARN

   The link is the only way in. There is deliberately no "enter a
   referral code" field: a typed box invites students to trade
   codes in comment sections, which is precisely the abuse the
   link-only rule exists to stop. The code rides in ?ref= and is
   bound automatically, once, on the invitee's first sign-in.
   ============================================================ */
const LEDGER_KEY = {
  referral_bonus: "sd_wallet_bonus",
  withdrawal: "sd_wallet_wd",
  adjustment: "sd_wallet_adj",
  reversal: "sd_wallet_rev",
};

function ReferView({ toast }) {
  const { t } = useLang();
  const [stats, setStats] = useState(null);
  const [list, setList] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [s, l, w, tx] = await Promise.all([
          DB.myReferralStats(), DB.myReferrals(), DB.myWallet(), DB.myWalletTransactions(),
        ]);
        if (!alive) return;
        setStats(s);
        setList(l);
        setWallet(w);
        setLedger(tx);
      } catch (e) {
        if (alive) setErr(e?.message || "Could not load your referral details");
      }
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  const link = stats ? DB.referralLink(stats.code) : "";
  const pitch = `I'm preparing on JUNOONIAS — full-length mocks with real rank and a proper analysis after every test. Join with my link: ${link}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast(t("sd_ref_copied"));
    } catch {
      // The Clipboard API needs a secure context and a user gesture; on older
      // Android browsers neither is guaranteed. Fall back to a selection.
      try {
        const el = document.createElement("textarea");
        el.value = link;
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
        toast(t("sd_ref_copied"));
      } catch {
        toast(t("sd_copy_failed"));
      }
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "JUNOONIAS", text: pitch, url: link });
        return;
      } catch { /* the user dismissed the sheet — not an error */ }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(pitch)}`, "_blank", "noopener,noreferrer");
  };

  if (loading) return <div className="card card-pad" style={{ textAlign: "center", color: "var(--muted)" }}>{t("sd_ref_loading")}</div>;
  if (err) return <ErrorState message={err} onRetry={() => window.location.reload()} />;
  if (!stats) return <ErrorState message={t("sd_ref_not_generated")} onRetry={() => window.location.reload()} />;

  return (
    <div>
      {wallet && (
        <div className="rf-wallet">
          <div className="rf-wal-main">
            <div className="rf-wal-label">{t("sd_wallet_bal")}</div>
            <div className="rf-wal-amt"><small>₹</small><AnimNum value={wallet.balance} /></div>
            <div className="rf-wal-sub">
              ₹{wallet.lifetime} {t("sd_earned_from")} {stats.paid} {stats.paid === 1 ? t("sd_paid_ref_one") : t("sd_paid_refs")}
            </div>
            <div className="rf-wbar"><i style={{ width: Math.min(100, (wallet.balance / Math.max(1, wallet.minWithdraw)) * 100) + "%" }} /></div>
            <div className="rf-wal-sub" style={{ fontWeight: 700 }}>
              {wallet.balance >= wallet.minWithdraw ? t("sd_rf_ready") : t("sd_rf_to_go").replace("{n}", wallet.minWithdraw - wallet.balance)}
            </div>
          </div>
          <div className="rf-wal-side">
            <div className="rf-wal-label" style={{ marginBottom: -4 }}>{t("sd_wallet_unlock")}</div>
            <div className={"rf-gate " + (wallet.balance >= wallet.minWithdraw ? "ok" : "no")}>
              <span className="tick">{wallet.balance >= wallet.minWithdraw ? "✓" : "1"}</span>
              <span>₹{wallet.minWithdraw} — {t("sd_you_have")} ₹{wallet.balance}</span>
            </div>
            <div className={"rf-gate " + (wallet.hasActiveCourse ? "ok" : "no")}>
              <span className="tick">{wallet.hasActiveCourse ? "✓" : "2"}</span>
              <span>
                {t("sd_one_active")}
                {wallet.hasActiveCourse ? "" : ` — ${t("sd_buy_unlock")}`}
              </span>
            </div>
            <div style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.5 }}>
              {t("sd_wallet_payouts")}
            </div>
          </div>
        </div>
      )}

      <div className="rf-hero">
        <div className="rf-hero-in">
          <h3><Gift size={20} /> {t("sd_ref_invite")} ₹{stats.bonus}</h3>
          <p>
            {t("sd_ref_lede")}
          </p>

          <div className="rf-code"><span>{stats.code}</span></div>

          <div className="rf-linkrow">
            <input className="rf-linkbox" readOnly value={link} onFocus={(e) => e.target.select()} aria-label={t("sd_your_link")} />
            <button className="rf-act rf-act-gold" onClick={copy}><Copy size={15} /> {t("sd_ref_copy")}</button>
            <button className="rf-act rf-act-line" onClick={share}><Share2 size={15} /> {t("sd_ref_share")}</button>
          </div>

          <p className="rf-fine">
            {t("sd_ref_fine")}
          </p>
        </div>
      </div>

      <div className="stats" style={{ marginTop: 22 }}>
        <StatCard icon={<Users size={19} />} color={{ bg: "#f6ecd2", fg: "#7a1f1f" }} n={<AnimNum value={stats.total} />} label={t("sd_ref_joined")} sub={t("sd_ref_joined_s")} />
        <StatCard icon={<CheckCircle2 size={19} />} color={{ bg: "#e8f6ee", fg: "#1f8a4c" }} n={<AnimNum value={stats.paid} />} label={t("sd_ref_bought")} sub={t("sd_ref_bought_s")} />
        <StatCard icon={<IndianRupee size={19} />} color={{ bg: "#faf2dc", fg: "#b8923a" }} n={<>₹<AnimNum value={wallet ? wallet.lifetime : 0} /></>} label={t("sd_ref_lifetime")} sub={t("sd_ref_lifetime_s")} />
      </div>

      {(() => {
        const th = [1, 3, 5, 10], pd = stats.paid || 0;
        let frac = 0;
        if (pd >= 10) frac = 3;
        else for (let j = 0; j < 3; j++) if (pd >= th[j] && pd < th[j + 1]) frac = j + (pd - th[j]) / (th[j + 1] - th[j]);
        const emo = { 1: "🌱", 3: "🔥", 5: "🧭", 10: "👑" };
        return (
          <div className="rf-ms">
            <div className="eyebrow">{t("sd_rf_ms_eb")}</div>
            <div className="panel-title">{t("sd_rf_ms_h")}</div>
            <div className="rf-ms-track">
              {pd >= 1 && <span className="rf-ms-fill" style={{ width: (frac / 3) * 75 + "%" }} />}
              {th.map((n, j) => (
                <div key={n} className={"rf-m" + (pd >= n ? " on" : "")} style={{ animationDelay: j * 120 + "ms" }}>
                  <span className="rf-m-ic" style={{ animationDelay: j * 120 + "ms" }}>{emo[n]}</span>
                  <b>{t("sd_rf_ms_" + n)}</b>
                  <span>{t("sd_rf_ms_n").replace("{n}", n)}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      <div className="rf-steps">
        <div className="rf-step">
          <div className="n">1</div>
          <b>{t("sd_ref_s1_t")}</b>
          <span>{t("sd_ref_s1_d")}</span>
        </div>
        <div className="rf-step">
          <div className="n">2</div>
          <b>{t("sd_ref_s2_t")}</b>
          <span>{t("sd_ref_s2_d")}</span>
        </div>
        <div className="rf-step">
          <div className="n">3</div>
          <b>{t("sd_ref_s3_t")}</b>
          <span>{t("sd_ref_s3_d")}</span>
        </div>
      </div>

      <div className="card card-pad">
        <div className="sec-head">
          <div>
            <h2>{t("sd_ref_people")}</h2>
            <div className="note">{t("sd_ref_masked")}</div>
          </div>
        </div>
        {list.length === 0 ? (
          <div className="empty">
            <div className="empty-ic"><UserPlus size={24} /></div>
            {t("sd_ref_none")}
          </div>
        ) : list.map((r, i) => (
          <div className="rf-row" key={i}>
            <Avatar name={r.name} />
            <div className="who">
              <b>{r.name}</b>
              <span>{t("sd_joined_on").replace("{d}", fmtDate(r.joined))}</span>
            </div>
            {r.paid
              ? <Badge color={{ bg: "#e8f6ee", fg: "#1f8a4c" }}>{t("sd_ref_bought")}</Badge>
              : <Badge color={{ bg: "#fdf6e3", fg: "#a89474" }}>{t("sd_ref_browsing")}</Badge>}
          </div>
        ))}
      </div>

      {ledger.length > 0 && (
        <div className="card card-pad" style={{ marginTop: 18 }}>
          <div className="sec-head">
            <div>
              <h2>{t("sd_wallet_hist")}</h2>
              <div className="note">{t("sd_wallet_hist_s")}</div>
            </div>
          </div>
          {ledger.map((tx) => (
            <div className="rf-ledger-row" key={tx.id}>
              <div style={{
                width: 34, height: 34, borderRadius: 10, flex: "0 0 auto", display: "grid",
                placeItems: "center",
                background: tx.status === "reversed" ? "#f4efe4" : "#e8f6ee",
                color: tx.status === "reversed" ? "#a89474" : "#1f8a4c",
              }}>
                <Wallet size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                  {LEDGER_KEY[tx.type] ? t(LEDGER_KEY[tx.type]) : tx.type.replace(/_/g, " ")}
                  {tx.status === "reversed" && (
                    <span style={{ fontWeight: 600, color: "var(--muted)" }}> · {t("sd_wallet_revd")}</span>
                  )}
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{fmtDate(tx.at)}</div>
              </div>
              <div className={"amt" + (tx.status === "reversed" ? " rev" : "")}>
                {tx.amount > 0 ? "+" : "−"}₹{Math.abs(tx.amount)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* Labels are dictionary keys, not text: these are module constants, so they
   cannot call t() themselves — the sidebar and the page header resolve them
   at render time. */

/* ============================================================
   FEEDBACK

   A place to say something went wrong, and to see that a person
   read it. The reply is the point: feedback that vanishes into a
   form teaches students not to bother a second time.
   ============================================================ */
const FB_KINDS = ["bug", "content", "test", "payment", "suggestion", "general"];
const FB_STATUS_COLOR = {
  new:         { bg: "#fdf6e3", fg: "#a89474" },
  seen:        { bg: "#f6ecd2", fg: "#8a6a2a" },
  in_progress: { bg: "#faf2dc", fg: "#b8923a" },
  resolved:    { bg: "#e8f6ee", fg: "#1f8a4c" },
  wont_fix:    { bg: "#f4efe4", fg: "#8a7a6c" },
};

const FB_EMOJI = { bug: "🐞", content: "📘", test: "📝", payment: "💳", suggestion: "💡", general: "💬" };
const FB_FLOW = ["new", "seen", "in_progress", "resolved"];

function FeedbackView({ toast }) {
  const { t } = useLang();
  const [kind, setKind] = useState("bug");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [mine, setMine] = useState([]);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    try { setMine(await DB.myFeedback()); }
    catch (e) { console.error(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const send = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (text.length < 5) { setErr(t("fb_too_short")); return; }
    setErr("");
    setBusy(true);
    try {
      await DB.submitFeedback({ kind, rating: rating || null, message: text, page: "/dashboard" });
      setMessage(""); setRating(0);
      setSent(true);
      toast(t("fb_sent"));
      await load();
    } catch (e2) {
      console.error("feedback failed", e2);
      setErr(t("fb_failed"));
    } finally {
      setBusy(false);
    }
  };

  const shownRating = hover || rating;
  const resolved = mine.filter((f) => f.status === "resolved").length;
  const replied = mine.filter((f) => f.reply).length;

  return (
    <div>
      <div className="ts-hero fb-hero">
        <span className="hero-embers" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span>
        <div className="ts-hero-in">
          <div>
            <div className="ts-eb"><MessageSquare size={14} />{t("fb_eb")}</div>
            <div className="ts-h">{t("fb_hero_h")}</div>
            <div className="ts-sub"><span>{t("fb_hero_d")}</span></div>
          </div>
          <div className="bt-kpis">
            <div><b><AnimNum value={mine.length} /></b><span>{t("fb_k_sent")}</span></div>
            <div><b><AnimNum value={replied} /></b><span>{t("fb_k_replied")}</span></div>
            <div><b><AnimNum value={resolved} /></b><span>{t("fb_k_fixed")}</span></div>
          </div>
        </div>
      </div>

      <div className="fb-grid">
        <div className="card card-pad">
          {sent ? (
            <div className="fb-done">
              <div className="fb-done-ic"><Check size={34} /></div>
              <h2>{t("fb_thanks_h")}</h2>
              <p>{t("fb_thanks_d")}</p>
              <button className="btn btn-ghost" style={{ width: "auto", display: "inline-flex" }} onClick={() => setSent(false)}><Send size={15} />{t("fb_another")}</button>
            </div>
          ) : (
            <>
              <div className="sec-head">
                <div>
                  <h2>{t("fb_h")}</h2>
                  <div className="note">{t("fb_sub")}</div>
                </div>
              </div>

              <form onSubmit={send}>
                <label className="lbl">{t("fb_what")}</label>
                <div className="fb-kinds">
                  {FB_KINDS.map((k) => (
                    <button type="button" key={k} className={"fb-kind" + (kind === k ? " on" : "")}
                            onClick={() => setKind(k)}><span className="fb-emo" aria-hidden="true">{FB_EMOJI[k]}</span>{t("fb_k_" + k)}</button>
                  ))}
                </div>

                <label className="lbl" style={{ marginTop: 16 }}>{t("fb_rate")}</label>
                <div className="fb-stars" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button type="button" key={n} className={"fb-star" + (n <= shownRating ? " on" : "")}
                            onClick={() => setRating(n === rating ? 0 : n)} onMouseEnter={() => setHover(n)}
                            aria-label={`${n} / 5`}>
                      <Star size={26} fill={n <= shownRating ? "currentColor" : "none"} />
                    </button>
                  ))}
                  {shownRating > 0 && <span className="fb-rate-l" key={shownRating}>{t("fb_r_" + shownRating)}</span>}
                </div>

                <label className="lbl" style={{ marginTop: 16 }}>{t("fb_msg")}</label>
                <textarea className="inp" rows={5} value={message} maxLength={2000}
                          placeholder={t("fb_ph")}
                          onChange={(e) => { setMessage(e.target.value); setErr(""); }} />
                <div className="fb-meta-row">
                  <div className="fb-note" style={{ marginTop: 0 }}>{t("fb_tip")}</div>
                  <span className={"fb-count" + (message.length > 1800 ? " hi" : "")}>{message.length}/2000</span>
                </div>

                {err && <div className="fb-note" style={{ color: "var(--red,#c0392b)" }}>{err}</div>}

                <button className="btn btn-primary fb-send" type="submit" disabled={busy || message.trim().length < 5} style={{ marginTop: 14 }}>
                  <Send size={15} />{busy ? t("fb_sending") : t("fb_send")}
                </button>
              </form>
            </>
          )}
        </div>

        <div className="card card-pad">
          <div className="sec-head">
            <div>
              <h2>{t("fb_mine")}</h2>
              <div className="note">{t("fb_mine_sub")}</div>
            </div>
          </div>

          {mine.length === 0 ? (
            <div className="empty">
              <div className="empty-ic"><MessageSquare size={24} /></div>
              {t("fb_none")}
            </div>
          ) : mine.map((f, i) => {
            const step = FB_FLOW.indexOf(f.status);
            return (
              <div className={"fb-item fi s-" + f.status} key={f.id} style={{ animationDelay: i * 70 + "ms" }}>
                <div className="fb-item-head">
                  <span className="fb-emo" aria-hidden="true">{FB_EMOJI[f.kind] || "💬"}</span>
                  <Badge color={FB_STATUS_COLOR[f.status] || FB_STATUS_COLOR.new}>{t("fb_s_" + f.status)}</Badge>
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>{t("fb_k_" + f.kind)}</span>
                  <span style={{ fontSize: 12, color: "var(--muted)", marginLeft: "auto" }}>{fmtDate(f.at)}</span>
                </div>
                <p className="fb-msg">{f.message}</p>
                {f.status !== "wont_fix" && (
                  <div className="fb-flow" aria-label={t("fb_s_" + f.status)}>
                    {FB_FLOW.map((s, j) => (
                      <React.Fragment key={s}>
                        {j > 0 && <span className={"fb-flow-ln" + (j <= step ? " on" : "")} />}
                        <span className={"fb-flow-dot" + (j <= step ? " on" : "") + (j === step ? " cur" : "")} title={t("fb_s_" + s)}>{j < step || (j === step && s === "resolved") ? <Check size={10} /> : null}</span>
                      </React.Fragment>
                    ))}
                  </div>
                )}
                {f.reply && (
                  <div className="fb-reply">
                    <b>{t("fb_reply")}</b>
                    {f.reply}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const NAV = [
  { id: "home", key: "sd_home", icon: Home },
  { id: "tests", key: "sd_tests", icon: FileText },
  { id: "essay", key: "sd_essay", icon: PenLine },
  // Shown once a GS paper has a published PYQ (see gsLive below).
  { id: "gs", key: "sd_gs", icon: Layers },
  { id: "performance", key: "sd_perf", icon: BarChart3 },
  { id: "batches", key: "sd_batches", icon: GraduationCap },
  { id: "materials", key: "sd_materials", icon: FolderOpen },
  { id: "leaderboard", key: "sd_leaderboard", icon: Trophy },
  { id: "refer", key: "sd_refer", icon: Gift },
  { id: "feedback", key: "sd_feedback", icon: MessageSquare },
  { id: "profile", key: "sd_profile", icon: User },
];
const META_KEY = {
  home: "sd_home", tests: "sd_tests", essay: "sd_essay", gs: "sd_gs", performance: "sd_perf", batches: "sd_batches",
  materials: "sd_materials", leaderboard: "sd_leaderboard", refer: "sd_refer",
  feedback: "sd_feedback", profile: "sd_profile",
};

const NOTIF_ICON = {
  success: { ic: <CheckCircle2 size={16} />, c: { bg: "#e8f6ee", fg: "#1f8a4c" } },
  test: { ic: <Calendar size={16} />, c: { bg: "#faf2dc", fg: "#b8923a" } },
  material: { ic: <FolderOpen size={16} />, c: { bg: "#f6ecd2", fg: "#7a1f1f" } },
  info: { ic: <Bell size={16} />, c: { bg: "#fdf6e3", fg: "#a89474" } },
};

function App({ onLaunchExam, onLogout, onBrowse }) {
  const { t } = useLang();
  // The public site's Mains section can ask for the Essay view to open first
  // (OPEN_VIEW_KEY). The request is kept until the student moves on from that
  // view: the dashboard can mount more than once on the way in, and dropping
  // it on the first mount sent the second one home.
  const [askedView] = useState(() => {
    const asked = askedOpenView();
    return NAV.some((n) => n.id === asked) ? asked : null;
  });
  const [view, setView] = useState(askedView || "home");
  // GS stays out of the menu until some GS question is published, so the
  // section never opens onto an empty shelf.
  const [gsLive, setGsLive] = useState(false);
  useEffect(() => {
    let alive = true;
    DB.gsLive().then((v) => { if (alive) setGsLive(v); }, () => {});
    return () => { alive = false; };
  }, []);
  const nav = NAV.filter((n) => n.id !== "gs" || gsLive);
  useEffect(() => { if (view !== askedView) removeKey(OPEN_VIEW_KEY); }, [view, askedView]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [sbOpen, setSbOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [toasts, setToasts] = useState([]);

  const [profile, setProfile] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [tests, setTests] = useState([]);
  const [access, setAccess] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [activity, setActivity] = useState([]);
  const [board, setBoard] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [reminders, setReminders] = useState(new Set());
  const [peer, setPeer] = useState(null);

  const toast = useCallback((msg) => {
    const id = uid();
    setToasts((t) => [...t, { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const user = await DB.currentUser();
      if (!user) { setLoadError(t("sd_session_expired")); setLoading(false); return; }
      const prof = await DB.ensureProfile(user);

      const [att, allTests, acc, mats, enr, act, lb, nts, rem] = await Promise.all([
        DB.listAttempts(user.id),
        DB.listTests({ publishedOnly: true }),
        // If this lookup fails the catalogue falls back to every published
        // test, as before; opening one is still checked by the database.
        DB.testAccess(user.id).catch((e) => { console.error("access lookup failed", e); return { all: true, ids: new Set(), byPlan: new Map() }; }),
        DB.materials.list(),
        DB.listEnrollments(user.id),
        DB.studyActivity(user.id),
        DB.leaderboard(),
        DB.listNotifications(user.id),
        DB.listReminders(user.id),
      ]);

      const attemptedIds = new Set(att.map((a) => a.testId));
      const now = Date.now();
      // Only what this student can actually open (can_access_test): their
      // bundles' tests and free samples, in series order. It used to be every
      // published test of every exam, each marked "Included".
      const decorated = allTests.filter((t) => acc.all || t.isFree || acc.ids.has(t.id)).map((t) => ({
        ...t,
        attemptedByMe: attemptedIds.has(t.id),
        isUpcoming: t.scheduledFor ? new Date(t.scheduledFor).getTime() > now : false,
      }));

      setProfile({
        id: user.id,
        name: (prof.full_name || "").trim() || user.email?.split("@")[0] || "Aspirant",
        email: prof.email || user.email || "",
        target: prof.target_exam || "UPSC Prelims 2026",
        targetDate: prof.target_date || "",
        city: prof.city || "",
        avatarUrl: prof.avatar_url || null,
        prefs: prof.prefs || {},
        memberSince: prof.created_at ? prof.created_at.slice(0, 10) : null,
      });
      setAttempts(att);
      setTests(decorated);
      setAccess(acc);
      setMaterials(mats.filter((m) => m.isPublished !== false));
      setEnrollments(enr);
      setActivity(act);
      setBoard(lb);
      setNotifs(nts);
      setReminders(rem);

      // Peer benchmark for the performance page — averaged over the tests this
      // student has actually taken, so the comparison is like-for-like.
      if (att.length > 0) {
        const stats = await Promise.all(att.map((a) => DB.testStats(a.testId).catch(() => null)));
        const real = stats.filter((s) => s && s.takers > 1);
        if (real.length > 0) {
          setPeer({
            avgPct: real.reduce((x, s) => x + s.avgPct, 0) / real.length,
            bestPct: Math.max(...real.map((s) => s.bestPct)),
          });
        }
      }
    } catch (e) {
      console.error("dashboard load failed", e);
      setLoadError(e?.message || t("sd_server_unreachable"));
    }
    setLoading(false);
    // t is deliberately excluded: load must stay referentially stable, since
    // its own identity is the effect trigger below (useEffect(() => { load();
    // }, [load])). Reacting to t would refetch the entire dashboard -- every
    // table, every count -- on nothing more than a language toggle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { load(); }, [load]);

  const derived = useMemo(() => derive(attempts, activity), [attempts, activity]);
  const subjects = useMemo(() => DB.subjectStrength(attempts), [attempts]);
  const unread = notifs.filter((n) => !n.read_at).length;

  const openBell = async () => {
    const next = !bellOpen;
    setBellOpen(next);
    if (next && unread > 0 && profile) {
      try {
        await DB.markNotificationsRead(profile.id);
        setNotifs((ns) => ns.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() })));
      } catch { /* the badge simply stays until the next load */ }
    }
  };

  if (loading) {
    return (
      <div className="sd-root">
        <style>{CSS}</style>
        <div className="loader"><DiyaLogo size={40} ring /> {t("sd_loading_dash")}</div>
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <div className="sd-root">
        <style>{CSS}</style>
        <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
          <div style={{ maxWidth: 440, width: "100%" }}>
            <ErrorState message={loadError} onRetry={() => { setLoading(true); load(); }} />
            <button className="btn btn-ghost" style={{ marginTop: 8 }} onClick={onLogout}><LogOut size={16} />{t("sd_signout")}</button>
          </div>
        </div>
      </div>
    );
  }

  const go = (v) => { setView(v); setSbOpen(false); };
  const ctx = { profile, setProfile, attempts, tests, access, materials, enrollments,
                activity, derived, subjects, leaderboard: board, reminders, setReminders, peer, reload: load };

  return (
    <DataCtx.Provider value={ctx}>
      <div className="sd-root" onClick={() => bellOpen && setBellOpen(false)}>
        <style>{CSS}</style>

        {sbOpen && <div className="scrim" onClick={() => setSbOpen(false)} />}
        <aside className={"sb" + (sbOpen ? " open" : "")}>
          <div className="sb-brand">
            <div className="sb-logo">
              <DiyaLogo size={36} boxed radius={9} />
              <div><div className="sb-name" style={{ fontFamily: "var(--font-display)", letterSpacing: ".02em" }}>JUNOONIAS</div><div className="sb-tag">{t("sd_student")}</div></div>
            </div>
          </div>
          <nav className="sb-nav">
            {nav.map((it) => { const Icon = it.icon; return (
              <button key={it.id} className={"sb-item" + (view === it.id ? " active" : "")} onClick={() => go(it.id)}
                      aria-current={view === it.id ? "page" : undefined}><Icon size={18} />{t(it.key)}</button>
            ); })}
            <div className="sb-streak">
              <div className="sb-streak-top"><Flame size={17} />{t("sd_streak_days").replace("{n}", derived.streak)}</div>
              <div className="sb-streak-sub">
                {t(derived.streak === 0 ? "sd_start_chain" : "sd_keep_chain")}
              </div>
            </div>
          </nav>
          {profile.targetDate && (
            <div style={{ padding: "14px 16px", borderTop: "1px solid rgba(255,255,255,.08)", fontSize: 11.5, color: "#e8d8b0" }}>
              {t("sd_days_to").replace("{n}", daysUntil(profile.targetDate)).replace("{x}", profile.target)}
            </div>
          )}
        </aside>

        <div className="main">
          <header className="topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button className="hamburger" onClick={() => setSbOpen(true)} aria-label={t("sd_open_menu")}><Menu size={20} /></button>
              <div><h1>{t(META_KEY[view])}</h1><div className="sub">{t(META_KEY[view] + "_s")}</div></div>
            </div>
            <div className="tb-right">
              <div style={{ position: "relative" }} onClick={(e) => e.stopPropagation()}>
                <button className="bell" onClick={openBell} aria-label={`Notifications${unread ? ", " + unread + " unread" : ""}`}>
                  <Bell size={19} />{unread > 0 && <span className="bell-dot" />}
                </button>
                {bellOpen && (
                  <div className="notif">
                    <div className="notif-head">{t("sd_notifications")}</div>
                    {notifs.length === 0 ? (
                      <div style={{ padding: "22px 16px", fontSize: 13, color: "var(--muted)", textAlign: "center" }}>{t("sd_nothing_new")}</div>
                    ) : notifs.map((n) => {
                      const ic = NOTIF_ICON[n.kind] || NOTIF_ICON.info;
                      return (
                        <div className="notif-item" key={n.id}>
                          <div className="notif-ic" style={{ background: ic.c.bg, color: ic.c.fg }}>{ic.ic}</div>
                          <div><div className="notif-t">{n.title}</div><div className="notif-d">{n.body}</div></div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <span className="tb-chrome"><ChromeControls /></span>
              <span className="tb-chrome-mobile"><ChromeControls segmented /></span>
              <button className="bell" title={t("sd_logout")} aria-label={t("sd_logout")} onClick={onLogout}><LogOut size={19} /></button>
              <button className="tb-av" onClick={() => go("profile")} aria-label={t("sd_open_profile")}
                      style={profile.avatarUrl ? { backgroundImage: `url(${profile.avatarUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
                {!profile.avatarUrl && initials(profile.name)}
              </button>
            </div>
          </header>

          <main className="content">
            {view === "home" && <HomeView go={go} setAnalysis={setAnalysis} onStart={onLaunchExam} />}
            {view === "tests" && <TestsView setAnalysis={setAnalysis} onStart={onLaunchExam} toast={toast} />}
            {view === "essay" && (
              <React.Suspense fallback={<SkeletonCards count={3} height={120} />}>
                <EssayView onBrowse={onBrowse} />
              </React.Suspense>
            )}
            {view === "gs" && (
              <React.Suspense fallback={<SkeletonCards count={3} height={120} />}>
                <GsView onBrowse={onBrowse} />
              </React.Suspense>
            )}
            {view === "performance" && <PerformanceView go={go} setAnalysis={setAnalysis} />}
            {view === "batches" && <BatchesView go={go} onStart={onLaunchExam} toast={toast} />}
            {view === "materials" && <MaterialsView toast={toast} />}
            {view === "leaderboard" && <LeaderboardView toast={toast} />}
            {view === "refer" && <ReferView toast={toast} />}
            {view === "feedback" && <FeedbackView toast={toast} />}
            {view === "profile" && <ProfileView toast={toast} />}
          </main>

          <footer className="sd-foot">
            <span>© {new Date().getFullYear()} JUNOONIAS · An Academy of Inner Fire</span>
            <span>
              {onBrowse && <><button className="flink" onClick={onBrowse}>All test series</button> · </>}
              <a href="mailto:junoonias123@gmail.com">junoonias123@gmail.com</a>
            </span>
          </footer>
        </div>

        <div className="toasts">{toasts.map((t) => <div className="toast" key={t.id} role="status"><CheckCircle2 size={18} />{t.msg}</div>)}</div>
        {analysis && <AnalysisModal a={analysis} onClose={() => setAnalysis(null)} onRetake={(id) => { setAnalysis(null); onLaunchExam(id); }} />}
      </div>
    </DataCtx.Provider>
  );
}


return App;
})();

export default StudentApp;
