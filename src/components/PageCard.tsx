import { forwardRef } from 'react'
import type { CSSProperties } from 'react'
import type { PageData, Settings, ThemeId } from '@/types'
import { PAGE_SIZES } from '@/types'
import { splitColumns } from '@/lib/names'

const KAI = '"Kaiti SC","STKaiti","KaiTi","TW-Kai","DFKai-SB","楷体",serif'
const SONG = '"Songti SC","STSong","SimSun","宋体",serif'

interface ThemeStyle {
  cardBg: (opacity: number) => string
  cardBorder?: string
  text: string
  accent: string
  divider: string
  nameFont: string
  titleFont: string
  signatureColor: string
  fallbackBg: string
}

const THEMES: Record<ThemeId, ThemeStyle> = {
  classic: {
    cardBg: (o) => `rgba(255,255,255,${o})`,
    text: '#232323',
    accent: '#E8604C',
    divider: 'rgba(0,0,0,0.14)',
    nameFont: KAI,
    titleFont: KAI,
    signatureColor: 'rgba(255,255,255,0.95)',
    fallbackBg: 'linear-gradient(160deg,#dfe9e8 0%,#cfdedd 45%,#e8e0d2 100%)',
  },
  minimal: {
    cardBg: (o) => `rgba(255,255,255,${Math.min(1, o + 0.04)})`,
    cardBorder: '1px solid rgba(0,0,0,0.08)',
    text: '#2b2b2b',
    accent: '#B5462F',
    divider: 'rgba(0,0,0,0.08)',
    nameFont: SONG,
    titleFont: SONG,
    signatureColor: 'rgba(255,255,255,0.95)',
    fallbackBg: 'linear-gradient(160deg,#ece7df 0%,#e2dcd2 50%,#d8d2c6 100%)',
  },
  dark: {
    cardBg: (o) => `rgba(18,20,26,${o})`,
    text: '#F2EDE2',
    accent: '#D9A441',
    divider: 'rgba(255,255,255,0.16)',
    nameFont: KAI,
    titleFont: KAI,
    signatureColor: 'rgba(255,255,255,0.9)',
    fallbackBg: 'linear-gradient(160deg,#2c3240 0%,#1d212b 55%,#3a3428 100%)',
  },
}

interface Props {
  page: PageData
  settings: Settings
  bgUrl?: string
  totalContentPages: number
}

/** 渲染一整页（设计尺寸 1080 宽，导出即此尺寸） */
const PageCard = forwardRef<HTMLDivElement, Props>(function PageCard(
  { page, settings, bgUrl, totalContentPages },
  ref,
) {
  const { w, h } = PAGE_SIZES[settings.ratio]
  const t = THEMES[settings.theme]
  const s = w / 1080 // 缩放系数，后续字号都按 1080 宽设计

  const root: CSSProperties = {
    width: w,
    height: h,
    position: 'relative',
    overflow: 'hidden',
    background: t.fallbackBg,
    fontFamily: t.nameFont,
  }

  return (
    <div ref={ref} style={root}>
      {bgUrl && (
        <img
          src={bgUrl}
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      )}
      {page.kind === 'cover' ? (
        <Cover settings={settings} t={t} scale={s} h={h} />
      ) : (
        <Content
          settings={settings}
          t={t}
          scale={s}
          h={h}
          names={page.names}
          index={page.index}
          total={totalContentPages}
        />
      )}
    </div>
  )
})

export default PageCard

/* ---------------- 封面 ---------------- */

