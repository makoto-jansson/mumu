"use client";

// コーヒー豆診断の質問の画面（ROUTE.MAP ＋ SHINDAN.EXE）。Figma 137:857（PC）/ 140:329（スマホ）。
// ルートは最初に見せない。答えるたびに、自分の道がドットで1マスずつ伸びて（先頭は点滅）、次の分かれ道が現れる。
// 今いる分かれ道からは、選べる数だけ点線の枝（先は「?」）を出す。結果に着いたら道全体が光り直して、結果のページへ。
// 「動きを減らす」設定では、道は一度に描き、点滅や光り直しはしない。仕様は docs/shindan.md 5.

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { NODES, pad2, questionCount, resultPath, type NodeId, type Target } from "@/lib/shindan";
import { FAN, PC, cellsAlong, dotsAlong, fanEdge, fanLayout, pcEdge, pcPos, squaresPath, type Pt } from "@/lib/shindanRoute";
import { Win, track, useReducedMotion } from "@/components/brew/shared";
import { PixelButton } from "@/components/brew/PixelPill";
import s from "./shindan.module.css";

const TICK = 30; // 1マス伸びる間隔（ms）
const BLINK = 520; // 分かれ道で2回点滅する時間
const FLASH = 1300; // 着いてから結果のページへ移るまで

type Phase = { kind: "ask" } | { kind: "grow"; choice: number; n: number } | { kind: "blink"; choice: number } | { kind: "arrive"; no: number };

// 選んだ答え → 通った分かれ道の並び
function chain(picks: number[]): Target[] {
  const out: Target[] = ["Q1"];
  for (const p of picks) {
    const cur = out[out.length - 1];
    if (typeof cur === "number") break;
    out.push(NODES[cur].choices[p].to);
  }
  return out;
}
// 選ばなかった枝は、先を見せずに途中（半分ほど）まで
const partial = (pts: Pt[]) => pts.slice(0, Math.ceil(pts.length * 0.5));
const qLabel = (t: Target) => (typeof t === "number" ? pad2(t) : `Q${NODES[t].depth + 1}`);
// 選択肢へ移る（画面に入りきっていないときだけスクロール）
function scrollToChoices(smooth: boolean) {
  const el = document.getElementById("shindan-choices");
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top < 96 || r.bottom > window.innerHeight - 16) el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
}

// 長い答えは2行に（「や」「と」のあとで切る）
function twoLines(t: string): string[] {
  if (t.length <= 7) return [t];
  const m = t.match(/^(.+?[やと])(.+)$/);
  return m ? [m[1], m[2]] : [t];
}

