"use client";

// 料金ページ＝prototype/pricing.html のReact移植。
// 導線別計測（収益化エンジン§4）：?via=<導線名> を Stripe Payment Link の client_reference_id へ渡す。
// 「誰が」は記録しない・「どこから」だけ＝追跡ゼロのプライバシーポリシーと両立。

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

// Stripe決済リンク（2026-07-07 本番Payment Link・牧野様GO・真矢ミキ統括立会い）
const STRIPE_LINK = "https://buy.stripe.com/fZudRabixcrPbcf35z9fW00";

function PricingBody() {
  const sp = useSearchParams();
  const via = (sp.get("via") || "direct").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "direct";

  const startSubscribe = () => {
    window.location.href =
      STRIPE_LINK + (STRIPE_LINK.includes("?") ? "&" : "?") + "client_reference_id=" + encodeURIComponent(via);
  };

  return (
    <div className="wrap">
      <a className="back" href="/">← ホームへ</a>
      <div className="title">料金</div>
      <p className="lead">
        事実を読むこと・論点マップを見ることは<b>ずっと無料</b>。世界中の言語で読む等の便利機能だけが、月150円のサポーターです。
      </p>
      <div className="banner">
        決済は Stripe の安全なページで行われます（カード情報は当サービスを経由しません）。
        <b>初月30日間は無料</b>・その後は月150円・<b>解約はいつでもワンクリック</b>です。
      </div>

      <div className="plans">
        <div className="plan">
          <div className="plan-name">無料プラン</div>
          <div className="plan-price">
            ¥0<small> / ずっと</small>
          </div>
          <div className="plan-tag">中立の核・全員に平等</div>
          <ul className="feat">
            <li>事実を読む（出典つき・原文リンク）</li>
            <li>論点マップ（事実・争点・立場）</li>
            <li>日本語で読む</li>
            <li>独立報道社数で並ぶタイムライン</li>
            <li className="muted">世界の言語への翻訳</li>
            <li className="muted">広告非表示</li>
          </ul>
          <button className="btn" disabled>
            いま使っているプラン
          </button>
        </div>
        <div className="plan featured">
          <div className="plan-name">サポーター</div>
          <div className="plan-price">
            ¥150<small> / 月</small>
          </div>
          <div className="plan-tag">初月無料・紹介でずっと無料に</div>
          <ul className="feat">
            <li>
              <b>世界中の言語への翻訳</b>（各国のニュースを日本語で／日本のニュースを各言語で）
            </li>
            <li>広告を非表示</li>
            <li>高度な整理（並べ替え・絞り込み・PDF/Excel出力）</li>
            <li>新機能の先行利用</li>
            <li>＝中立インフラを支えるサポーター</li>
          </ul>
          <button className="btn primary" onClick={startSubscribe}>
            初月無料で始める
          </button>
        </div>
      </div>
      <p className="note">
        ※サポーターでも<b>見られる事実・意見は無料プランと同じ</b>です。お金で「見られる事実・発言力」は変わりません（中立の平等アクセス）。変わるのは便利さだけ。
        <br />
        ※便利機能は<b>30日間お試し無料</b>→その後サポーター。<b>事実を読むこと・論点マップは30日後もずっと無料</b>（事実にペイウォールはかけません）。解約はいつでも簡単に。
      </p>

      <div className="sec-h">紹介でずっと無料に（あなたの招待）</div>
      <div className="refer">
        <div className="refer-note">
          あなたの招待コード：<span className="mock">デモ表示（登録機能の実装後に実データになります）</span>
        </div>
        <div className="refer-code">FACT-7K2P</div>
        <div className="refer-note">
          <b>1人が登録するごとに +1ヶ月無料</b>（紹介された人も初月無料）。累積で最大12ヶ月まで。
        </div>
        <div className="bar">
          <span style={{ width: "25%" }} />
        </div>
        <div className="refer-note">
          いま <b>3</b> 人紹介済み → <b>来月まで無料</b>（あと9ヶ月分まで貯められます）。
        </div>
      </div>
      <p className="note">
        ※バランス設定（紹介1人=1ヶ月無料・累積上限12ヶ月）は試作値です。実データを見ながら調整します。
        <br />
        狙い：安く広く（薄利多売）＋口コミで広げる。核は無料なので、紹介された人もまず無料で中立な事実に触れられます。
      </p>

      <p className="note" style={{ marginTop: 22, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
        <a href="/legal.html" style={{ color: "var(--accent)" }}>
          特定商取引法に基づく表記・利用規約・プライバシーポリシー
        </a>
        ／解約はいつでも簡単にできます（ダークパターン禁止）。
      </p>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<div className="wrap"><div className="empty">読み込み中…</div></div>}>
      <PricingBody />
    </Suspense>
  );
}
