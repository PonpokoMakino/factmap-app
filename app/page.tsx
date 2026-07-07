"use client";

import { useEffect, useState } from "react";
import {
  srcShort,
  safe,
  fmtTime,
  type Ev,
  type EventsData,
  type MapsData,
  type TransData,
  type NeutralData,
} from "@/lib/factmap";

export default function Home() {
  const [events, setEvents] = useState<Ev[]>([]);
  const [mapped, setMapped] = useState<Set<string>>(new Set());
  const [trans, setTrans] = useState<Record<string, string>>({});
  const [neutral, setNeutral] = useState<Record<string, string>>({});
  const [showOrig, setShowOrig] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    Promise.all([
      fetch("/data/out-events.json").then((r) => {
        if (!r.ok) throw new Error("no events");
        return r.json() as Promise<EventsData>;
      }),
      fetch("/data/out-maps.json")
        .then((r) => (r.ok ? (r.json() as Promise<MapsData>) : { maps: [] }))
        .catch(() => ({ maps: [] as MapsData["maps"] })),
      fetch("/data/out-translations.json")
        .then((r) => (r.ok ? (r.json() as Promise<TransData>) : { translations: {} }))
        .catch(() => ({ translations: {} })),
      fetch("/data/out-headlines.json")
        .then((r) => (r.ok ? (r.json() as Promise<NeutralData>) : { headlines: {} }))
        .catch(() => ({ headlines: {} })),
    ])
      .then(([ev, mp, tr, nh]) => {
        setEvents(ev.events || []);
        setMapped(new Set((mp.maps || []).map((m) => m.headline)));
        setTrans(tr.translations || {});
        setNeutral(nh.headlines || {});
        setState("ready");
      })
      .catch(() => setState("error"));
  }, []);

  const headOf = (e: Ev) =>
    showOrig ? e.headline : neutral[e.headline] || trans[e.headline] || e.headline;

  const hasNeutral = Object.keys(neutral).length > 0;

  return (
    <div className="wrap">
      <a className="support-pill" href="/pricing?via=home-header">
        ⭐ サポーター<span style={{ fontWeight: 400 }}>｜初月無料</span>
      </a>
      <div className="title">
        ファクトマップ<span className="ver">ホーム v0.1</span>
      </div>
      <p className="lead">
        最新の出来事を、声の大きさでなく「<b>何社が独立に報じたか</b>」で並べています。
      </p>
      <div className="banner">
        <span aria-hidden="true">⚠️</span> これは試作です。最新の出来事は配信RSSから
        <b>見出しだけ</b>を取り込み・束ねたもの（本文は溜めません）。各社の元記事はリンクから読めます。論点の地図（事実／立場）は「分析済みトピック」で試せます。
      </div>

      <div className="sec-h">最新の出来事（独立報道社数順）</div>
      {hasNeutral && (
        <div style={{ margin: "0 0 10px" }}>
          <button className="toggle-btn" onClick={() => setShowOrig((v) => !v)}>
            {showOrig ? "中立見出しで表示" : "原見出しで表示"}
          </button>
          <span className="note" style={{ margin: "0 0 0 8px" }}>
            既定は評価語を除いた「中立見出し」です（先入観を防ぐため）。
          </span>
        </div>
      )}

      {state === "loading" && <div className="empty">読み込み中…</div>}
      {state === "error" && (
        <div className="empty">
          最新の出来事データがまだありません。
          <br />
          データの取り込みが済むと、ここに最新の出来事が並びます。
        </div>
      )}
      {state === "ready" && events.length === 0 && (
        <div className="empty">出来事がありません。</div>
      )}
      {state === "ready" &&
        events.map((e, i) => {
          const multi = e.independentSources >= 2;
          const head = headOf(e);
          const ja = trans[e.headline];
          const time = fmtTime(e.time);
          return (
            <div className="ev" key={i}>
              <div className="ev-top">
                <span className={"vol" + (multi ? "" : " vol-mute")}>
                  {e.independentSources}社が報道
                  {e.count > e.independentSources ? `（${e.count}本）` : ""}
                </span>
                {e.hasPrimary && (
                  <span className="vol" style={{ color: "var(--accent)", borderColor: "var(--accent)" }}>
                    一次情報あり
                  </span>
                )}
                <span className="ev-sources">{(e.sources || []).map(srcShort).join("・")}</span>
                {time && <span className="ev-sources">{time}</span>}
              </div>
              <div className="ev-head">{head}</div>
              {showOrig && ja && (
                <span className="ev-orig">
                  <span aria-hidden="true">🌐</span> 日本語訳: {ja.slice(0, 60)}
                </span>
              )}
              {!showOrig && head !== e.headline && (
                <span className="ev-orig">
                  {ja ? "🌐 " : ""}原見出し: {e.headline.slice(0, 60)}
                </span>
              )}
              <div className="ev-links">
                {(e.members || []).map((m, j) => (
                  <a key={j} href={safe(m.link)} target="_blank" rel="noopener noreferrer">
                    {srcShort(m.source)}
                    {m.linkKind === "data" ? "の元データ(XML)" : "の記事"}
                    <span className="arr" aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
              {mapped.has(e.headline) && (
                <a className="maplink" href={`/e/${encodeURIComponent(e.slug || "")}`}>
                  論点マップを見る（争点・事実・立場）→
                </a>
              )}
            </div>
          );
        })}

      <p className="note">
        ※「独立報道社数」は重要度をはかる物差しの一つです。並び順は正しさ・多数派を意味しません。1社が何本も出しても“1社”と数えます（声の大きさで水増ししないため）。
      </p>

      <div className="support-banner">
        広告ゼロ・追跡ゼロで運営しています。月150円のサポーターが、世界のニュースの翻訳と運営費を支えています。
        <b>事実を読むのはずっと無料</b>のまま変わりません。
        <a href="/pricing?via=home-bottom">初月無料でサポーターになる →</a>
        <span style={{ color: "var(--ink-3)" }}>（いつでも解約できます）</span>
      </div>

      <div className="sec-h">分析済みトピック（司書型の論点マップ・試作）</div>
      <a className="topic" href="/topics">
        <span className="t">政治・消費税ほか 6トピック＋実例</span>
        <span className="go">論点マップを見る →</span>
      </a>

      <div className="sec-h">料金</div>
      <a className="topic" href="/pricing?via=home-card">
        <span className="t">事実は無料・世界の言語などは月150円のサポーター</span>
        <span className="go">料金を見る →</span>
      </a>

      <div className="sec-h">このアプリについて</div>
      <a className="topic" href="/about">
        <span className="t">目的・仕組み・中立の約束・限界（透明性）</span>
        <span className="go">読む →</span>
      </a>
    </div>
  );
}
