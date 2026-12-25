/** Typed access to `hbiy.wasm`. The page and the parity benchmark share it. */

type Bytes = Uint8Array<ArrayBuffer>

/** Seconds since 1970. `split` is 0 unless two stretches are compared. */
export type Frame = { days: number; split: number; now: number }

export type Log = { codex: boolean; packed: boolean; modified: number }

type Exports = {
  memory: WebAssembly.Memory
  __wasm_call_ctors?: () => void
  blood_alloc: (size: number, align: number) => number
  blood_free: (at: number, size: number) => void
  hbiy_skip: (...args: number[]) => number
  hbiy_probe: (...args: number[]) => number
  hbiy_report: (...args: number[]) => number
}

export type Report = { card: string; text: string; fixes: string }

export class Refused extends Error {}

export class Engine {
  readonly #wasm: Exports

  constructor(module: WebAssembly.Module) {
    const imports = WebAssembly.Module.imports(module).length
    if (imports > 0) throw new Error(`expected no imports, found ${imports}`)
    this.#wasm = new WebAssembly.Instance(module).exports as Exports
    this.#wasm.__wasm_call_ctors?.()
  }

  get memory(): number {
    return this.#wasm.memory.buffer.byteLength
  }

  /** The slice of a log its path already rules out, or null when it has to be read. */
  skip(words: Bytes, path: Bytes): Bytes | null {
    const slice = this.#hold([words, path], (at) => this.#answer((out, room) => this.#wasm.hbiy_skip(...at, out, room)))
    return slice.length === 1 ? null : slice
  }

  /**
   * `fill` writes the log straight into the module's memory, so a log is never held twice, and answers with
   * how much it wrote: a live log can change size between being listed and being read.
   */
  async probe(log: Log, frame: Frame, words: Bytes, path: Bytes, size: number, fill: (into: (offset: number) => Bytes) => Promise<number>): Promise<Bytes> {
    const { blood_alloc, blood_free, memory, hbiy_probe } = this.#wasm
    const room = Math.max(size, 1)
    const at = blood_alloc(room, 16) >>> 0
    if (at === 0) throw new Error('out of memory')
    try {
      const filled = await fill((offset) => new Uint8Array(memory.buffer, at + offset, size - offset))
      const head = [Number(log.codex), Number(log.packed), log.modified, frame.days, frame.split, frame.now]
      return this.#hold([words, path], (texts) => this.#answer((out, space) => hbiy_probe(...head, ...texts, at, filled, out, space)))
    } finally {
      blood_free(at, room)
    }
  }

  report(slices: Bytes[], frame: Frame, elapsedMs: number, others: number): Report {
    const row = new Uint8Array(slices.reduce((n, s) => n + 4 + s.length, 0))
    let at = 0
    for (const s of slices) {
      new DataView(row.buffer).setUint32(at, s.length, true)
      row.set(s, at + 4)
      at += 4 + s.length
    }
    const head = [frame.days, frame.split, frame.now, elapsedMs, others]
    const page = this.#hold([row], (a) => this.#answer((out, room) => this.#wasm.hbiy_report(...head, ...a, out, room)))
    const [card = '', text = '', fixes = ''] = new TextDecoder().decode(page).split('\0')
    return { card, text, fixes }
  }

  #hold<T>(inputs: Bytes[], run: (args: number[]) => T): T {
    const { blood_alloc, blood_free, memory } = this.#wasm
    const held: [number, number][] = []
    try {
      for (const bytes of inputs) {
        const at = blood_alloc(Math.max(bytes.length, 1), 16) >>> 0
        if (at === 0) throw new Error('out of memory')
        held.push([at, bytes.length])
        new Uint8Array(memory.buffer, at, bytes.length).set(bytes)
      }
      return run(held.flat())
    } finally {
      for (const [at, n] of held) blood_free(at, Math.max(n, 1))
    }
  }

  /** Runs `call` with room for the answer, again with more when it asks for it. */
  #answer(call: (out: number, room: number) => number, room = 1 << 18): Bytes {
    const at = this.#wasm.blood_alloc(room, 16) >>> 0
    if (at === 0) throw new Error('out of memory')
    try {
      const n = call(at, room) >>> 0
      if (n === 0) throw new Refused()
      if (n <= room) return new Uint8Array(this.#wasm.memory.buffer, at, n).slice()
      return this.#answer(call, n)
    } finally {
      this.#wasm.blood_free(at, room)
    }
  }
}
