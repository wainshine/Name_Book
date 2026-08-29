import { useRef } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { ImagePlus, Trash2 } from 'lucide-react'
import type { BgImage, Mode, Settings, ThemeId } from '@/types'
import { SAMPLE_NAMES, SAMPLE_CARDS } from '@/types'

interface Props {
  mode: Mode
  onMode: (m: Mode) => void
  rawText: string
  onRawText: (v: string) => void
  itemCount: number
  settings: Settings
  onSettings: (s: Settings) => void
  backgrounds: BgImage[]
  onBackgrounds: Dispatch<SetStateAction<BgImage[]>>
}

const THEMES: { id: ThemeId; name: string; desc: string }[] = [
  { id: 'classic', name: '经典复刻', desc: '白卡 + 珊瑚红 + 楷体' },
  { id: 'minimal', name: '雅致留白', desc: '细边框 + 宋体 + 大留白' },
  { id: 'dark', name: '墨韵黑金', desc: '深色卡 + 金色点缀' },
]

export default function ControlPanel({
  mode,
  onMode,
  rawText,
  onRawText,
  itemCount,
  settings,
  onSettings,
  backgrounds,
  onBackgrounds,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<Settings>) => onSettings({ ...settings, ...patch })

  const addImages = (files: FileList | null) => {
    if (!files) return
    const picked = Array.from(files)
      .filter((f) => {
        if (!f.type.startsWith('image/')) {
          alert(`「${f.name}」不是图片文件，已跳过`)
          return false
        }
        if (f.size > 20 * 1024 * 1024) {
          alert(`「${f.name}」超过 20MB，已跳过`)
          return false
        }
        return true
      })
      .slice(0, 3 - backgrounds.length)
    if (!picked.length) return
    Promise.all(picked.map(readImageFile)).then((urls) => {
      // 函数式更新：避免多文件异步读取时闭包拿到旧 backgrounds
      onBackgrounds((cur) => {
        const hasCover = cur.some((b) => b.useCover)
        const added: BgImage[] = urls.map((dataUrl, i) => ({
          id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
          dataUrl,
          name: picked[i].name,
          useCover: !hasCover && i === 0,
          useContent: true,
        }))
        return [...cur, ...added]
      })
    })
  }

  const toggleBg = (id: string, key: 'useCover' | 'useContent') => {
    onBackgrounds(
      backgrounds.map((b) => {
        if (key === 'useCover') {
          // 封面单选：点中的图唯一选为封面；再点一次已选中的则取消
          if (b.id === id) return { ...b, useCover: !b.useCover }
          return { ...b, useCover: false }
        }
        if (b.id !== id) return b
        return { ...b, useContent: !b.useContent }
      }),
    )
  }

  return (
    <div className="space-y-6">
      {/* 模式切换 */}
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        {(
          [
            { id: 'list', label: '名单模式' },
            { id: 'card', label: '单名卡模式' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            onClick={() => onMode(m.id)}
            className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
              mode === m.id
                ? 'bg-background shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* 1. 粘贴文字 */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">
            {mode === 'list' ? '① 粘贴名字（自动分页）' : '① 粘贴名字 + 寓意（每行一条）'}
          </Label>
          <span className="text-xs text-muted-foreground">已识别 {itemCount} 个</span>
        </div>
        <Textarea
          value={rawText}
          onChange={(e) => onRawText(e.target.value)}
          placeholder={
            mode === 'list'
              ? '直接粘贴，支持换行 / 空格 / 逗号 / 顿号分隔\n例如：李嘉轩 李思锐 李铭轩……'
              : '每行一个：名字 + 空格 + 寓意\n例如：李沐阳 如沐春阳，前程似锦'
          }
          className="h-40 resize-none text-sm"
        />
        {!rawText && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onRawText(mode === 'list' ? SAMPLE_NAMES : SAMPLE_CARDS)}
          >
            填入示例看看效果
          </Button>
        )}
      </section>

      {/* 2. 标题设置 */}
      <section className="space-y-3">
        <Label className="text-sm font-semibold">② 标题与署名</Label>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">封面第一行</Label>
            <Input
              value={settings.titleLine1}
              onChange={(e) => set({ titleLine1: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">封面第二行</Label>
            <Input
              value={settings.titleLine2}
              onChange={(e) => set({ titleLine2: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">第二行高亮字数</Label>
            <Input
              type="number"
              min={0}
              max={settings.titleLine2.length}
              value={settings.accentCount}
              onChange={(e) =>
                set({
                  accentCount: Math.max(
                    0,
                    Math.min(settings.titleLine2.length, Number(e.target.value) || 0),
                  ),
                })
              }
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">署名</Label>
            <Input
              value={settings.signature}
              onChange={(e) => set({ signature: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">正文页眉（自动加页码）</Label>
          <Input
            value={settings.headerTitle}
            onChange={(e) => set({ headerTitle: e.target.value })}
          />
        </div>
      </section>

      {/* 3. 版式 */}
      <section className="space-y-3">
        <Label className="text-sm font-semibold">③ 版式</Label>
        {mode === 'list' ? (
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">每页名字数</Label>
            <div className="flex gap-1.5">
              {[12, 16, 20, 24, 28].map((n) => (
                <button
                  key={n}
                  onClick={() => set({ perPage: n })}
                  className={`flex-1 rounded-md border py-1.5 text-xs transition-colors ${
                    settings.perPage === n
                      ? 'border-primary bg-primary/5 font-medium'
                      : 'border-border hover:border-primary/40'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">卡片形式</Label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'single', label: '单名大卡', sub: '一个名字一页 · 意境卡' },
                  { id: 'pair', label: '双名对仗', sub: '两个名字一页 · 双子卡' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  onClick={() => set({ cardLayout: c.id })}
                  className={`rounded-lg border p-2 text-left transition-colors ${
                    settings.cardLayout === c.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/40'
                  }`}
                >
                  <div className="text-xs font-medium">{c.label}</div>
                  <div className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                    {c.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">图片尺寸</Label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: '3:4', label: '3:4', sub: '1080×1440 · 小红书推荐' },
                { id: '9:16', label: '9:16', sub: '1080×1920 · 原尺寸' },
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                onClick={() => set({ ratio: r.id })}
                className={`rounded-lg border p-2 text-left transition-colors ${
                  settings.ratio === r.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/40'
                }`}
              >
                <div className="text-xs font-medium">{r.label}</div>
                <div className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                  {r.sub}
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => set({ theme: t.id })}
              className={`rounded-lg border p-2 text-left transition-colors ${
                settings.theme === t.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/40'
              }`}
            >
              <div className="text-xs font-medium">{t.name}</div>
              <div className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                {t.desc}
              </div>
            </button>
          ))}
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">
            卡片不透明度 {Math.round(settings.cardOpacity * 100)}%
          </Label>
          <Slider
            value={[settings.cardOpacity * 100]}
            min={60}
            max={100}
            step={1}
            onValueChange={([v]) => set({ cardOpacity: v / 100 })}
          />
        </div>
      </section>

      {/* 4. 背景图 */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">④ 背景图（最多 3 张）</Label>
          {backgrounds.length < 3 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileRef.current?.click()}
            >
              <ImagePlus className="mr-1 h-3.5 w-3.5" />
              上传
            </Button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              addImages(e.target.files)
              e.target.value = ''
            }}
          />
        </div>
        {backgrounds.length === 0 && (
          <p className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
            不上传则使用内置渐变底色。勾选「封面」「正文」决定每张图用在哪；多张正文图会逐页循环。
          </p>
        )}
        {backgrounds.length > 0 && (
          <p className="rounded-lg bg-muted px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            当前分配：封面{' '}
            {backgrounds.findIndex((b) => b.useCover) >= 0
              ? `图 ${backgrounds.findIndex((b) => b.useCover) + 1}`
              : '未选（渐变底色）'}
            ；正文{' '}
            {backgrounds.some((b) => b.useContent)
              ? backgrounds
                  .map((b, i) => (b.useContent ? `图 ${i + 1}` : ''))
                  .filter(Boolean)
                  .join('、')
              : '未选（渐变底色）'}
          </p>
        )}
        <div className="space-y-2">
          {backgrounds.map((b, i) => (
            <div key={b.id} className="flex items-center gap-3 rounded-lg border p-2">
              <img src={b.dataUrl} alt="" className="h-12 w-9 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs text-muted-foreground">
                  图 {i + 1} · {b.name}
                </div>
                <div className="mt-1 flex gap-4">
                  <label className="flex items-center gap-1.5 text-xs">
                    <Checkbox
                      checked={b.useCover}
                      onCheckedChange={() => toggleBg(b.id, 'useCover')}
                    />
                    封面（单选）
                  </label>
                  <label className="flex items-center gap-1.5 text-xs">
                    <Checkbox
                      checked={b.useContent}
                      onCheckedChange={() => toggleBg(b.id, 'useContent')}
                    />
                    正文
                  </label>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => onBackgrounds(backgrounds.filter((x) => x.id !== b.id))}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

/** 读取图片文件为 dataURL；超过 2160px 的先等比压缩，避免内存占用过大 */
const MAX_DIM = 2160

function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const dataUrl = String(reader.result)
      const img = new Image()
      img.onload = () => {
        const maxSide = Math.max(img.width, img.height)
        if (maxSide <= MAX_DIM) {
          resolve(dataUrl)
          return
        }
        const r = MAX_DIM / maxSide
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * r)
        canvas.height = Math.round(img.height * r)
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.88))
      }
      img.onerror = reject
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  })
}
