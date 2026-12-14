// 記事の下に出す「相談と次の一歩」。カテゴリごとに、読んだ人が次に見たいページへつなぐ。
// 以前は各記事の本文の末尾に、同じ紹介文とリンク集が手書きで入っていた（61本）。
// 料金などの数字はここに書かない（変わったときに直し忘れるため。リンク先のページが正）。

import { getCategory, type CategoryId } from './categories'

interface Ask {
  title: string
  text: string
  links: { label: string; sub?: string; href: string }[]
}

const LICENSE = { label: 'ダイビングライセンスの料金と流れ', sub: 'オープンウォーター講習', href: '/license/' }
const ADVANCED = { label: 'アドバンス講習（AOW）', sub: 'ディープ・ナビゲーションほか5ダイブ', href: '/advanced/' }
const BEGINNER = { label: '初心者ガイド', sub: '体験とライセンス、どちらから始めるか', href: '/beginner-guide/' }
const TRIAL = { label: '体験ダイビング', sub: 'ライセンスなしで潜る半日', href: '/trial-diving/' }
const FUN = { label: 'ファンダイビング', sub: '城ヶ島のビーチ・宮川湾のボート', href: '/fun-diving/' }
const REFRESH = { label: 'リフレッシュダイビング', sub: '久しぶりに潜る方へ', href: '/refresh/' }
const SPECIALTY = { label: 'スペシャルティ講習', sub: '中性浮力・ドライスーツ・ディープなど', href: '/specialty/' }
const SEALIFE = { label: '海の生き物図鑑', sub: '三浦の海で出会える生き物', href: '/sea-life/' }
const WINTER = { label: '秋冬のダイビング', sub: '透明度が上がる季節の三浦', href: '/winter-diving/' }
const BUDDY = { label: 'お友達紹介（バディ割）', href: '/buddy/' }

export const ASK: Record<CategoryId, Ask> = {
  beginner: {
    title: '気になることは、LINEでそのまま聞いてください。',
    text: '「泳ぎが苦手でも大丈夫？」「一人でも行ける？」など、申し込む前の質問だけでも大丈夫です。',
    links: [LICENSE, BEGINNER, TRIAL],
  },
  license: {
    title: '講習の日程は、LINEで聞くのがいちばん早いです。',
    text: '空いている日のこと、泳ぎや耳抜きの心配など、申し込む前の質問だけでも大丈夫です。',
    links: [LICENSE, BEGINNER, ADVANCED],
  },
  'step-up': {
    title: '練習したいことを、LINEで聞かせてください。',
    text: '浮力、耳抜き、器材のこと。いま困っていることを一言そえてもらえれば、合う進め方をお返事します。',
    links: [ADVANCED, SPECIALTY, FUN],
  },
  'miura-sea': {
    title: '次に潜る日を、LINEで相談できます。',
    text: 'ライセンスを取ったばかりの方も、久しぶりの方も。経験本数と、心配なところを一言そえてください。',
    links: [FUN, REFRESH, WINTER],
  },
  'sea-life': {
    title: '三浦の海の様子は、LINEでも聞けます。',
    text: '行きたい日の海況や、いま見られる生き物のこと。質問だけでも大丈夫です。',
    links: [SEALIFE, LICENSE, FUN],
  },
  news: {
    title: 'ご質問は、LINEでどうぞ。',
    text: '特典の使い方や日程のこと。質問だけでも大丈夫です。',
    links: [LICENSE, FUN, BUDDY],
  },
}

// 記事の分類と相談先は別。複数のコースを扱う記事は、読者に選んでもらう。
const ARTICLE_COURSE: Record<string, string> = {
  'miura-diving-blank-diver-revival-20250731': 'リフレッシュ',
  'miura-diving-refresh-dive-t-kun': 'リフレッシュ',
  'miura-diving-refresh-dive-girls-day': 'リフレッシュ',
  'miura-refresh-diving-3years-2026-08-19': 'リフレッシュ',
  'miura-refresh-fun-3dives-2026-08-19': 'リフレッシュ',
  'miura-refresh-diving-ika-hatchout': 'リフレッシュ',
  'miura-diving-after-c-card-2026-08-05': 'ファンダイビング',
  'miura-4beach-experience-dives-2026-09-16': 'ファンダイビング',
  'miura-trial-diving-junior-2026-08-16': '体験ダイビング',
  'miura-snorkeling-experience-20250727': 'マリンアクティビティ',
  'miura-snorkeling-report-hakofugu': 'マリンアクティビティ',
  'miura-snorkeling-university-class-2026-09-01': 'マリンアクティビティ',
  'snorkeling-class-for-university-20250818': 'マリンアクティビティ',
  'snorkeling-tour-gakudo-20250808': 'マリンアクティビティ',
  'snorkeling-tour-k-san-20250822': 'マリンアクティビティ',
  'diving-session-report-20250814': '',
  'miura-aow-day1-trial-diving-2026-08-10': '',
  'miura-jogashima-fun-trial-2026-08-22': '',
  'miura-snorkeling-owd-course-2026-08-23': '',
  'diving-and-ai-skill': '',
}

export function courseForArticle(category: CategoryId, slug: string): string {
  return Object.hasOwn(ARTICLE_COURSE, slug) ? ARTICLE_COURSE[slug] : getCategory(category).formCategory
}

export function consultation(category: CategoryId, course: string): Ask {
  if (course === 'リフレッシュ') return {
    title: '久しぶりの一本、何から復習しますか？',
    text: '最後に潜った時期と、不安なことをお聞かせください。器材の組み立てから復習できます。',
    links: [REFRESH, FUN, WINTER],
  }
  if (course === 'ファンダイビング' && category === 'step-up') return {
    title: '講習のあと、最初の一本も三浦で。',
    text: 'ライセンス講習でしか潜ったことがない方も参加できます。準備から復習したい方にはリフレッシュもあります。',
    links: [FUN, REFRESH, ADVANCED],
  }
  if (course === 'マリンアクティビティ') return {
    title: '三浦でスノーケリングを楽しみたい方へ',
    text: '日程や持ち物、参加についてのご質問をお寄せください。',
    links: [{ label: 'スノーケリングの流れと料金', href: '/marine-activity/' }, SEALIFE, BEGINNER],
  }
  if (course === '体験ダイビング') return { ...ASK.beginner, links: [TRIAL, BEGINNER, LICENSE] }
  if (!course) return { ...ASK.beginner, title: 'どのコースが自分に合う？',
    text: '初めての方も、久しぶりに潜る方も、コースを決める前にご相談いただけます。',
    links: [LICENSE, REFRESH, BEGINNER] }
  return ASK[category]
}

export function categoryQuery(course?: string): string {
  return course ? '&category=' + encodeURIComponent(course) : ''
}