function Cover({
  settings,
  t,
  scale,
  h,
}: {
  settings: Settings
  t: ThemeStyle
  scale: number
  h: number
}) {
  const accent = settings.titleLine2.slice(0, settings.accentCount)
  const rest = settings.titleLine2.slice(settings.accentCount)
  const isMinimal = settings.theme === 'minimal'

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: '7%',
          right: '7%',
          top: '50%',
          transform: 'translateY(-56%)',
          background: t.cardBg(settings.cardOpacity),
          border: t.cardBorder,
          borderRadius: 28 * scale,
          padding: `${110 * scale}px ${60 * scale}px`,
          textAlign: 'center',
          boxShadow: isMinimal ? 'none' : '0 18px 60px rgba(0,0,0,0.10)',
        }}
      >
        <div
          style={{
            fontFamily: t.titleFont,
            fontSize: 108 * scale,
            letterSpacing: 14 * scale,
            color: t.text,
            lineHeight: 1.3,
            fontWeight: isMinimal ? 400 : 600,
          }}
        >
          {settings.titleLine1}
        </div>
        <div
          style={{
            fontFamily: t.titleFont,
            fontSize: 122 * scale,
            letterSpacing: 14 * scale,
            lineHeight: 1.35,
            marginTop: 18 * scale,
            fontWeight: isMinimal ? 400 : 600,
          }}
        >
          <span style={{ color: t.accent }}>{accent}</span>
          <span style={{ color: t.text }}>{rest}</span>
        </div>
        {isMinimal && (
          <div
            style={{
              width: 120 * scale,
              height: 2,
              background: t.accent,
              margin: `${48 * scale}px auto 0`,
            }}
          />
        )}
      </div>
      {settings.signature && (
        <div
          style={{
            position: 'absolute',
            bottom: h * 0.115,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontSize: 40 * scale,
            fontFamily: SONG,
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: `${14 * scale}px ${48 * scale}px`,
              borderRadius: 999,
              background: 'rgba(0,0,0,0.38)',
              color: '#fff',
              letterSpacing: 10 * scale,
              textShadow: '0 1px 4px rgba(0,0,0,0.4)',
            }}
          >
            BY：{settings.signature}
          </span>
        </div>
      )}
    </>
  )
}

/* ---------------- 正文页 ---------------- */

function Content({
  settings,
  t,
  scale,
  h,
  names,
  index,
  total,
}: {
  settings: Settings
  t: ThemeStyle
  scale: number
  h: number
  names: string[]
  index: number
  total: number
}) {
  const [left, right] = splitColumns(names)
  const rows = Math.max(left.length, right.length)
  const isMinimal = settings.theme === 'minimal'

  // 卡片高度随内容自适应：页眉 + 行高 * 行数 + 内边距
  const headerH = 150 * scale
  const rowH = (isMinimal ? 118 : 108) * scale
  const padV = 56 * scale
  const cardH = headerH + rows * rowH + padV * 2

  const col = (withDivider: boolean): CSSProperties => ({
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: withDivider && !isMinimal ? `2px dotted ${t.divider}` : undefined,
    paddingLeft: withDivider ? 40 * scale : 0,
  })

  const row = (last: boolean): CSSProperties => ({
    height: rowH,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderBottom: last || isMinimal ? 'none' : `2px dotted ${t.divider}`,
    fontSize: (isMinimal ? 58 : 62) * scale,
    letterSpacing: (isMinimal ? 10 : 6) * scale,
    color: t.text,
    fontFamily: t.nameFont,
  })

  return (
    <div
      style={{
        position: 'absolute',
        left: '7%',
        right: '7%',
        top: '50%',
        transform: 'translateY(-50%)',
        background: t.cardBg(settings.cardOpacity),
        border: t.cardBorder,
        borderRadius: 28 * scale,
        height: cardH,
        maxHeight: h * 0.86,
        boxShadow: isMinimal ? 'none' : '0 18px 60px rgba(0,0,0,0.10)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* 页眉 */}
      <div
        style={{
          height: headerH,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: t.accent,
          fontSize: 56 * scale,
          letterSpacing: 8 * scale,
          fontFamily: t.titleFont,
          fontWeight: 600,
          flexShrink: 0,
        }}
      >
        {settings.headerTitle}（{index}）
      </div>
      {/* 两列名单 */}
      <div
        style={{
          display: 'flex',
          padding: `0 ${56 * scale}px ${padV}px`,
          flex: 1,
        }}
      >
        <div style={col(false)}>
          {left.map((n, i) => (
            <div key={i} style={row(i === left.length - 1)}>
              {n}
            </div>
          ))}
        </div>
        <div style={col(true)}>
          {right.map((n, i) => (
            <div key={i} style={row(i === right.length - 1)}>
              {n}
            </div>
          ))}
        </div>
      </div>
      {/* 页脚进度 */}
      <div
        style={{
          position: 'absolute',
          bottom: 20 * scale,
          right: 36 * scale,
          color: t.text,
          opacity: 0.35,
          fontSize: 26 * scale,
          fontFamily: SONG,
          letterSpacing: 2 * scale,
        }}
      >
        {index} / {total}
      </div>
    </div>
  )
}
