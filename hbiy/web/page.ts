import { Engine, type Frame, type Log, Refused, type Report } from './engine.ts'

const COPY = {
  none: 'No logs found in that folder. Pick a folder containing .jsonl or .jsonl.zst files.',
  reading: (done: string, all: string) => `Reading ${done} of ${all}`,
  read: (claude: number, codex: number, seconds: string) => `${claude} Claude and ${codex} Codex logs checked in ${seconds} s, locally in this tab.`,
  cantDrop: "This browser won't open dropped folders on a saved page. Use the buttons.",
  missed: (n: number) => ` ${n} ${n === 1 ? 'log' : 'logs'} couldn't be read and ${n === 1 ? "isn't" : "aren't"} counted.`,
  badSkip: 'Each skip word needs at least one letter or digit.',
  tooSoon: 'Pick a date at least one day ago.',
  copied: 'Copied',
  cantCopy: 'Clipboard blocked by this browser. Save the file instead.',
}

type Source = 'claude' | 'codex'
type Found = { file: File; path: string }
type Job = Found & Log
type Ask = { log: File | ArrayBuffer; size: number; path: string; about: Log; frame: Frame; words: string }
type Answer = { slice: Uint8Array<ArrayBuffer> } | { missed: true } | { refused: true }

const BIG = 64 * 1024 * 1024
const utf8 = new TextEncoder()

async function answer(engine: Engine, { log, size, path, about, frame, words }: Ask): Promise<Answer> {
  const skip = utf8.encode(words)
  try {
    const skipped = engine.skip(skip, utf8.encode(path))
    if (skipped) return { slice: skipped }
    const slice = await engine.probe(about, frame, skip, utf8.encode(path), size, async (into) => {
      const reader = new Response(log).body?.getReader()
      let at = 0
      while (reader && at < size) {
        const { done, value } = await reader.read()
        if (done) break
        const part = value.subarray(0, size - at)
        into(at).set(part)
        at += part.length
      }
      void reader?.cancel()
      return at
    })
    return { slice }
  } catch (e) {
    if (e instanceof Refused) return { refused: true }
    return { missed: true }
  }
}

function worker(): void {
  let engine: Engine | undefined
  let module: WebAssembly.Module
  self.onmessage = async (e: MessageEvent<WebAssembly.Module | Ask>) => {
    if (e.data instanceof WebAssembly.Module) {
      module = e.data
      return
    }
    engine ??= new Engine(module)
    const a = await answer(engine, e.data)
    // A trap can leave the module's memory in any state, so the next log gets a new one.
    if ('missed' in a) engine = undefined
    self.postMessage(a)
  }
}

const bytes = (n: number): string => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : `${Math.ceil(n / 1e6)} MB`)

