import type { PageData } from '@/types'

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