export default function Quiz() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [picks, setPicks] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>({ kind: "ask" });

  const path = chain(picks);
  const cur = path[path.length - 1] as NodeId; // 「ask」のあいだは必ず分かれ道
  const node = NODES[cur];
  const total = questionCount((path[1] as NodeId | undefined) ?? null);

  // 伸びている枝（PC とスマホの点の並び）
  const growing = (() => {
    if (phase.kind === "ask" || phase.kind === "arrive") return null;
    const to = node.choices[phase.choice].to;
    const fanNext = fanLayout([...picks, phase.choice]).path;
    return {
      to,
      pc: cellsAlong(pcEdge(cur, to), PC.STEP),
      sp: cellsAlong(fanEdge(fanNext[fanNext.length - 2], fanNext[fanNext.length - 1]), FAN.STEP),
    };
  })();
  const growLen = growing ? Math.max(growing.pc.length, growing.sp.length) : 0;

  // コマ送りで1マスずつ伸ばす → 分かれ道で2回点滅 → 次の質問／結果へ
  useEffect(() => {
    if (phase.kind === "grow") {
      if (reduced || phase.n >= growLen) {
        const t = window.setTimeout(() => setPhase({ kind: "blink", choice: phase.choice }), reduced ? 0 : TICK);
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => setPhase({ kind: "grow", choice: phase.choice, n: phase.n + 1 }), TICK);
      return () => window.clearTimeout(t);
    }
    if (phase.kind === "blink") {
      const to = node.choices[phase.choice].to;
      const t = window.setTimeout(
        () => {
          setPicks((p) => [...p, phase.choice]);
          if (typeof to === "number") {
            track("shindan_result", { result: to });
            setPhase({ kind: "arrive", no: to });
          } else {
            setPhase({ kind: "ask" });
            // ルート図を見に行った人を、次の選択肢へ戻す
            scrollToChoices(!reduced);
          }
        },
        reduced ? 0 : BLINK
      );
      return () => window.clearTimeout(t);
    }
    if (phase.kind === "arrive") {
      const t = window.setTimeout(() => router.push(resultPath(phase.no)), reduced ? 300 : FLASH);
      return () => window.clearTimeout(t);
    }
  }, [phase, growLen, reduced, node, router]);

  const choose = (i: number) => {
    if (phase.kind !== "ask") return;
    if (picks.length === 0) track("shindan_start");
    track("shindan_answer", { node: cur, choice: i });
    setPhase({ kind: "grow", choice: i, n: 1 });
    const map = document.getElementById("shindan-route");
    if (map && map.getBoundingClientRect().top < 0) map.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };
  // YOU ARE HERE・青いQのブロック・案内文を押したら、選択肢へ移る
  const toChoices = () => scrollToChoices(!reduced);
  const back = () => {
    if (phase.kind !== "ask" || picks.length === 0) return;
    setPicks((p) => p.slice(0, -1));
  };

  const arrived = phase.kind === "arrive";
  const busy = phase.kind !== "ask";
  const step = Math.min(picks.length + 1, total);
  const crumbs = [...picks.map((p, i) => NODES[path[i] as NodeId].choices[p].short)];
  while (crumbs.length < total) crumbs.push("?");

  return (
    <div className={s.quiz}>
      <Win title="ROUTE.MAP">
        <div className={s.routeHead} id="shindan-route">
          <h2 className={s.h2}>あなたのルート</h2>
          <p className={s.crumbs}>{crumbs.join("  >  ")}</p>
        </div>
        <PcRoute picks={picks} phase={phase} growing={growing} reduced={reduced} onHere={toChoices} />
        <SpRoute picks={picks} phase={phase} growing={growing} reduced={reduced} onHere={toChoices} />
        {!arrived && (
          <a
            href="#shindan-choices"
            className={s.routeNote}
            onClick={(e) => {
              e.preventDefault();
              toChoices();
            }}
          >
            <span className={s.spInline}>↓ 下の選択肢から、いちばん近いものを選んでください</span>
            <span className={s.pcInline}>→ 右の選択肢から、いちばん近いものを選んでください</span>
          </a>
        )}
      </Win>

      <Win title="SHINDAN.EXE" live>
        {arrived ? (
          <div className={s.arrive}>
            <p className={s.qNo}>RESULT</p>
            <p className={s.qTitle}>あなたの結果が出ました</p>
            <p className={s.qNote}>結果のページへ移ります…</p>
          </div>
        ) : (
          <>
            <p className={s.qNo}>
              Q{step} / {total}
              <span className={s.qDots} aria-hidden="true">
                {Array.from({ length: total }, (_, i) => (
                  <i key={i} className={i < step ? s.qDotOn : undefined} />
                ))}
              </span>
            </p>
            <h2 className={s.qTitle}>{node.title}</h2>
            <p className={s.qNote}>{node.note}</p>
            <p className={s.pickHint} aria-hidden="true">
              <span className={s.pickArrow}>▼</span> ここから選んでください
            </p>
            <div className={s.choices} id="shindan-choices">
              {node.choices.map((c, i) => (
                <PixelButton
                  key={c.label}
                  size="l"
                  className={s.choice}
                  aria-disabled={busy}
                  selected={phase.kind !== "ask" && "choice" in phase && phase.choice === i}
                  onClick={() => choose(i)}
                >
                  {c.label}
                  {c.hint && <span className={s.choiceHint}>（{c.hint}）</span>}
                </PixelButton>
              ))}
            </div>
            {picks.length > 0 && (
              <button type="button" className={s.back} onClick={back} disabled={busy}>
                ← ひとつ戻る
              </button>
            )}
          </>
        )}
      </Win>
    </div>
  );
}

type RouteProps = {
  picks: number[];
  phase: Phase;
  growing: { to: Target; pc: Pt[]; sp: Pt[] } | null;
  reduced: boolean;
  onHere: () => void;
};

// 点滅している YOU ARE HERE は押せる（選択肢へ移る）
function HereLink({ onHere, children }: { onHere: () => void; children: ReactNode }) {
  return (
    <a
      href="#shindan-choices"
      className={s.hereLink}
      aria-label="質問の選択肢へ移る"
      onClick={(e) => {
        e.preventDefault();
        onHere();
      }}
    >
      {children}
    </a>
  );
}

// 伸びている道（先頭のマスは点滅）
function Growing({ pts, n, size, reduced }: { pts: Pt[]; n: number; size: number; reduced: boolean }) {
  const shown = reduced ? pts : pts.slice(0, n);
  const head = shown[shown.length - 1];
  return (
    <>
      <path d={squaresPath(shown.slice(0, -1), size)} />
      {head && <path className={reduced ? undefined : s.head} d={squaresPath([head], size)} />}
    </>
  );
}

