import { useState } from "react";
import { Landmark, Scale, Sprout, HeartHandshake } from "lucide-react";
import EssayView from "./EssayView.jsx";
import { useLang } from "../lib/contexts.js";
import { loadKey, saveKey } from "../lib/storage.js";

/* General Studies I-IV. Each paper is the Essay section's screen in its GS
   form (EssayView with a paper): PYQs filed under syllabus topics, topper
   answers from test series, notes. The paper picked is remembered. */
const PAPERS = [["gs1", "gs_p1"], ["gs2", "gs_p2"], ["gs3", "gs_p3"], ["gs4", "gs_p4"]];
/* Each paper's mark and colour on its card. */
const LOOK = {
  gs1: { Ic: Landmark, c: "#b5651d" },
  gs2: { Ic: Scale, c: "#2f5d8a" },
  gs3: { Ic: Sprout, c: "#2f7d4f" },
  gs4: { Ic: HeartHandshake, c: "#8a2f6b" },
};

const GS_CSS = `
.gs-papers{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 18px}
.gs-paper{--c:#8a2222;font:inherit;cursor:pointer;position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;min-width:0;
  padding:13px 14px;border-radius:16px;border:1px solid var(--line);background:var(--card);color:var(--ink);text-align:left;
  box-shadow:0 1px 3px rgba(80,40,10,.05);transition:transform .18s,box-shadow .18s,border-color .18s;animation:na-in .45s ease backwards}
.gs-paper::after{content:"";position:absolute;right:-18px;bottom:-18px;width:70px;height:70px;border-radius:50%;background:var(--c);opacity:.07;transition:transform .3s}
.gs-paper:hover{transform:translateY(-3px);box-shadow:0 10px 22px rgba(80,40,10,.12);border-color:var(--c)}
.gs-paper:hover::after{transform:scale(1.5)}
.gs-ic{width:40px;height:40px;border-radius:12px;flex:0 0 auto;display:grid;place-items:center;color:#fff;
  background:linear-gradient(135deg,color-mix(in srgb,var(--c) 70%,#fff),var(--c));box-shadow:0 6px 14px color-mix(in srgb,var(--c) 35%,transparent)}
.gs-txt{display:flex;flex-direction:column;gap:2px;min-width:0}
.gs-paper b{font-size:14px;font-weight:800}
.gs-paper span.d{font-size:11.5px;color:var(--muted);line-height:1.35}
.gs-paper.on{border-color:transparent;color:#fff;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 85%,#000),color-mix(in srgb,var(--c) 55%,#000));
  box-shadow:0 12px 26px color-mix(in srgb,var(--c) 40%,transparent)}
.gs-paper.on span.d{color:rgba(255,255,255,.8)}
.gs-paper.on .gs-ic{background:rgba(255,255,255,.18);box-shadow:none}
.gs-paper.on::after{background:#fff;opacity:.1}
.gs-paper:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
@media(max-width:900px){ .gs-papers{grid-template-columns:repeat(2,minmax(0,1fr))} }
@media(max-width:560px){ .gs-paper{padding:10px 11px;gap:9px} .gs-ic{width:32px;height:32px;border-radius:10px} .gs-paper span.d{display:none} }
@media (prefers-reduced-motion: reduce){ .gs-paper{animation:none} }
`;

export default function GsView({ onBrowse }) {
  const { t } = useLang();
  const [paper, setPaper] = useState(() => {
    const p = loadKey("gs:paper", "gs1");
    return PAPERS.some(([k]) => k === p) ? p : "gs1";
  });
  const pick = (p) => { setPaper(p); saveKey("gs:paper", p); };
  return (
    <div>
      <style>{GS_CSS}</style>
      <div className="gs-papers" role="tablist" aria-label={t("sd_gs")}>
        {PAPERS.map(([k, key], i) => {
          const { Ic, c } = LOOK[k];
          return (
            <button key={k} className={"gs-paper" + (paper === k ? " on" : "")} role="tab" aria-selected={paper === k} onClick={() => pick(k)}
                    style={{ "--c": c, animationDelay: i * 60 + "ms" }}>
              <span className="gs-ic"><Ic size={20} /></span>
              <span className="gs-txt"><b>{t(key)}</b><span className="d">{t(`${key}_s`)}</span></span>
            </button>
          );
        })}
      </div>
      {/* Keyed by paper: switching papers starts that paper's screen afresh. */}
      <EssayView key={paper} paper={paper} onBrowse={onBrowse} />
    </div>
  );
}
