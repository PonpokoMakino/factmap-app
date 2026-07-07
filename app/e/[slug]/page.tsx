"use client";

// 論点マップ（生ニュース）＝prototype/detail.html のReact移植。
// 構成＝事実→争点→立場（2026-07-07 牧野様確定）：まず検証可能な事実＝合意できる土台、そこから「何が割れているか」へ。

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { srcShort, safe } from "@/lib/factmap";

type Src = { ty?: string; l?: string; actor?: string };
type Fact = { t: string; span?: string; src?: Src[] };
type Position = {
  actor?: string;
  stance?: string;
  claim?: string;
  span?: string;
  reason?: string;
  premises?: number[];
  counters?: number[];
  src?: Src[];
};
type MapDetail = {
  headline: string;
  slug?: string;
  independentSources: number;
  sources?: string[];
  links?: { source: string; link: string }[];
  issue?: string;
  stasis?: string;
  facts?: Fact[];
  positions?: Position[];
  consensus?: string;
  note?: string;
  audit?: { changed?: boolean; issues?: string[] };
};

const SRC_TY: Record<string, [string, string]> = {
  prim: ["一次情報", "var(--dot-prim)"],
  wire: ["通信社", "var(--dot-wire)"],
  press: ["報道機関", "var(--dot-press)"],
  op: ["意見・SNS", "var(--dot-op)"],
};
const STANCE_HEAD: Record<string, string> = {
  support: "賛成寄りの見方",
  attack: "反対寄りの見方",
  neutral: "中立・留保",
};
const NUM = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮";

function stanceClass(s?: string) {
  return s === "support" || s === "attack" ? s : "neutral";
}

function Chips({ src }: { src?: Src[] }) {
  if (!src || !src.length) return null;
  return (
    <div className="chips">
      {src.map((s, i) => {
        const d = SRC_TY[s.ty || "press"] || SRC_TY.press;
        return (
          <span className="chip" key={i}>
            <span className="dot" style={{ background: d[1] }} />
            {(s.l || s.actor || "出典") + "・" + d[0]}
          </span>
        );
      })}
    </div>
  );
}

export default function MapPage() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params.slug || "");
  const [m, setM] = useState<MapDetail | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "notfound">("loading");

  useEffect(() => {
    fetch("/data/out-maps.json")
      .then((r) => r.json())
      .then((d: { maps: MapDetail[] }) => {
        const hit = (d.maps || []).find((x) => (x.slug || "") === slug);
        if (hit) {
          setM(hit);
          setState("ready");
        } else setState("notfound");
      })
      .catch(() => setState("notfound"));
  }, [slug]);

  return (
    <div className="wrap">
      <a className="support-pill" href="/pricing?via=detail-header">
        ⭐ サポーター<span style={{ fontWeight: 400 }}>｜初月無料</span>
      </a>
      <a className="back" href="/">← ホーム（出来事一覧）へ</a>
      <div className="title">論点マップ（生ニュース・試作）</div>
      <p className="lead">
        取り込んだ実ニュースを、事実→争点→立場の地図に。事実はAIが自前の言葉で書き直し、各立場は「誰が述べたか」を明示します（アプリは裁定しません）。
      </p>

      {state === "loading" && <div className="empty">読み込み中…</div>}
      {state === "notfound" && (
        <div className="empty">
          この出来事の論点マップが見つかりませんでした。
          <br />
          <a href="/" style={{ color: "var(--accent)" }}>ホームへ戻る →</a>
        </div>
      )}

      {state === "ready" && m && (
        <div className="map">
          <div>
            <span className="vol">{m.independentSources}社が報道</span>
            <span className="src-line">{(m.sources || []).map(srcShort).join("・")}</span>
            {m.stasis && <span className="src-line">｜争点の種類: {m.stasis}</span>}
          </div>
          <div className="warn">
            <span aria-hidden="true">⚠️</span> 配信RSSの見出し・スニペットからAIが構造化した試作です（本文は未使用＝内容は浅め／本番は一次情報で厚くします）。
          </div>

          <div className="sec">事実の背骨（合意できる土台・AIが自前の言葉で再記述）</div>
          {(m.facts || []).length ? (
            (m.facts || []).map((f, i) => (
              <div className="fact" key={i}>
                <span style={{ color: "var(--ink-3)", marginRight: 4 }}>{NUM[i] || i + 1}</span>
                {f.t}
                <Chips src={f.src} />
              </div>
            ))
          ) : (
            <div className="fact" style={{ color: "var(--ink-3)" }}>（抽出された事実なし）</div>
          )}

          <div className="issue" style={{ marginTop: 14 }}>
            <span className="q">争点</span>
            {m.issue || m.headline}
          </div>

          {(m.positions || []).length ? (
            <>
              <div className="sec">立場（誰がどう述べたか）</div>
              {(m.positions || []).map((p, pi) => {
                const c = stanceClass(p.stance);
                const premises = p.premises || [];
                const counters = p.counters || [];
                return (
                  <div className={"stance " + c} key={pi}>
                    <div className="stance-h">{STANCE_HEAD[c]}</div>
                    <div className="stance-c">{p.claim}</div>
                    <div className="stance-actor">— {p.actor || "（特定度・低）"}</div>
                    {(premises.length > 0 || counters.length > 0) && (
                      <div style={{ marginTop: 3 }}>
                        {premises.length > 0 && (
                          <span className="rel-tag">
                            前提: 事実{premises.map((i) => NUM[i] || i + 1).join("")}
                          </span>
                        )}
                        {counters.map((ci) => {
                          const t = (m.positions || [])[ci];
                          return t ? (
                            <span className="rel-tag" key={ci}>
                              ↩ {(t.actor || "別の立場").slice(0, 12)}の立場への応答
                            </span>
                          ) : null;
                        })}
                      </div>
                    )}
                    <Chips src={p.src} />
                  </div>
                );
              })}
            </>
          ) : (
            <div className="note">論調の対立はほとんどありません＝事実合意型の出来事です。</div>
          )}

          {m.consensus && <div className="consensus">{m.consensus}</div>}

          {(m.links || []).length > 0 && (
            <div className="links">
              {(m.links || []).map((l, i) => (
                <a key={i} href={safe(l.link)} target="_blank" rel="noopener noreferrer">
                  {srcShort(l.source)}の元記事 ↗
                </a>
              ))}
            </div>
          )}

          {m.audit && (m.audit.changed || (m.audit.issues || []).length > 0) && (
            <div className="audit-badge" title={(m.audit.issues || []).join(" / ")}>
              🧰 中立検品済み（抽出→機械検査→別AIによる監査の三段。マウスオーバーで修正記録）
            </div>
          )}
        </div>
      )}

      <p className="note">
        ※「立場」の色・並びは正しさ・多数派を意味しません。事実合意型の出来事には立場が出ません（賛否が割れていない）。
      </p>

      <div className="support-banner">
        広告ゼロ・追跡ゼロで運営しています。月150円のサポーターが、世界のニュースの翻訳と運営費を支えています。
        <b>事実を読むのはずっと無料</b>のまま変わりません。
        <a href="/pricing?via=detail-bottom">初月無料でサポーターになる →</a>
        <span style={{ color: "var(--ink-3)" }}>（いつでも解約できます）</span>
      </div>
    </div>
  );
}
