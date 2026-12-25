/**
 * Writes a made-up fleet: four weeks of Claude Code and Codex logs, a third of them compressed.
 * The same count always gives the same fleet, dated back from now.
 * Usage: node bench/fleet.ts OUT_DIR [SESSIONS]
 */
import { mkdirSync, utimesSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { zstdCompressSync } from 'node:zlib'

const [out, sessions = '240'] = process.argv.slice(2)
if (!out) throw new Error('usage: node bench/fleet.ts OUT_DIR [SESSIONS]')

let seed = 1
const roll = (n: number): number => {
  seed = (Math.imul(seed, 48271) >>> 0) % 0x7fffffff
  return seed % n
}
const pick = <T>(from: readonly [T, ...T[]]): T => from[roll(from.length)] ?? from[0]

const NOW = Math.floor(Date.now() / 1000)
const REPLIES = ['looks good, thanks', "that's still broken", "what's left?", 'now add the settings page', 'perfect', 'ship it', 'next, the emails', 'great'] as const
const LOOKS = ['Read', 'Grep', 'Glob'] as const

type Turn = { at: string; context: number; spoken: number; tools: { look: boolean; failed: boolean; file: string }[]; asked: string }

function turns(start: number): Turn[] {
  let at = start
  let context = 20_000
  return Array.from({ length: 2 + roll(5) }, (_, n) => {
    at += 120 + roll(900)
    context += 15_000 + roll(50_000)
    const stuck = roll(12) === 0
    const tools = Array.from({ length: 2 + roll(stuck ? 9 : 5) }, () => ({ look: roll(3) > 0, failed: stuck || roll(25) === 0, file: `/work/shop/part-${roll(300)}.ts` }))
    return { at: new Date(at * 1000).toISOString(), context, spoken: 40 + roll(900), tools, asked: n === 0 ? 'build the checkout' : pick(REPLIES) }
  })
}

function claude(id: number, start: number): object[] {
  const model = pick(['claude-opus-5-6', 'claude-fable-5-2'])
  const user = (timestamp: string, content: unknown) => ({ timestamp, cwd: '/work/shop', type: 'user', message: { role: 'user', content } })
  return turns(start).flatMap((t, n) => {
    const reply = (key: string, stop_reason: string, content: object) => ({
      timestamp: t.at, cwd: '/work/shop', type: 'assistant',
      message: { id: `m${id}-${n}-${key}`, model, stop_reason, content: [content], usage: { input_tokens: 9, cache_read_input_tokens: t.context, output_tokens: t.spoken } },
    })
    return [
      user(t.at, t.asked),
      ...t.tools.flatMap((tool, i) => {
        const call = `t${id}-${n}-${i}`
        const name = tool.look ? pick(LOOKS) : 'Edit'
        const input = tool.look ? { pattern: `${i}` } : { file_path: tool.file, old_string: `a${i}`, new_string: `b${i}` }
        return [reply(`${i}`, 'tool_use', { type: 'tool_use', id: call, name, input }), user(t.at, [{ type: 'tool_result', tool_use_id: call, is_error: tool.failed, content: '' }])]
      }),
      reply('end', 'end_turn', { type: 'text', text: 'Done. All tests pass.' }),
    ]
  })
}

function codex(id: number, start: number): object[] {
  let total = 0
  const first = new Date(start * 1000).toISOString()
  const event = (timestamp: string, payload: object) => ({ timestamp, type: 'event_msg', payload })
  const said = (at: string, type: string, text: string) => event(at, { type: 'item_completed', item: { type, content: [{ type: 'text', text }] } })
  return [
    { timestamp: first, type: 'session_meta', payload: { cwd: '/work/shop', source: 'vscode', thread_source: 'user' } },
    { timestamp: first, type: 'turn_context', payload: { cwd: '/work/shop', model: pick(['gpt-6.3-astra', 'gpt-6.2-sol']) } },
    ...turns(start).flatMap((t, n) => [
      said(t.at, 'UserMessage', t.asked),
      ...t.tools.flatMap((tool, i) => {
        const usage = { input_tokens: t.context, cached_input_tokens: t.context - 4_000, output_tokens: t.spoken, total_tokens: t.context + t.spoken }
        total += usage.total_tokens
        const status = tool.failed ? 'failed' : 'completed'
        const item = tool.look
          ? { type: 'CommandExecution', id: `c${id}-${n}-${i}`, command: ['rg', `${i}`], parsed_cmd: [{ type: 'search' }], cwd: '/work/shop', status }
          : { type: 'FileChange', id: `c${id}-${n}-${i}`, changes: { [tool.file]: {} }, status }
        return [event(t.at, { type: 'item_completed', item }), event(t.at, { type: 'token_count', info: { total_token_usage: { ...usage, total_tokens: total }, last_token_usage: usage } })]
      }),
      said(t.at, 'AgentMessage', 'Done. All tests pass.'),
    ]),
  ]
}

for (const folder of ['claude/-work-shop', 'codex/2026']) mkdirSync(join(out, folder), { recursive: true })
for (let id = 0; id < Number(sessions); id++) {
  const start = NOW - 3 * 3600 - roll(28 * 86_400)
  const packed = id % 3 === 2
  const lines = (id % 3 === 0 ? claude : codex)(id, start)
  const text = lines.map((line) => `${JSON.stringify(line)}\n`).join('')
  const path = join(out, id % 3 === 0 ? `claude/-work-shop/${String(id).padStart(36, '0')}.jsonl` : `codex/2026/rollout-2026-12-01T00-00-00-${id}.jsonl${packed ? '.zst' : ''}`)
  writeFileSync(path, packed ? zstdCompressSync(text) : text)
  utimesSync(path, NOW, start + 3 * 3600)
}
writeFileSync(join(out, 'claude/-work-shop/notes.txt'), 'not a log\n')
