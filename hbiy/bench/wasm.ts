/**
 * Runs the browser engine over folders of logs and requires the native binary's card and fixes.
 * Prints counts and timings only.
 * Usage: node bench/wasm.ts hbiy.wasm ./hbiy CLAUDE_DIR CODEX_DIR [SKIP_WORD...]
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Engine, Refused } from '../web/engine.ts'

const [wasm, native, claude, codex, ...skip] = process.argv.slice(2)
if (!wasm || !native || !claude || !codex) throw new Error('usage: node bench/wasm.ts hbiy.wasm ./hbiy CLAUDE_DIR CODEX_DIR [SKIP_WORD...]')

const engine = new Engine(new WebAssembly.Module(readFileSync(wasm)))
const utf8 = new TextEncoder()
const words = utf8.encode(skip.join('\n'))
const frame = { days: 0, split: 0, now: Math.floor(Date.now() / 1000) }

for (const [what, attempt] of [
  ['a skip word without letters', () => engine.skip(utf8.encode('--'), utf8.encode('x'))],
  ['skip words that are not UTF-8', () => engine.skip(new Uint8Array([0xff]), utf8.encode('x'))],
  ['a damaged slice', () => engine.report([new Uint8Array([1, 2, 3])], frame, 0, 0)],
] as const) {
  try {
    attempt()
  } catch (e) {
    if (e instanceof Refused) continue
    throw e
  }
  throw new Error(`the module accepted ${what}`)
}

const started = performance.now()
const slices: Uint8Array<ArrayBuffer>[] = []
let bytes = 0
for (const root of [claude, codex]) {
  for (const name of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
    const packed = name.endsWith('.jsonl.zst')
    if (!packed && !name.endsWith('.jsonl')) continue
    const path = join(root, name)
    const skipped = engine.skip(words, utf8.encode(path))
    if (skipped) {
      slices.push(skipped)
      continue
    }
    const log = readFileSync(path)
    bytes += log.length
    const about = { codex: root === codex, packed, modified: Math.floor(statSync(path).mtimeMs / 1000) }
    slices.push(await engine.probe(about, frame, words, utf8.encode(path), log.length, async (into) => {
      into(0).set(log)
      return log.length
    }))
  }
}
const { card, fixes } = engine.report(slices, frame, 0, 0)
const seconds = (performance.now() - started) / 1000

const out = mkdtempSync(join(tmpdir(), 'hbiy-wasm-'))
try {
  execFileSync(native, ['--claude', claude, '--codex', codex, '--out', out, ...skip.flatMap((w) => ['--skip', w])])
  const same = card === readFileSync(join(out, 'hbiy-card.svg'), 'utf8') && fixes === readFileSync(join(out, 'hbiy-fixes.md'), 'utf8')
  console.log(`imports 0, files ${slices.length}, ${(bytes / 1e9).toFixed(2)} GB, one thread ${seconds.toFixed(2)} s, wasm memory ${(engine.memory / 1e6).toFixed(0)} MB`)
  console.log(same ? 'card and fixes match the native binary byte for byte' : 'MISMATCH with the native binary')
  process.exitCode = same ? 0 : 1
} finally {
  rmSync(out, { recursive: true })
}
