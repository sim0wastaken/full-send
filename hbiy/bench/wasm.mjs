// Runs the browser build over a folder of logs and requires the same card and fixes as the native binary.
// Prints counts and timings only.
// Usage: node bench/wasm.mjs hbiy.wasm ./hbiy CLAUDE_DIR CODEX_DIR [SKIP_WORD...]
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [wasm, native, claude, codex, ...skip] = process.argv.slice(2)
const module = new WebAssembly.Module(readFileSync(wasm))
const imports = WebAssembly.Module.imports(module)
if (imports.length > 0) throw new Error(`expected no imports, found ${imports.length}`)
const e = new WebAssembly.Instance(module, {}).exports
e.__wasm_call_ctors?.()

const LIVE_MS = 900_000

/** Copies byte arrays in, calls `run` with their (pointer, length) pairs and frees them. */
function withBytes(inputs, run) {
  const held = inputs.map((b) => {
    const p = e.blood_alloc(Math.max(b.length, 1), 16) >>> 0
    if (p === 0) throw new Error('out of memory')
    new Uint8Array(e.memory.buffer, p, b.length).set(b)
    return [p, b.length]
  })
  try {
    return run(held)
  } finally {
    for (const [p, n] of held) e.blood_free(p, Math.max(n, 1))
  }
}

/** Calls `f(out, room)`, once more with a bigger buffer when the first was too small. */
function collect(f, room = 1 << 20) {
  const p = e.blood_alloc(room, 16) >>> 0
  if (p === 0) throw new Error('out of memory')
  try {
    const n = f(p, room) >>> 0
    if (n <= room) return new Uint8Array(e.memory.buffer, p, n).slice()
    return collect(f, n)
  } finally {
    e.blood_free(p, room)
  }
}

const flatten = (s) => s.toLowerCase().replace(/[_./ \\]/g, '-')
const words = new TextEncoder().encode(skip.join('\n'))
const started = performance.now()
const slices = []
let bytes = 0
for (const [source, root] of [claude, codex].entries()) {
  for (const name of readdirSync(root, { recursive: true })) {
    const path = join(root, name)
    if (!name.endsWith('.jsonl') || skip.some((w) => flatten(path).includes(flatten(w)))) continue
    const log = readFileSync(path)
    bytes += log.length
    const open = statSync(path).mtimeMs + LIVE_MS >= Date.now() ? 1 : 0
    slices.push(withBytes([words, log], ([w, l]) => collect((p, n) => e.hbiy_probe(source, open, ...w, ...l, p, n))))
  }
}
const joined = Buffer.concat(slices.flatMap((s) => {
  const size = Buffer.alloc(4)
  size.writeUInt32LE(s.length)
  return [size, s]
}))
const page = withBytes([joined], ([s]) => collect((p, n) => e.hbiy_report(...s, 0, p, n)))
const seconds = (performance.now() - started) / 1000
if (page.length === 0) throw new Error('the module rejected its own slices')
const [card, , fixes] = Buffer.from(page).toString().split('\0')

const out = mkdtempSync(join(tmpdir(), 'hbiy-wasm-'))
try {
  execFileSync(native, ['--claude', claude, '--codex', codex, '--out', out, ...skip.flatMap((w) => ['--skip', w])])
  const same = card === readFileSync(join(out, 'hbiy-card.svg'), 'utf8') && fixes === readFileSync(join(out, 'hbiy-fixes.md'), 'utf8')
  console.log(`imports 0, files ${slices.length}, ${(bytes / 1e9).toFixed(2)} GB, one thread ${seconds.toFixed(2)} s, wasm memory ${(e.memory.buffer.byteLength / 1e6).toFixed(0)} MB`)
  console.log(same ? 'card and fixes match the native binary byte for byte' : 'MISMATCH with the native binary')
  process.exitCode = same ? 0 : 1
} finally {
  rmSync(out, { recursive: true })
}
