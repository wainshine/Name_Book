import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { Button } from '@/components/ui/button'
import { Download, Loader2, Images } from 'lucide-react'
import ControlPanel from '@/sections/ControlPanel'
import { parseNames, paginate, parseCards, paginateCards } from '@/lib/names'
import { renderPageToBlob } from '@/lib/canvasRender'
import { DEFAULT_SETTINGS, PAGE_SIZES } from '@/types'
import type { BgImage, Mode, PageData, Settings } from '@/types'

/* ---- localStorage 持久化：刷新不丢输入与设置 ---- */
const LS_KEY = 'namebook:v1'

interface Persisted {
  mode: Mode
  listText: string
  cardText: string
  settings: Settings
  backgrounds: BgImage[]
}

function loadPersisted(): Persisted | null {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return null
    const p = JSON.parse(raw) as Partial<Persisted>
    return {
      mode: p.mode === 'card' ? 'card' : 'list',
      listText: typeof p.listText === 'string' ? p.listText : '',
      cardText: typeof p.cardText === 'string' ? p.cardText : '',
      settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) },
      backgrounds: Array.isArray(p.backgrounds) ? p.backgrounds : [],
    }
  } catch {
    return null
  }
}

function savePersisted(p: Persisted) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(p))
  } catch {
    // 背景图 dataURL 超配额时，只存文本与设置
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ ...p, backgrounds: [] }))
    } catch {
      /* 忽略 */
    }
  }
}