// ---------- PC: 木の全体の位置に、見えているところだけ ----------
function PcRoute({ picks, phase, growing, reduced, onHere }: RouteProps) {
  const path = chain(picks);
  const cur = path[path.length - 1];
  const NS = PC.NS;
  const H = PC.LEAF_TOP + NS + 8;
  const flashing = phase.kind === "arrive" && !reduced;
  const choosing = phase.kind === "grow" || phase.kind === "blink" ? phase.choice : null;

  return (
    <svg className={s.routePc} viewBox={`0 0 ${PC.W} ${H}`} role="img" aria-label="あなたのルートの図" xmlns="http://www.w3.org/2000/svg">
      {/* 選ばなかった枝（先は見せない・途中まで） */}
      {path.slice(0, -1).map((t, i) =>
        NODES[t as NodeId].choices.map((c, j) =>
          j === picks[i] ? null : (
            <path key={`${t}-${j}`} className={s.ghostStatic} d={squaresPath(partial(dotsAlong(pcEdge(t as NodeId, c.to), PC.STEP)), 3)} />
          )
        )
      )}
      {/* 今いる分かれ道から選べる枝（先は「?」） */}
      {typeof cur === "string" &&
        NODES[cur].choices.map((c, j) => {
          const [x, y] = pcPos(c.to);
          const by = typeof c.to === "number" ? y : y - NS / 2;
          return (
            <g key={`stub-${j}`}>
              <path className={s.ghostStatic} d={squaresPath(dotsAlong(pcEdge(cur, c.to), PC.STEP), 3)} />
              {choosing !== j && (
                <>
                  <rect x={x - NS / 2} y={by} width={NS} height={NS} className={s.nodeQ} />
                  <text x={x} y={by + NS / 2 + 6} textAnchor="middle" className={s.nodeText}>
                    ?
                  </text>
                </>
              )}
              {typeof c.to === "number" ? (
                // 結果の手前の枝は間隔が狭いので、箱の上に置き、長い答えは2行にする
                <text x={x} y={by - 8 - (twoLines(c.short).length - 1) * 17} textAnchor="middle" className={s.edgeLabel}>
                  {twoLines(c.short).map((line, li) => (
                    <tspan key={li} x={x} dy={li ? 17 : 0}>
                      {line}
                    </tspan>
                  ))}
                </text>
              ) : (
                // 分かれ道の箱は、点線に重ならないよう箱の横に置く（右端の近くでは左側）
                <text
                  x={x > PC.W - 200 ? x - NS / 2 - 8 : x + NS / 2 + 8}
                  y={by + NS / 2 + 5}
                  textAnchor={x > PC.W - 200 ? "end" : "start"}
                  className={s.edgeLabel}
                >
                  {c.short}
                </text>
              )}
            </g>
          );
        })}
      {/* 通った道 */}
      {path.slice(1).map((t, i) => (
        <path
          key={`own-${i}`}
          className={flashing ? s.flash : undefined}
          style={flashing ? { animationDelay: `${i * 140}ms` } : undefined}
          d={squaresPath(cellsAlong(pcEdge(path[i] as NodeId, t), PC.STEP), 6)}
        />
      ))}
      {growing && phase.kind === "grow" && <Growing pts={growing.pc} n={phase.n} size={6} reduced={reduced} />}
      {growing && phase.kind === "blink" && <path d={squaresPath(growing.pc, 6)} />}
      {/* 通った分かれ道の箱（いまいる箱には YOU ARE HERE） */}
      {[...path, ...(growing && phase.kind === "blink" ? [growing.to] : [])].map((t, i, all) => {
        const [x, y] = pcPos(t);
        const by = typeof t === "number" ? y : y - NS / 2;
        const last = i === all.length - 1;
        const blink = last && phase.kind === "blink" && !reduced;
        const isResult = typeof t === "number";
        return (
          <g key={`node-${i}`} className={blink ? s.blink2 : isResult && flashing ? s.arriveBox : undefined}>
            {last && phase.kind === "ask" ? (
              // 今いる箱（青いQのブロック）も YOU ARE HERE も、押すと選択肢へ。右端の近くでは文字を左側に出す
              <HereLink onHere={onHere}>
                <rect x={x - NS / 2} y={by} width={NS} height={NS} className={s.nodeOn} />
                <text x={x} y={by + NS / 2 + 6} textAnchor="middle" className={s.nodeTextOn}>
                  {qLabel(t)}
                </text>
                <text
                  x={x > PC.W - 260 ? x - NS / 2 - 10 : x + NS / 2 + 10}
                  y={by + NS / 2 + 6}
                  textAnchor={x > PC.W - 260 ? "end" : "start"}
                  className={s.here}
                >
                  {x > PC.W - 260 ? "YOU ARE HERE >" : "< YOU ARE HERE"}
                </text>
              </HereLink>
            ) : (
              <>
                <rect x={x - NS / 2} y={by} width={NS} height={NS} className={s.nodeOn} />
                <text x={x} y={by + NS / 2 + 6} textAnchor="middle" className={s.nodeTextOn}>
                  {qLabel(t)}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ---------- スマホ: 扇形（今いる分かれ道から選べる枝を出す） ----------
function SpRoute({ picks, phase, growing, reduced, onHere }: RouteProps) {
  const { path, kids, pastKids } = fanLayout(picks);
  const NS = FAN.NS;
  const flashing = phase.kind === "arrive" && !reduced;
  const choosing = phase.kind === "grow" || phase.kind === "blink" ? phase.choice : null;
  const nextNode = choosing !== null ? fanLayout([...picks, choosing]).path.at(-1) : undefined;
  const bottom = Math.max(...[...path, ...kids, ...(nextNode ? [nextNode] : [])].map((n) => n.y));
  const H = bottom + NS / 2 + (kids.length ? 40 : 12);

  return (
    <svg className={s.routeSp} viewBox={`0 0 ${FAN.W} ${H}`} role="img" aria-label="あなたのルートの図" xmlns="http://www.w3.org/2000/svg">
      {/* 選ばなかった枝（途中まで） */}
      {pastKids.map((ks, i) =>
        ks.map((k, j) =>
          j === picks[i] ? null : <path key={`${i}-${j}`} className={s.ghostStatic} d={squaresPath(partial(dotsAlong(fanEdge(path[i], k), FAN.STEP)), 2.5)} />
        )
      )}
      {/* 今いる分かれ道から選べる枝 */}
      {kids.map((k, j) => (
        <g key={`kid-${j}`}>
          <path className={s.ghostStatic} d={squaresPath(dotsAlong(fanEdge(path[path.length - 1], k), FAN.STEP), 2.5)} />
          {choosing !== j && (
            <>
              <rect x={k.x - NS / 2} y={k.y - NS / 2} width={NS} height={NS} className={s.nodeQ} />
              <text x={k.x} y={k.y + 4} textAnchor="middle" className={s.nodeTextSp}>
                ?
              </text>
            </>
          )}
          <text x={k.x} y={k.y + NS / 2 + 14} textAnchor="middle" className={s.edgeLabelSp}>
            {twoLines(NODES[path[path.length - 1].target as NodeId].choices[j].short).map((line, li) => (
              <tspan key={li} x={k.x} dy={li ? 13 : 0}>
                {line}
              </tspan>
            ))}
          </text>
        </g>
      ))}
      {/* 通った道 */}
      {path.slice(1).map((k, i) => (
        <path
          key={`own-${i}`}
          className={flashing ? s.flash : undefined}
          style={flashing ? { animationDelay: `${i * 140}ms` } : undefined}
          d={squaresPath(cellsAlong(fanEdge(path[i], k), FAN.STEP), 4)}
        />
      ))}
      {growing && phase.kind === "grow" && <Growing pts={growing.sp} n={phase.n} size={4} reduced={reduced} />}
      {growing && phase.kind === "blink" && <path d={squaresPath(growing.sp, 4)} />}
      {[...path, ...(nextNode && phase.kind === "blink" ? [nextNode] : [])].map((k, i, all) => {
        const last = i === all.length - 1;
        const blink = last && phase.kind === "blink" && !reduced;
        const isResult = typeof k.target === "number";
        return (
          <g key={`node-${i}`} className={blink ? s.blink2 : isResult && flashing ? s.arriveBox : undefined}>
            {last && phase.kind === "ask" ? (
              // 今いる箱（青いQのブロック）も YOU ARE HERE も、押すと選択肢へ
              <HereLink onHere={onHere}>
                <rect x={k.x - NS / 2} y={k.y - NS / 2} width={NS} height={NS} className={s.nodeOn} />
                <text x={k.x} y={k.y + 4} textAnchor="middle" className={s.nodeTextOnSp}>
                  {qLabel(k.target)}
                </text>
                <text x={k.x + NS / 2 + 8} y={k.y + 4} className={s.hereSp}>
                  {"< YOU ARE HERE"}
                </text>
              </HereLink>
            ) : (
              <>
                <rect x={k.x - NS / 2} y={k.y - NS / 2} width={NS} height={NS} className={s.nodeOn} />
                <text x={k.x} y={k.y + 4} textAnchor="middle" className={s.nodeTextOnSp}>
                  {qLabel(k.target)}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
