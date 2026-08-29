import type { NameCard, PageData } from '@/types'

/** 把粘贴的文本拆成名字列表：支持换行、空格（含全角）、逗号、顿号、分号分隔 */
export function parseNames(text: string): string[] {
  return text
    .split(/[\n\r,，、;；\t \u3000]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** 封面 + 自动分页 */
export function paginate(names: string[], perPage: number): PageData[] {
  const pages: PageData[] = [{ kind: 'cover', index: 0, names: [] }]
  for (let i = 0; i < names.length; i += perPage) {
    pages.push({
      kind: 'content',
      index: pages.length,
      names: names.slice(i, i + perPage),
    })
  }
  return pages
}

/** 左右两列（先左列到底，再右列，与原排版一致） */
export function splitColumns(names: string[]): [string[], string[]] {
  const half = Math.ceil(names.length / 2)
  return [names.slice(0, half), names.slice(half)]
}

/** 解析单名卡文本：每行「名字 寓意」，名字与寓意间用空白（含全角）分隔 */
export function parseCards(text: string): NameCard[] {
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^(\S+)[\s\u3000]+(.+)$/)
      return m ? { name: m[1], meaning: m[2].trim() } : { name: line, meaning: '' }
    })
}

/** 封面 + 单名卡分页（perPage 1 = 单卡，2 = 对仗卡） */
export function paginateCards(cards: NameCard[], perPage: 1 | 2): PageData[] {
  const pages: PageData[] = [{ kind: 'cover', index: 0, names: [] }]
  for (let i = 0; i < cards.length; i += perPage) {
    pages.push({
      kind: perPage === 1 ? 'card' : 'pair',
      index: pages.length,
      names: [],
      cards: cards.slice(i, i + perPage),
    })
  }
  return pages
}
