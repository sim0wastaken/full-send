/**
 * Packs the page, its script and the engine into one file that needs no server.
 * Usage: node web/build.ts hbiy.wasm OUT_DIR
 */
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const [wasm, out] = process.argv.slice(2)
if (!wasm || !out) throw new Error('usage: node web/build.ts hbiy.wasm OUT_DIR')
const read = (name: string) => readFileSync(join(import.meta.dirname, name), 'utf8')
const js = (name: string) => stripTypeScriptTypes(read(name)).replace(/^import .*$/gm, '').replace(/^export /gm, '')
const hash = (text: string) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`

const script = `'use strict';\n${js('engine.ts')}\n${js('page.ts')}`
const style = read('page.css')
const policy = [
  "default-src 'none'",
  `script-src ${hash(script)} 'wasm-unsafe-eval'`,
  `style-src ${hash(style)}`,
  'img-src blob: data:',
  'worker-src blob:',
  "form-action 'none'",
  "base-uri 'none'",
].join('; ')

const parts: Record<string, string> = {
  POLICY: policy,
  STYLE: style,
  SCRIPT: script,
  ENGINE: gzipSync(readFileSync(wasm), { level: 9 }).toString('base64'),
  CARD: `data:image/png;base64,${readFileSync(join(import.meta.dirname, 'card.png')).toString('base64')}`,
}
const html = read('page.html').replace(/\{\{([A-Z]+)\}\}/g, (_, key: string) => {
  const part = parts[key]
  if (part === undefined) throw new Error(`nothing to put in ${key}`)
  return part
})
mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'index.html'), html)
copyFileSync(join(import.meta.dirname, 'card.png'), join(out, 'card.png'))
console.log(`${join(out, 'index.html')}: ${(html.length / 1000).toFixed(0)} KB`)
