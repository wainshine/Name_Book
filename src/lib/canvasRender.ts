import type { PageData, Settings, ThemeId } from '@/types'
import { PAGE_SIZES } from '@/types'
import { splitColumns } from '@/lib/names'

/* Canvas 直接绘制导出：绕开 DOM→SVG 截图在 Safari 下丢背景图的问题 */

const KAI = '"Kaiti SC","STKaiti","KaiTi","TW-Kai","DFKai-SB","楷体",serif'
const SONG = '"Songti SC","STSong","SimSun","宋体",serif'

interface ThemeDef {
  cardBg: string
  cardBorder?: string
  text: string
  accent: string
  divider: string
  nameFont: string
  titleFont: string
  sigColor: string
  bgGradient: [string, string, string]
}

const THEMES: Record<ThemeId, ThemeDef> = {
  classic: {
    cardBg: '#ffffff',
    text: '#232323',
    accent: '#E8604C',
    divider: 'rgba(0,0,0,0.14)',
    nameFont: KAI,
    titleFont: KAI,
    sigColor: '#ffffff',
    bgGradient: ['#dfe9e8', '#cfdedd', '#e8e0d2'],
  },
  minimal: {
    cardBg: '#ffffff',
    cardBorder: 'rgba(0,0,0,0.08)',
    text: '#2b2b2b',
    accent: '#B5462F',
    divider: 'rgba(0,0,0,0.08)',
    nameFont: SONG,
    titleFont: SONG,
    sigColor: '#ffffff',
    bgGradient: ['#ece7df', '#e2dcd2', '#d8d2c6'],
  },
  dark: {
    cardBg: '#12141a',
    text: '#F2EDE2',
    accent: '#D9A441',
    divider: 'rgba(255,255,255,0.16)',
    nameFont: KAI,
    titleFont: KAI,
    sigColor: '#ffffff',
    bgGradient: ['#2c3240', '#1d212b', '#3a3428'],
  },
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** 等比裁切绘制背景图（object-fit: cover） */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  const ir = img.width / img.height
  const pr = w / h
  let sw = img.width
  let sh = img.height
  let sx = 0
  let sy = 0
  if (ir > pr) {
    sw = img.height * pr
    sx = (img.width - sw) / 2
  } else {
    sh = img.width / pr
    sy = (img.height - sh) / 2
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
}

function rgba(hex: string, alpha: number): string {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!m) return hex
  return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${alpha})`
}

/** 手绘一个字间距排版文本（居中） */
function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  size: number,
  fontFamily: string,
  color: string,
  spacing = 0,
  weight = 400,
) {
  ctx.font = `${weight} ${size}px ${fontFamily}`
  ctx.fillStyle = color
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  if (!spacing) {
    ctx.textAlign = 'center'
    ctx.fillText(text, cx, y)
    return
  }
  const chars = Array.from(text)
  const widths = chars.map((c) => ctx.measureText(c).width)
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)
  let x = cx - total / 2
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y)
    x += widths[i] + spacing
  })
}

export interface RenderArgs {
  page: PageData
  settings: Settings
  bgUrl?: string
  totalContentPages: number
  /** 输出分辨率系数：预览用 <1，导出用 1（默认） */
  resolution?: number
}

/** 渲染单页到 Canvas，返回 PNG Blob */
export async function renderPageToBlob({
  page,
  settings,
  bgUrl,
  totalContentPages,
  resolution = 1,
}: RenderArgs): Promise<Blob> {
  const { w, h } = PAGE_SIZES[settings.ratio]
  const t = THEMES[settings.theme]
  const scale = w / 1080

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * resolution)
  canvas.height = Math.round(h * resolution)
  const ctx = canvas.getContext('2d')!
  ctx.scale(resolution, resolution)

  // 背景
  if (bgUrl) {
    try {
      const img = await loadImage(bgUrl)
      drawCover(ctx, img, w, h)
    } catch {
      paintGradient(ctx, t, w, h)
    }
  } else {
    paintGradient(ctx, t, w, h)
  }

  if (page.kind === 'cover') {
    drawCoverPage(ctx, settings, t, scale, w, h)
  } else if (page.kind === 'content') {
    drawContentPage(ctx, settings, t, scale, w, h, page, totalContentPages)
  } else {
    drawNameCardPage(ctx, settings, t, scale, w, h, page, totalContentPages)
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png')
  })
}

function paintGradient(ctx: CanvasRenderingContext2D, t: ThemeDef, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, w * 0.2, h)
  g.addColorStop(0, t.bgGradient[0])
  g.addColorStop(0.5, t.bgGradient[1])
  g.addColorStop(1, t.bgGradient[2])
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

function drawCoverPage(
  ctx: CanvasRenderingContext2D,
  settings: Settings,
  t: ThemeDef,
  scale: number,
  w: number,
  h: number,
) {
  const isMinimal = settings.theme === 'minimal'
  const cardX = w * 0.07
  const cardW = w * 0.86
  // 卡片高度按内容估算：两行标题 + 内边距
  const padV = 110 * scale
  const line1 = 108 * scale * 1.3
  const line2 = 122 * scale * 1.35
  const gap = 18 * scale
  const cardH = padV * 2 + line1 + gap + line2 + (isMinimal ? 48 * scale + 2 : 0)
  const cardY = h * 0.5 - cardH * 0.56 // translateY(-56%)

  ctx.save()
  if (!isMinimal) {
    ctx.shadowColor = 'rgba(0,0,0,0.10)'
    ctx.shadowBlur = 60 * scale
    ctx.shadowOffsetY = 18 * scale
  }
  roundRect(ctx, cardX, cardY, cardW, cardH, 28 * scale)
  ctx.fillStyle = rgba(t.cardBg, settings.cardOpacity)
  ctx.fill()
  ctx.restore()
  if (t.cardBorder) {
    roundRect(ctx, cardX, cardY, cardW, cardH, 28 * scale)
    ctx.strokeStyle = t.cardBorder
    ctx.lineWidth = 1
    ctx.stroke()
  }

  const centerY = cardY + cardH / 2
  const totalTextH = line1 + gap + line2
  const y1 = centerY - totalTextH / 2 + line1 / 2
  const y2 = y1 + line1 / 2 + gap + line2 / 2

  drawSpacedText(
    ctx,
    settings.titleLine1,
    w / 2,
    y1,
    108 * scale,
    t.titleFont,
    t.text,
    14 * scale,
    isMinimal ? 400 : 600,
  )

  // 第二行：前 accentCount 个字高亮
  const line2Text = settings.titleLine2
  const accentN = Math.min(settings.accentCount, line2Text.length)
  const font2 = `${isMinimal ? 400 : 600} ${122 * scale}px ${t.titleFont}`
  ctx.font = font2
  const spacing2 = 14 * scale
  const chars = Array.from(line2Text)
  const widths = chars.map((c) => ctx.measureText(c).width)
  const totalW = widths.reduce((a, b) => a + b, 0) + spacing2 * (chars.length - 1)
  let x = w / 2 - totalW / 2
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  chars.forEach((c, i) => {
    ctx.fillStyle = i < accentN ? t.accent : t.text
    ctx.fillText(c, x, y2)
    x += widths[i] + spacing2
  })

  if (isMinimal) {
    ctx.fillStyle = t.accent
    ctx.fillRect(w / 2 - 60 * scale, y2 + line2 / 2 + 48 * scale, 120 * scale, 2)
  }

  // 署名胶囊
  if (settings.signature) {
    const sigText = `BY：${settings.signature}`
    const sigSize = 40 * scale
    const sigSpacing = 10 * scale
    ctx.font = `400 ${sigSize}px ${SONG}`
    const sigChars = Array.from(sigText)
    const sigWidths = sigChars.map((c) => ctx.measureText(c).width)
    const sigTextW = sigWidths.reduce((a, b) => a + b, 0) + sigSpacing * (sigChars.length - 1)
    const padH = 48 * scale
    const padV2 = 14 * scale
    const capW = sigTextW + padH * 2
    const capH = sigSize + padV2 * 2
    const capX = w / 2 - capW / 2
    const capY = h * 0.885 - capH / 2
    roundRect(ctx, capX, capY, capW, capH, capH / 2)
    ctx.fillStyle = 'rgba(0,0,0,0.38)'
    ctx.fill()
    let sx = capX + padH
    ctx.fillStyle = '#fff'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    sigChars.forEach((c, i) => {
      ctx.fillText(c, sx, capY + capH / 2)
      sx += sigWidths[i] + sigSpacing
    })
  }
}

function drawContentPage(
  ctx: CanvasRenderingContext2D,
  settings: Settings,
  t: ThemeDef,
  scale: number,
  w: number,
  h: number,
  page: PageData,
  totalContentPages: number,
) {
  const isMinimal = settings.theme === 'minimal'
  const [left, right] = splitColumns(page.names)
  const rows = Math.max(left.length, right.length)

  const headerH = 150 * scale
  const rowH = (isMinimal ? 118 : 108) * scale
  const padV = 56 * scale
  const padH = 56 * scale
  const cardH = headerH + rows * rowH + padV * 2

  const cardX = w * 0.07
  const cardW = w * 0.86
  const cardY = h / 2 - cardH / 2

  ctx.save()
  if (!isMinimal) {
    ctx.shadowColor = 'rgba(0,0,0,0.10)'
    ctx.shadowBlur = 60 * scale
    ctx.shadowOffsetY = 18 * scale
  }
  roundRect(ctx, cardX, cardY, cardW, cardH, 28 * scale)
  ctx.fillStyle = rgba(t.cardBg, settings.cardOpacity)
  ctx.fill()
  ctx.restore()
  if (t.cardBorder) {
    roundRect(ctx, cardX, cardY, cardW, cardH, 28 * scale)
    ctx.strokeStyle = t.cardBorder
    ctx.lineWidth = 1
    ctx.stroke()
  }

  // 页眉
  drawSpacedText(
    ctx,
    `${settings.headerTitle}（${page.index}）`,
    w / 2,
    cardY + headerH / 2,
    56 * scale,
    t.titleFont,
    t.accent,
    8 * scale,
    600,
  )

  // 两列
  const listY = cardY + headerH
  const colW = (cardW - padH * 2) / 2
  const leftX = cardX + padH
  const rightX = leftX + colW
  const nameSize = (isMinimal ? 58 : 62) * scale
  const nameSpacing = (isMinimal ? 10 : 6) * scale

  const drawCol = (col: string[], colX: number) => {
    col.forEach((name, i) => {
      const cy = listY + i * rowH + rowH / 2
      drawSpacedText(
        ctx,
        name,
        colX + colW / 2,
        cy,
        nameSize,
        t.nameFont,
        t.text,
        nameSpacing,
        400,
      )
      if (!isMinimal && i < col.length - 1) {
        ctx.strokeStyle = t.divider
        ctx.lineWidth = 2
        ctx.setLineDash([2, 4])
        ctx.beginPath()
        ctx.moveTo(colX + 10 * scale, listY + (i + 1) * rowH)
        ctx.lineTo(colX + colW - 10 * scale, listY + (i + 1) * rowH)
        ctx.stroke()
        ctx.setLineDash([])
      }
    })
  }
  drawCol(left, leftX)
  drawCol(right, rightX)

  // 中缝
  if (!isMinimal) {
    ctx.strokeStyle = t.divider
    ctx.lineWidth = 2
    ctx.setLineDash([2, 4])
    ctx.beginPath()
    ctx.moveTo(w / 2, listY + 10 * scale)
    ctx.lineTo(w / 2, listY + rows * rowH - 10 * scale)
    ctx.stroke()
    ctx.setLineDash([])
  }

  // 页脚进度
  ctx.font = `400 ${26 * scale}px ${SONG}`
  ctx.fillStyle = rgba(t.text.startsWith('#') ? t.text : '#232323', 0.35)
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(`${page.index} / ${totalContentPages}`, cardX + cardW - 36 * scale, cardY + cardH - 20 * scale)
}

/* ---------------- 单名卡 / 对仗卡 ---------------- */

/** 画一个名字：姓氏缩小弱化，名字主字放大；超宽时整体等比缩小 */
function drawName(
  ctx: CanvasRenderingContext2D,
  name: string,
  cx: number,
  cy: number,
  t: ThemeDef,
  givenSize: number,
  maxWidth: number,
) {
  const chars = Array.from(name)
  // 单字名不按姓氏处理（否则又小又灰）
  const surCount = chars.length > 1 ? 1 : 0
  const measure = (gs: number) => {
    const sur = gs * 0.72
    const sp = gs * 0.12
    let total = sp * (chars.length - 1)
    chars.forEach((c, i) => {
      ctx.font = `${i < surCount ? 500 : 600} ${i < surCount ? sur : gs}px ${t.nameFont}`
      total += ctx.measureText(c).width
    })
    return total
  }
  const total0 = measure(givenSize)
  const gs = total0 > maxWidth ? (givenSize * maxWidth) / total0 : givenSize
  const surSize = gs * 0.72
  const spacing = gs * 0.12
  const dim = (c: string) => rgba(c.startsWith('#') ? c : '#232323', 0.45)
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  const widths = chars.map((c, i) => {
    ctx.font = `${i < surCount ? 500 : 600} ${i < surCount ? surSize : gs}px ${t.nameFont}`
    return ctx.measureText(c).width
  })
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)
  let x = cx - total / 2
  chars.forEach((c, i) => {
    ctx.font = `${i < surCount ? 500 : 600} ${i < surCount ? surSize : gs}px ${t.nameFont}`
    ctx.fillStyle = i < surCount ? dim(t.text) : t.text
    ctx.fillText(c, x, cy)
    x += widths[i] + spacing
  })
}

/** 计算文本缩放比：带字距排版超过 maxWidth 时等比缩小 */
function fitRatio(
  ctx: CanvasRenderingContext2D,
  text: string,
  size: number,
  fontFamily: string,
  spacing: number,
  maxWidth: number,
): number {
  ctx.font = `400 ${size}px ${fontFamily}`
  const chars = Array.from(text)
  const total =
    chars.reduce((a, c) => a + ctx.measureText(c).width, 0) + spacing * (chars.length - 1)
  return total > maxWidth ? maxWidth / total : 1
}

/** 装饰分隔符 ✦ */
function drawOrnament(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: ThemeDef,
  scale: number,
) {
  ctx.font = `400 ${36 * scale}px ${SONG}`
  ctx.fillStyle = t.accent
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('✦', cx, cy)
  ctx.strokeStyle = t.divider
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(cx - 160 * scale, cy)
  ctx.lineTo(cx - 60 * scale, cy)
  ctx.moveTo(cx + 60 * scale, cy)
  ctx.lineTo(cx + 160 * scale, cy)
  ctx.stroke()
}

function drawNameCardPage(
  ctx: CanvasRenderingContext2D,
  settings: Settings,
  t: ThemeDef,
  scale: number,
  w: number,
  h: number,
  page: PageData,
  totalContentPages: number,
) {
  const isMinimal = settings.theme === 'minimal'
  const isPair = page.kind === 'pair'
  const cards = page.cards ?? []

  const cardX = w * 0.07
  const cardW = w * 0.86
  const cardH = h * (isPair ? 0.62 : 0.56)
  const cardY = h / 2 - cardH / 2

  ctx.save()
  if (!isMinimal) {
    ctx.shadowColor = 'rgba(0,0,0,0.10)'
    ctx.shadowBlur = 60 * scale
    ctx.shadowOffsetY = 18 * scale
  }
  roundRect(ctx, cardX, cardY, cardW, cardH, 28 * scale)
  ctx.fillStyle = rgba(t.cardBg, settings.cardOpacity)
  ctx.fill()
  ctx.restore()
  if (t.cardBorder) {
    roundRect(ctx, cardX, cardY, cardW, cardH, 28 * scale)
    ctx.strokeStyle = t.cardBorder
    ctx.lineWidth = 1
    ctx.stroke()
  }

  // 页眉
  drawSpacedText(
    ctx,
    `${settings.headerTitle}（${page.index}）`,
    w / 2,
    cardY + 84 * scale,
    50 * scale,
    t.titleFont,
    t.accent,
    8 * scale,
    600,
  )

  if (!isPair) {
    const c = cards[0]
    if (!c) return
    const innerW = cardW - 120 * scale
    drawName(ctx, c.name, w / 2, cardY + cardH * 0.46, t, 220 * scale, innerW)
    if (c.meaning) {
      drawOrnament(ctx, w / 2, cardY + cardH * 0.66, t, scale)
      const r = fitRatio(ctx, c.meaning, 46 * scale, SONG, 6 * scale, innerW)
      drawSpacedText(
        ctx,
        c.meaning,
        w / 2,
        cardY + cardH * 0.78,
        46 * scale * r,
        SONG,
        t.text,
        6 * scale * r,
        400,
      )
    }
  } else {
    const halfH = (cardH - 168 * scale) / 2
    const top0 = cardY + 140 * scale
    const innerW = cardW - 160 * scale
    cards.slice(0, 2).forEach((c, i) => {
      const hy = top0 + i * halfH
      drawName(ctx, c.name, w / 2, hy + halfH * 0.36, t, 128 * scale, innerW)
      if (c.meaning) {
        const r = fitRatio(ctx, c.meaning, 38 * scale, SONG, 4 * scale, innerW)
        drawSpacedText(
          ctx,
          c.meaning,
          w / 2,
          hy + halfH * 0.74,
          38 * scale * r,
          SONG,
          t.text,
          4 * scale * r,
          400,
        )
      }
    })
    if (cards.length > 1) {
      // 中缝：虚线 + ✦
      const midY = top0 + halfH
      if (!isMinimal) {
        ctx.strokeStyle = t.divider
        ctx.lineWidth = 2
        ctx.setLineDash([2, 4])
        ctx.beginPath()
        ctx.moveTo(cardX + 80 * scale, midY)
        ctx.lineTo(w / 2 - 40 * scale, midY)
        ctx.moveTo(w / 2 + 40 * scale, midY)
        ctx.lineTo(cardX + cardW - 80 * scale, midY)
        ctx.stroke()
        ctx.setLineDash([])
      }
      ctx.font = `400 ${32 * scale}px ${SONG}`
      ctx.fillStyle = t.accent
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('✦', w / 2, midY)
    }
  }

  // 页脚进度
  ctx.font = `400 ${26 * scale}px ${SONG}`
  ctx.fillStyle = rgba(t.text.startsWith('#') ? t.text : '#232323', 0.35)
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(
    `${page.index} / ${totalContentPages}`,
    cardX + cardW - 36 * scale,
    cardY + cardH - 20 * scale,
  )
}