export default function Home() {
  const [persisted] = useState(loadPersisted)
  const [mode, setMode] = useState<Mode>(persisted?.mode ?? 'list')
  const [listText, setListText] = useState(persisted?.listText ?? '')
  const [cardText, setCardText] = useState(persisted?.cardText ?? '')
  const [settings, setSettings] = useState<Settings>(persisted?.settings ?? DEFAULT_SETTINGS)
  const [backgrounds, setBackgrounds] = useState<BgImage[]>(persisted?.backgrounds ?? [])
  const [exporting, setExporting] = useState(false)
  const [progress, setProgress] = useState('')

  // 变更即写入（300ms 防抖，避免拖动滑杆时频繁序列化）
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      savePersisted({ mode, listText, cardText, settings, backgrounds })
    }, 300)
    return () => clearTimeout(saveTimer.current)
  }, [mode, listText, cardText, settings, backgrounds])

  const names = useMemo(() => parseNames(listText), [listText])
  const cards = useMemo(() => parseCards(cardText), [cardText])
  const pages = useMemo<PageData[]>(() => {
    if (mode === 'list') {
      return names.length ? paginate(names, settings.perPage) : []
    }
    return cards.length ? paginateCards(cards, settings.cardLayout === 'single' ? 1 : 2) : []
  }, [mode, names, cards, settings.perPage, settings.cardLayout])
  const totalContentPages = Math.max(0, pages.length - 1)
  const itemCount = mode === 'list' ? names.length : cards.length

  // 背景分配：封面取第一张勾选「封面」的图；正文在勾选「正文」的图中逐页循环
  // 用 useMemo 保证引用稳定且随 backgrounds 更新（否则 useCallback 闭包会拿到旧值）
  const coverBg = useMemo(() => backgrounds.find((b) => b.useCover)?.dataUrl, [backgrounds])
  const contentBgs = useMemo(
    () => backgrounds.filter((b) => b.useContent).map((b) => b.dataUrl),
    [backgrounds],
  )
  const bgFor = useCallback(
    (p: PageData) =>
      p.kind === 'cover'
        ? coverBg
        : contentBgs.length
          ? contentBgs[(p.index - 1) % contentBgs.length]
          : undefined,
    [coverBg, contentBgs],
  )

  const { w, h } = PAGE_SIZES[settings.ratio]

  // Canvas 直接绘制导出：与预览同一套排版参数，绕开 Safari DOM 截图丢背景图的问题
  const renderOne = useCallback(
    async (i: number): Promise<Blob | null> => {
      const page = pages[i]
      if (!page) return null
      return await renderPageToBlob({
        page,
        settings,
        bgUrl: bgFor(page),
        totalContentPages,
      })
    },
    [pages, settings, bgFor, totalContentPages],
  )

  const fileName = (i: number) => {
    const p = pages[i]
    const label =
      p.kind === 'cover'
        ? '封面'
        : p.kind === 'content'
          ? `正文第${p.index}页`
          : `单名卡第${p.index}页`
    return `${String(i + 1).padStart(2, '0')}_${label}.png`
  }

  const downloadOne = async (i: number) => {
    const blob = await renderOne(i)
    if (blob) saveAs(blob, fileName(i))
  }

  const exportZip = async () => {
    if (!pages.length || exporting) return
    setExporting(true)
    try {
      const zip = new JSZip()
      let ok = 0
      for (let i = 0; i < pages.length; i++) {
        setProgress(`正在生成 ${i + 1} / ${pages.length} 页…`)
        try {
          const blob = await renderOne(i)
          if (blob) {
            zip.file(fileName(i), blob)
            ok++
          }
        } catch (e) {
          console.error(`第 ${i + 1} 页渲染失败`, e)
        }
      }
      if (ok === 0) throw new Error('所有页面渲染失败')
      setProgress('正在打包…')
      const content = await zip.generateAsync({ type: 'blob' })
      const stamp = new Date()
        .toISOString()
        .slice(0, 16)
        .replace(/[-:T]/g, '')
      saveAs(
        content,
        `${settings.headerTitle || '小红书图文'}${mode === 'card' ? '_单名卡' : ''}_${stamp}.zip`,
      )
      setProgress(
        ok === pages.length
          ? `已导出 ${ok} 张图片 ✓`
          : `已导出 ${ok} / ${pages.length} 张，部分页面失败可重试`,
      )
    } catch (e) {
      console.error(e)
      setProgress('导出失败，请重试')
    } finally {
      setExporting(false)
      setTimeout(() => setProgress(''), 4000)
    }
  }

  return (
    <div className="min-h-screen bg-muted/40">
      {/* 顶栏 */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Images className="h-5 w-5 text-primary" />
            <h1 className="text-base font-semibold">小红书图文排版生成器</h1>
            <span className="hidden text-xs text-muted-foreground sm:inline">
              粘贴文字 → 自动分页 → 一键导出整套图片
            </span>
          </div>
          <div className="flex items-center gap-3">
            {progress && (
              <span className="text-xs text-muted-foreground">{progress}</span>
            )}
            <Button onClick={exportZip} disabled={!pages.length || exporting}>
              {exporting ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-1.5 h-4 w-4" />
              )}
              导出全部（ZIP）
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1400px] gap-6 px-4 py-6">
        {/* 左侧控制面板 */}
        <aside className="w-[340px] shrink-0 rounded-xl border bg-background p-4">
          <ControlPanel
            mode={mode}
            onMode={setMode}
            rawText={mode === 'list' ? listText : cardText}
            onRawText={mode === 'list' ? setListText : setCardText}
            itemCount={itemCount}
            settings={settings}
            onSettings={setSettings}
            backgrounds={backgrounds}
            onBackgrounds={setBackgrounds}
          />
        </aside>

        {/* 右侧预览 */}
        <section className="min-w-0 flex-1">
          {pages.length === 0 ? (
            <div className="flex h-[60vh] flex-col items-center justify-center rounded-xl border border-dashed text-muted-foreground">
              <Images className="mb-3 h-10 w-10 opacity-40" />
              <p className="text-sm">
                {mode === 'list'
                  ? '在左侧粘贴名字，这里会实时生成封面 + 正文分页预览'
                  : '在左侧粘贴「名字 + 寓意」，这里会实时生成封面 + 单名卡预览'}
              </p>
            </div>
          ) : (
            <>
              <p className="mb-3 text-xs text-muted-foreground">
                共 {pages.length} 页：1 页封面 + {totalContentPages} 页正文 · 导出尺寸{' '}
                {w}×{h}px
              </p>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-4">
                {pages.map((p, i) => (
                  <PageThumb
                    key={`${p.kind}-${p.index}`}
                    page={p}
                    settings={settings}
                    bgUrl={bgFor(p)}
                    totalContentPages={totalContentPages}
                    designW={w}
                    designH={h}
                    label={p.kind === 'cover' ? '封面' : `第 ${p.index} 页`}
                    onDownload={() => downloadOne(i)}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  )
}

/* 缩略预览：与导出共用同一个 Canvas 渲染函数（低分辨率），保证所见即所得 */
function PageThumb({
  page,
  settings,
  bgUrl,
  totalContentPages,
  designW,
  designH,
  label,
  onDownload,
}: {
  page: PageData
  settings: Settings
  bgUrl?: string
  totalContentPages: number
  designW: number
  designH: number
  label: string
  onDownload: () => void
}) {
  const [src, setSrc] = useState<string | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  // 懒渲染：只渲染进入视口（含预加载边距）的页，大名单时避免全量重渲
  useEffect(() => {
    if (!wrapRef.current) return
    const io = new IntersectionObserver(
      (es) => es[0].isIntersecting && setVisible(true),
      { rootMargin: '600px' },
    )
    io.observe(wrapRef.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    let stale = false
    let objUrl: string | undefined
    const timer = setTimeout(async () => {
      try {
        const blob = await renderPageToBlob({
          page,
          settings,
          bgUrl,
          totalContentPages,
          resolution: 0.4,
        })
        if (stale) return
        objUrl = URL.createObjectURL(blob)
        setSrc(objUrl)
      } catch (e) {
        console.error('预览渲染失败', e)
      }
    }, 250)
    return () => {
      stale = true
      clearTimeout(timer)
      if (objUrl) URL.revokeObjectURL(objUrl)
    }
  }, [visible, page, settings, bgUrl, totalContentPages])

  return (
    <div className="group">
      <div
        ref={wrapRef}
        className="relative w-full overflow-hidden rounded-lg border bg-white shadow-sm"
        style={{ aspectRatio: `${designW}/${designH}` }}
      >
        {src ? (
          <img src={src} alt={label} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground/50" />
          </div>
        )}
      </div>
      <div className="mt-1.5 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <button
          onClick={onDownload}
          className="text-xs text-primary opacity-0 transition-opacity hover:underline group-hover:opacity-100"
        >
          下载此页
        </button>
      </div>
    </div>
  )
}