function page(source: string): void {
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
  const status = $('status')
  const days = $<HTMLSelectElement>('days')
  const skip = $<HTMLInputElement>('skip')
  const since = $<HTMLInputElement>('since')
  const card = $<HTMLImageElement>('card')
  const example = { src: card.src, alt: card.alt }
  const jobs = new Map<string, Job>()
  const others = new Set<string>()
  const script = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
  const unreadable = new Set<string>()
  /** What each log said under the current options, so another folder doesn't mean reading the first again. */
  const known = new Map<string, { file: File; slice: Uint8Array<ArrayBuffer>; ms: number }>()
  let asked = ''
  let now = 0
  let crew: Worker[] = []
  let run = 0
  let picture = new Blob()
  let reportText = ''
  let rules = ''
  let name = 'hbiy-card'

  const module = (async () => {
    const packed = Uint8Array.from(atob($('engine').textContent), (c) => c.charCodeAt(0))
    const wasm = new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
    return WebAssembly.compile(await new Response(wasm).arrayBuffer())
  })()

  /**
   * Every path to a log is kept: the engine counts a session once, and one path can show a project the
   * user leaves out that another hides. A folder picked again replaces what it held before. A drop has no
   * source, so names decide.
   */
  function add(files: Found[], source?: Source, lost: string[] = []): void {
    const root = (path: string) => path.replace(/^\//, '').split('/')[0]
    const roots = new Set([...files.map((f) => f.path), ...lost].map(root))
    for (const old of [jobs, known, others, unreadable]) {
      for (const path of old.keys()) if (roots.has(root(path))) old.delete(path)
    }
    for (const path of lost) unreadable.add(path)
    for (const { file, path } of files) {
      const packed = file.name.endsWith('.jsonl.zst')
      const codex = source === 'codex' || file.name.startsWith('rollout-')
      const key = path.replace(/^\//, '')
      if (!packed && !file.name.endsWith('.jsonl')) others.add(key)
      else jobs.set(key, { file, path: key, packed, codex, modified: Math.floor(file.lastModified / 1000) })
    }
    if (jobs.size === 0) status.textContent = COPY.none
    else void judge()
  }

  async function judge(): Promise<void> {
    const mine = ++run
    for (const w of crew) w.terminate()
    crew = []
    document.body.dataset.state = 'reading'
    let lap = performance.now()
    const windowDays = Number(days.value) || 0
    const split = since.value ? Date.parse(since.value) / 1000 : 0
    const words = skip.value.split(',').join('\n')
    if (asked !== `${windowDays} ${split} ${words}`) {
      asked = `${windowDays} ${split} ${words}`
      now = Math.floor(Date.now() / 1000)
      known.clear()
    }
    const frame: Frame = { days: windowDays, split, now }
    const wasm = await module
    if (run !== mine) return
    try {
      new Engine(wasm).skip(utf8.encode(words), utf8.encode(''))
    } catch (e) {
      if (!(e instanceof Refused)) throw e
      return refuse(COPY.badSkip)
    }
    const all = [...jobs.values()].filter((j) => known.get(j.path)?.file !== j.file).sort((a, b) => b.file.size - a.file.size)
    const size = all.reduce((n, j) => n + j.file.size, 0)
    // One worker takes the giants in turn, so memory holds one of them at a time.
    const giants = all.filter((j) => j.file.size >= BIG)
    const queue = all.filter((j) => j.file.size < BIG)
    let done = 0
    let missed = unreadable.size

    const workers: Worker[] = Array.from({ length: Math.min(navigator.hardwareConcurrency || 4, 8) }, () => new Worker(script))
    crew = workers
    const finished = await new Promise<boolean>((resolve) => {
      let busy = workers.length
      for (const [i, w] of workers.entries()) {
        let job: Job | undefined
        let copied = false
        const send = ({ file, path, codex, packed, modified }: Job, log: File | ArrayBuffer) => {
          const ask: Ask = { log, size: file.size, path, about: { codex, packed, modified }, frame, words }
          w.postMessage(ask, log instanceof ArrayBuffer ? [log] : [])
        }
        const next = () => {
          job = (i === 0 ? giants.shift() : undefined) ?? queue.shift()
          copied = false
          if (job) send(job, job.file)
          else if (--busy === 0) resolve(true)
        }
        // Safari won't let a worker open files for a page that was itself opened from disk. The worker still
        // goes first, because it knows from the path alone which logs to leave closed.
        const copy = async (j: Job) => {
          copied = true
          try {
            send(j, await j.file.arrayBuffer())
          } catch {
            settle({ missed: true })
          }
        }
        const settle = (a: Answer) => {
          if ('refused' in a) return resolve(false)
          if ('missed' in a && !copied && location.protocol === 'file:' && job) return void copy(job)
          const at = performance.now()
          if ('slice' in a && job) known.set(job.path, { file: job.file, slice: a.slice, ms: at - lap })
          else {
            missed++
            if (job) known.delete(job.path)
          }
          lap = at
          done += job?.file.size ?? 0
          status.textContent = COPY.reading(bytes(done), bytes(size))
          next()
        }
        w.onmessage = ({ data }: MessageEvent<Answer>) => settle(data)
        w.onerror = () => settle({ missed: true })
        w.postMessage(wasm)
        next()
      }
    })
    if (run !== mine) return
    for (const w of workers) w.terminate()
    if (!finished) return refuse(COPY.tooSoon)
    // Each log carries the time since the one before it settled, so the sum is time spent on what's counted.
    const ms = Math.round([...known.values()].reduce((n, k) => n + k.ms, 0))
    const report = new Engine(wasm).report([...known.values()].map((k) => k.slice), frame, ms, others.size)
    const painted = await paint(report.card)
    if (run !== mine) return
    show(report, painted, split > 0)
    const codex = [...known.keys()].filter((path) => jobs.get(path)?.codex).length
    status.textContent = COPY.read(known.size - codex, codex, (ms / 1000).toFixed(1)) + (missed ? COPY.missed(missed) : '')
  }

  function refuse(why: string): void {
    Object.assign(card, example)
    document.body.dataset.state = 'idle'
    status.textContent = why
  }

  function show(r: Report, painted: Blob, comparing: boolean): void {
    picture = painted
    URL.revokeObjectURL(card.src)
    card.src = URL.createObjectURL(picture)
    card.alt = new DOMParser().parseFromString(r.card, 'image/svg+xml').querySelector('desc')?.textContent ?? ''
    name = comparing ? 'hbiy-delta' : 'hbiy-card'
    reportText = r.text.trim()
    $('report').textContent = reportText
    if (!comparing) {
      rules = r.fixes
      $('rules').replaceChildren(...[...rules.matchAll(/^## (.+)\n\n((?:> .+\n)+)\n```md\n([^]+?)```\n\n(.+)/gm)].map(rule))
    }
    document.body.dataset.state = comparing ? 'compared' : 'judged'
    $('verdict').focus({ preventScroll: true })
  }

  function rule([, title = '', evidence = '', text = '', target = '']: RegExpMatchArray): Node {
    const row = $<HTMLTemplateElement>('rule').content.cloneNode(true) as DocumentFragment
    const fill = (tag: string, words: string) => {
      const e = row.querySelector(tag)
      if (e) e.textContent = words
    }
    fill('h3', title)
    fill('.evidence', evidence.replace(/^> /gm, '').trim())
    fill('pre', text.trim())
    fill('.target', target)
    const button = row.querySelector('button')
    if (button) onCopy(button, () => plain(text))
    return row
  }

  async function paint(svg: string): Promise<Blob> {
    const image = new Image()
    image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    canvas.getContext('2d')?.drawImage(image, 0, 0)
    return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no picture'))), 'image/png'))
  }

  function save(blob: Blob, as: string): void {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = as
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
  }

  function onCopy(b: HTMLElement, item: () => ClipboardItem): void {
    const label = b.textContent
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.write([item()])
        b.textContent = COPY.copied
      } catch {
        b.textContent = COPY.cantCopy
      }
      setTimeout(() => (b.textContent = label), 2_000)
    })
  }

  const plain = (text: string) => new ClipboardItem({ 'text/plain': text })
  onCopy($('copy-card'), () => new ClipboardItem({ 'image/png': picture }))
  onCopy($('copy-report'), () => plain(reportText))
  onCopy($('copy-claude'), () => plain('~/.claude/projects'))
  onCopy($('copy-codex'), () => plain('~/.codex/sessions'))
  onCopy($('copy-archive'), () => plain('~/.codex/archived_sessions'))
  $('save-card').addEventListener('click', () => save(picture, `${name}.png`))
  $('save-rules').addEventListener('click', () => save(new Blob([rules], { type: 'text/markdown' }), 'hbiy-fixes.md'))

  for (const source of ['claude', 'codex'] as const) {
    const input = $<HTMLInputElement>(`pick-${source}`)
    input.addEventListener('change', () => {
      add([...(input.files ?? [])].map((file) => ({ file, path: file.webkitRelativePath })), source)
      input.value = ''
    })
  }
  const again = () => void (jobs.size > 0 && judge())
  days.addEventListener('change', again)
  skip.addEventListener('change', again)
  const label = $('days-label')
  const hint = $('days-hint')
  const defaults = { label: label.textContent, hint: hint.textContent, options: [...days.options].map((o) => o.text) }
  function labelWindow(): void {
    label.textContent = since.value ? 'Compare stretch' : defaults.label
    hint.textContent = since.value ? 'Max days on each side of the date' : defaults.hint
    for (const option of days.options) {
      const each = option.value === '0' ? 'Default (up to 14 days each side)' : `Up to ${option.value} days each side`
      option.text = since.value ? each : defaults.options[option.index] ?? ''
    }
  }
  labelWindow()
  since.addEventListener('change', () => {
    labelWindow()
    again()
  })
  since.max = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)

  document.addEventListener('dragover', (e) => e.preventDefault())
  document.addEventListener('drop', async (e) => {
    e.preventDefault()
    const entries = [...(e.dataTransfer?.items ?? [])].map((i) => i.webkitGetAsEntry())
    const lost = new Set<string>()
    const found = (await Promise.all(entries.map((x) => (x ? walk(x, lost) : [])))).flat()
    if (found.length === 0 && lost.size > 0 && location.protocol === 'file:') {
      status.textContent = COPY.cantDrop
      return
    }
    add(found, undefined, [...lost])
  })
}

/** Every file below a dropped entry. What the browser won't open is added to `unreadable`. */
async function walk(entry: FileSystemEntry, unreadable: Set<string>): Promise<Found[]> {
  const path = entry.fullPath
  const lost = () => void unreadable.add(path)
  if (entry.isFile) {
    const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject)).catch(lost)
    return file ? [{ file, path }] : []
  }
  const reader = (entry as FileSystemDirectoryEntry).createReader()
  const children: FileSystemEntry[] = []
  // A directory comes in batches, and an empty one marks the end.
  for (;;) {
    const batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject)).catch(lost)
    if (!batch?.length) break
    children.push(...batch)
  }
  return (await Promise.all(children.map((child) => walk(child, unreadable)))).flat()
}

if (typeof document === 'undefined') worker()
else page(document.currentScript?.textContent ?? '')
