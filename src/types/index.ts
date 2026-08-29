export type Ratio = '3:4' | '9:16'
export type ThemeId = 'classic' | 'minimal' | 'dark'
export type Mode = 'list' | 'card'
export type CardLayout = 'single' | 'pair'

export interface BgImage {
  id: string
  dataUrl: string
  name: string
  useCover: boolean
  useContent: boolean
}

/** 单名卡：名字 + 寓意 */
export interface NameCard {
  name: string
  meaning: string
}

export interface Settings {
  titleLine1: string
  titleLine2: string
  accentCount: number
  signature: string
  headerTitle: string
  perPage: number
  cardLayout: CardLayout
  ratio: Ratio
  theme: ThemeId
  cardOpacity: number
}

export interface PageData {
  kind: 'cover' | 'content' | 'card' | 'pair'
  /** 正文页码（1 起），封面为 0 */
  index: number
  names: string[]
  /** 单名卡/对仗卡数据（kind 为 card/pair 时使用） */
  cards?: NameCard[]
}

export const PAGE_SIZES: Record<Ratio, { w: number; h: number }> = {
  '3:4': { w: 1080, h: 1440 },
  '9:16': { w: 1080, h: 1920 },
}

export const DEFAULT_SETTINGS: Settings = {
  titleLine1: '李姓热门',
  titleLine2: '男孩名大全',
  accentCount: 3,
  signature: '亿名字',
  headerTitle: '李姓热门男孩名大全',
  perPage: 20,
  cardLayout: 'single',
  ratio: '3:4',
  theme: 'classic',
  cardOpacity: 0.92,
}

export const SAMPLE_NAMES = `李嘉轩 李思锐 李铭轩 李雨宸 李浩轩 李思翰 李思哲 李泽昊 李昕泽 李佳铭
李卓航 李雨洋 李昀泽 李昊然 李尚泽 李逸凡 李沐阳 李宇恒 李林轩 李天浩
李泽轩 李泽瑞 李佳宸 李宜轩 李承轩 李泽凯 李卓轩 李佳润 李浩冉 李泽铭
李俊熙 李昱辰 李奕辰 李晨熙 李泽霖 李晨宇 李佳城 李天昊 李天泽 李彦辰`

export const SAMPLE_CARDS = `李沐阳 如沐春阳，前程似锦
李昕泽 昕昕向荣，泽润一生
李逸凡 飘逸俊逸，卓尔不凡
李泽霖 恩泽如雨，福泽绵长`
