import { describe, it, expect } from 'vitest'
import { parseNames, paginate, splitColumns, parseCards, paginateCards } from './names'

describe('parseNames', () => {
  it('按各种分隔符拆分', () => {
    expect(parseNames('张三 李四，王五、赵六;钱七\n孙八')).toEqual([
      '张三',
      '李四',
      '王五',
      '赵六',
      '钱七',
      '孙八',
    ])
  })

  it('支持全角空格和全角分号', () => {
    expect(parseNames('张三　李四；王五')).toEqual(['张三', '李四', '王五'])
  })

  it('过滤空白项', () => {
    expect(parseNames('  张三  \n\n  ')).toEqual(['张三'])
    expect(parseNames('')).toEqual([])
  })
})

describe('paginate', () => {
  const names = Array.from({ length: 25 }, (_, i) => `名${i + 1}`)

  it('首页为封面，正文按 perPage 分页', () => {
    const pages = paginate(names, 10)
    expect(pages[0]).toEqual({ kind: 'cover', index: 0, names: [] })
    expect(pages).toHaveLength(4) // 封面 + 10 + 10 + 5
    expect(pages[1].names).toHaveLength(10)
    expect(pages[3].names).toHaveLength(5)
    expect(pages[3].index).toBe(3)
  })

  it('正文页码从 1 开始连续编号', () => {
    const pages = paginate(names, 20)
    expect(pages.map((p) => p.index)).toEqual([0, 1, 2])
  })
})

describe('splitColumns', () => {
  it('奇数个时左列多一个', () => {
    const [l, r] = splitColumns(['a', 'b', 'c', 'd', 'e'])
    expect(l).toEqual(['a', 'b', 'c'])
    expect(r).toEqual(['d', 'e'])
  })
})

describe('parseCards', () => {
  it('每行解析为名字 + 寓意', () => {
    expect(parseCards('李沐阳 如沐春阳，前程似锦')).toEqual([
      { name: '李沐阳', meaning: '如沐春阳，前程似锦' },
    ])
  })

  it('支持全角空格分隔', () => {
    expect(parseCards('李沐阳　如沐春阳')).toEqual([{ name: '李沐阳', meaning: '如沐春阳' }])
  })

  it('没有寓意时 meaning 为空字符串', () => {
    expect(parseCards('李沐阳')).toEqual([{ name: '李沐阳', meaning: '' }])
  })

  it('忽略空行', () => {
    expect(parseCards('李沐阳 寓意\n\n李昕泽 寓意二')).toHaveLength(2)
  })
})

describe('paginateCards', () => {
  const cards = [
    { name: '甲', meaning: 'a' },
    { name: '乙', meaning: 'b' },
    { name: '丙', meaning: 'c' },
  ]

  it('单卡模式每页一个名字', () => {
    const pages = paginateCards(cards, 1)
    expect(pages).toHaveLength(4)
    expect(pages[1].kind).toBe('card')
    expect(pages[1].cards).toEqual([{ name: '甲', meaning: 'a' }])
  })

  it('对仗卡模式每页两个名字，奇数个最后一页一张', () => {
    const pages = paginateCards(cards, 2)
    expect(pages).toHaveLength(3)
    expect(pages[1].kind).toBe('pair')
    expect(pages[1].cards).toHaveLength(2)
    expect(pages[2].cards).toHaveLength(1)
  })
})
