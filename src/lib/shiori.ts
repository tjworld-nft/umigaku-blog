// 記事の途中の「しおり」の札。
//
// 本文を読んでいる間、次の一歩がどこにも無かった（最初の相談ボタンは記事の終わり）。
// 記事の話に合う札を1つだけ、本文の後ろ半分の見出しの前に置く。行き先は本体の「しおり」のページ。
// ・合うページが無い記事（リフレッシュ・ファン・スノーケリング）には出さない。ページができたら足す。
// ・「お店から」の記事には出さない（福袋・年始のあいさつなど、話がちがうため）。

import { SITE } from './site'
import type { CategoryId } from './categories'

export interface ShioriCard {
  paper: 'license' | 'trial' | 'guide' | 'aow' | 'sp'
  img: string
  w: number
  h: number
  label: string
  title: string[]
  go: string
  href: string
}

const card = (
  paper: ShioriCard['paper'], w: number, h: number, label: string, title: string[], go: string, path: string,
): ShioriCard => ({ paper, img: `cover-${paper}`, w, h, label, title, go, href: `${SITE}${path}` })

const CARDS = {
  license: card('license', 720, 558, 'ライセンス講習のしおり', ['行けそうな日に、', '丸を。'], '2日間のしおりを開く', '/license/'),
  trial: card('trial', 720, 684, '体験ダイビングのしおり', ['行けそうな日に、', '丸を。'], 'その日のしおりを開く', '/trial-diving/'),
  guide: card('guide', 720, 551, 'はじめてのしおり', ['体験か、', 'ライセンスか。'], 'くらべてみる', '/beginner-guide/'),
  aow: card('aow', 720, 511, 'アドバンス講習のしおり', ['3本は、', 'えらべます。'], '潜りたい3本に丸を', '/advanced/'),
  sp: card('sp', 720, 621, 'スペシャルティ講習のしおり', ['やってみたい', 'ことに、丸を。'], '12の講習を見る', '/specialty/'),
}

/** ドライスーツ・浮力・夜の海など、1つの技を習う話はスペシャルティへ */
const SKILL = /ドライスーツ|中性浮力|浮力|ウェイト|ウエイト|ナイト|水中写真|カメラ|エンリッチ|ディープ|ナビゲーション|スペシャルティ/

export function shioriFor(category: CategoryId, course: string, title: string): ShioriCard | undefined {
  if (category === 'news') return undefined
  if (/ファンダイビング/.test(title) && !/アドバンス|AOW|ライセンス講習/.test(title)) return undefined
  if (course === 'OWDライセンス') return CARDS.license
  if (course === '体験ダイビング') return CARDS.trial
  if (course === 'AOWライセンス') return SKILL.test(title) && !/アドバンス|AOW/.test(title) ? CARDS.sp : CARDS.aow
  if (category === 'beginner' && !course) return CARDS.guide
  return undefined
}

/** 本文を、札を入れる所で2つに分ける。大見出しが3つより少ない短い記事には入れない。 */
export function splitForCard(html: string): [string, string] | undefined {
  const at = [...html.matchAll(/<h2[\s>]/g)].map((m) => m.index ?? 0)
  if (at.length < 3) return undefined
  const half = html.length * 0.45
  const cut = at.slice(1).find((i) => i >= half) ?? at[at.length - 1]
  return [html.slice(0, cut), html.slice(cut)]
}
