// 予約公開（2026-12-22）。
//
// 1. publishedAt が「いま」より先の記事は、ビルドから丸ごと外す（記事ページ・一覧・フィード・サイトマップのどれにも出ない）。
//    決まった時刻に .github/workflows の schedule がビルドすると、そこで初めて出る。
//    だれかが途中で別の用事のデプロイをしても、時刻より前には出ない。
// 2. GATES に入れた記事は、時刻が来ても「相手のページが本当に使える」時だけ出す。
//    だめなら出さずに終わり、次の schedule でもう一度確かめる。一度出た記事は、あとで相手が止まっても消さない。
// 3. 出ていない記事へのリンクを含む段落は、ほかの記事からも外す（リンク切れを出さない）。
//
// 手元の確認：BLOG_NOW=2027-01-01T09:00:00+09:00（いまの時刻を偽る）／BLOG_GATE=open|closed（門の答えを決める）
// どちらも GitHub Actions では指定しない。

import type { RawPost } from '../types/Post'

const SITE = 'https://miura-diving.com'

/** slug → 出してよいか */
const GATES: Record<string, () => Promise<boolean>> = {
  // 海の福袋の紹介：福袋のページが実際に販売中のときだけ出す
  'umi-no-fukubukuro-2027-01-01': fukubukuroOpen,
}

/** この日時を過ぎたら、記事の頭に一言出す（受付の終わった案内を、いまの話と読まれないように） */
const NOTICES: Record<string, { from: string; text: string }> = {
  'umi-no-fukubukuro-2027-01-01': {
    from: '2027-01-12T00:00:00+09:00',
    text: '「海の福袋 2027」の受け付けは、2027年1月11日で終わりました。この記事は、受け付け中に書いたものです。',
  },
}

function now(): number {
  const fake = import.meta.env.BLOG_NOW
  const t = fake ? Date.parse(fake) : Date.now()
  if (Number.isNaN(t)) throw new Error(`BLOG_NOW が日時として読めません: ${fake}`)
  return t
}

export function noticeFor(slug: string): string | undefined {
  const n = NOTICES[slug]
  return n && now() >= Date.parse(n.from) ? n.text : undefined
}

async function get(url: string): Promise<Response | undefined> {
  try {
    return await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, { signal: AbortSignal.timeout(20000) })
  } catch {
    return undefined
  }
}

async function fukubukuroOpen(): Promise<boolean> {
  const page = await get(`${SITE}/fukubukuro/`)
  if (page?.status !== 200) return false
  const sale = await get(`${SITE}/fukubukuro/api.php?a=sale`)
  if (sale?.status !== 200) return false
  const info = await sale.json().catch(() => undefined)
  return info?.phase === 'open' && info?.selling === true
}

async function gateOpen(slug: string): Promise<boolean> {
  const forced = import.meta.env.BLOG_GATE
  if (forced) return forced === 'open'
  if (await GATES[slug]()) return true
  // もう出ている記事は、そのまま残す
  return (await get(`${SITE}/blog/${slug}/`))?.status === 200
}

function linksTo(block: any, slugs: string[]): boolean {
  return (block?.markDefs || []).some((d: any) => typeof d?.href === 'string' && slugs.some((s) => d.href.includes(`/blog/${s}`)))
}

export async function onlyPublished(posts: RawPost[]): Promise<RawPost[]> {
  const t = now()
  const hidden: string[] = []
  for (const p of posts) {
    if (Date.parse(p.publishedAt || p._createdAt) > t) hidden.push(p.slug)
    else if (GATES[p.slug] && !(await gateOpen(p.slug))) hidden.push(p.slug)
  }
  // GitHub の記録は公開されているので、何本かだけを書く（記事の名前は書かない）
  console.log(`[schedule] まだ出さない記事: ${hidden.length}本`)
  if (!hidden.length) return posts
  return posts
    .filter((p) => !hidden.includes(p.slug))
    .map((p) => (p.body?.some((b) => linksTo(b, hidden)) ? { ...p, body: p.body.filter((b) => !linksTo(b, hidden)) } : p))
}
