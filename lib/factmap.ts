// ファクトマップ 共通データ型・ヘルパー（home/detail/topics で再利用）
// プロトタイプ（prototype/*.html）のロジックを移植。データ形は out-*.json と同一。

export type Member = {
  title: string;
  link: string;
  source: string;
  snippet?: string;
  ty?: string;
  linkKind?: string;
};

export type Ev = {
  headline: string;
  slug?: string;
  time?: string;
  independentSources: number;
  sources: string[];
  count: number;
  hasPrimary?: boolean;
  members: Member[];
};

export type EventsData = { rankedAt?: string; events: Ev[] };
export type MapItem = { headline: string; slug?: string };
export type MapsData = { maps: MapItem[] };
export type TransData = { translations: Record<string, string> };
export type NeutralData = { headlines: Record<string, string> };

// 媒体名の短縮表示（新フィード追加時はここに1行足すだけ）
const SRC_SHORT: Record<string, string> = {
  "NHK 主要ニュース": "NHK",
  "Yahoo!ニュース 主要": "Yahoo",
  "時事ドットコム": "時事",
  "BBC World": "BBC",
  "Al Jazeera": "AlJazeera",
  "気象庁 地震・火山": "気象庁",
  "気象庁 気象警報・注意報": "気象庁",
};

export function srcShort(s: string): string {
  return SRC_SHORT[s] || String(s || "");
}

// http(s) 以外のURLは無害化（javascript: 等の混入を防ぐ）
export function safe(u?: string): string {
  return typeof u === "string" && /^https?:\/\//i.test(u) ? u : "#";
}

export function fmtTime(t?: string): string {
  const d = new Date(t || "");
  if (isNaN(d.getTime())) return "";
  const mm = d.getMonth() + 1;
  const dd = d.getDate();
  const h = ("0" + d.getHours()).slice(-2);
  const m = ("0" + d.getMinutes()).slice(-2);
  return `${mm}/${dd} ${h}:${m}`;
}
