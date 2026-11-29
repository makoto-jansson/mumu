// 結果の画面の ROUTE.MAP の中身: 木の全体と10通りの結果カード（Figma 138:901 の下段 / スマホ 140:2126）。
// 自分のルートは太い実線、ほかのルートは点線。ほかの結果カードは押すと、その結果のページへ。
// PC は上から下へ（結果が横に10並ぶ）、スマホは左から右へ（結果が縦に10並ぶ）。CSS でどちらかを出す。

import Link from "next/link";
import { NODES, RESULTS, pad2, resultPath, type NodeId } from "@/lib/shindan";
import { EDGES, PC, SP, cellsAlong, dotsAlong, edgeKey, ownEdgeKeys, pcEdge, pcPos, spEdge, spHeight, spPos, squaresPath } from "@/lib/shindanRoute";
import DotArt from "./DotArt";
import s from "./shindan.module.css";

const NODE_IDS = Object.keys(NODES) as NodeId[];
const qLabel = (id: NodeId) => `Q${NODES[id].depth + 1}`;

function Cards({ no, sp }: { no: number; sp?: boolean }) {
  return (
    <ol className={sp ? s.cardsSp : s.cards}>
      {RESULTS.map((r) => {
        const own = r.no === no;
        const body = (
          <>
            <DotArt no={r.no} className={s.cardArt} />
            <span className={s.cardText}>
              <span className={s.cardNo}>NO.{pad2(r.no)}</span>
              <span className={s.cardTitle}>
                {sp ? (
                  r.title
                ) : (
                  <>
                    {r.title.split("の")[0]}の<br />
                    {r.title.split("の").slice(1).join("の")}
                  </>
                )}
              </span>
              <span className={s.cardCountry}>{r.country}</span>
            </span>
            <span className={s.cardGo} aria-hidden="true">
              {own ? "YOU" : sp ? "→" : "見る →"}
            </span>
          </>
        );
        return (
          <li key={r.no} className={s.cardCell}>
            {own ? (
              <span className={`${s.card} ${s.cardOwn}`} aria-current="page">
                {body}
                <span className={s.srOnly}>（あなたの結果）</span>
              </span>
            ) : (
              <Link href={resultPath(r.no)} className={s.card} data-no={r.no}>
                {body}
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function FullTree({ no }: { no: number }) {
  const own = ownEdgeKeys(no);
  const ownNodes = new Set<string>(["Q1", ...[...own].map((k) => k.split(">")[1])]);
  const others = EDGES.filter((e) => !own.has(edgeKey(e)));
  const mine = EDGES.filter((e) => own.has(edgeKey(e)));

  return (
    <div className={s.tree}>
      {/* ---------- PC ---------- */}
      <div className={s.treePc}>
        <svg className={s.treeSvg} viewBox={`0 0 ${PC.W} ${PC.LEAF_TOP}`} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          {others.map((e, i) => (
            <path key={edgeKey(e)} className={s.ghost} style={{ animationDelay: `${i * 60}ms` }} d={squaresPath(dotsAlong(pcEdge(e.from, e.to), PC.STEP), 3)} />
          ))}
          {mine.map((e) => (
            <path key={edgeKey(e)} d={squaresPath(cellsAlong(pcEdge(e.from, e.to), PC.STEP), 6)} />
          ))}
          {NODE_IDS.map((id) => {
            const [x, y] = pcPos(id);
            const on = ownNodes.has(id);
            return (
              <g key={id}>
                <rect x={x - PC.NS / 2} y={y - PC.NS / 2} width={PC.NS} height={PC.NS} className={on ? s.nodeOn : s.nodeOff} />
                <text x={x} y={y + 5} textAnchor="middle" className={on ? s.nodeTextOn : s.nodeText}>
                  {qLabel(id)}
                </text>
              </g>
            );
          })}
          {/* 選んだ答えの言葉（分かれ道の右上と、結果カードの上） */}
          {EDGES.map((e) => {
            const on = own.has(edgeKey(e));
            if (typeof e.to === "string") {
              const [x, y] = pcPos(e.to);
              return (
                <text key={edgeKey(e)} x={x + PC.NS / 2 + 6} y={y - PC.NS / 2 - 4} className={on ? s.edgeLabelOn : s.edgeLabel}>
                  {e.short}
                </text>
              );
            }
            const [x, y] = pcPos(e.to);
            return (
              <g key={edgeKey(e)}>
                <rect x={x - 52} y={y - 34} width={104} height={18} className={s.labelBg} />
                <text x={x} y={y - 21} textAnchor="middle" className={on ? s.leafLabelOn : s.leafLabel}>
                  {e.short}
                </text>
              </g>
            );
          })}
        </svg>
        <Cards no={no} />
      </div>

      {/* ---------- スマホ ---------- */}
      <div className={s.treeSp}>
        <svg className={s.treeSvgSp} width={SP.W} height={spHeight()} viewBox={`0 0 ${SP.W} ${spHeight()}`} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          {others.map((e, i) => (
            <path key={edgeKey(e)} className={s.ghost} style={{ animationDelay: `${i * 60}ms` }} d={squaresPath(dotsAlong(spEdge(e.from, e.to), SP.STEP), 2.5)} />
          ))}
          {mine.map((e) => (
            <path key={edgeKey(e)} d={squaresPath(cellsAlong(spEdge(e.from, e.to), SP.STEP), 4)} />
          ))}
          {NODE_IDS.map((id) => {
            const [x, y] = spPos(id);
            const on = ownNodes.has(id);
            return (
              <g key={id}>
                <rect x={x - SP.NS / 2} y={y - SP.NS / 2} width={SP.NS} height={SP.NS} className={on ? s.nodeOn : s.nodeOff} />
                <text x={x} y={y + 3.5} textAnchor="middle" className={on ? s.nodeTextOnSp : s.nodeTextSp}>
                  {qLabel(id)}
                </text>
              </g>
            );
          })}
        </svg>
        <Cards no={no} sp />
      </div>

      <ul className={s.legend} aria-hidden="true">
        <li>
          <i className={s.legendOwn} />
          あなたのルート
        </li>
        <li>
          <i className={s.legendGhost} />
          ほかのルート（結果を押すと、その診断結果が見られます）
        </li>
      </ul>
    </div>
  );
}
