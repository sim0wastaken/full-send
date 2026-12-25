/**
 * Opens the built page from disk with the network off, feeds it a fleet and requires the native
 * binary's rules and card. Playwright comes from wherever PLAYWRIGHT points.
 * Usage: PLAYWRIGHT=.../playwright-core/index.mjs node bench/page.ts PAGE ./hbiy FLEET_DIR BROWSER...
 */
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const [page, native, fleet, ...browsers] = process.argv.slice(2)
if (!page || !native || !fleet || browsers.length === 0) throw new Error('usage: node bench/page.ts PAGE ./hbiy FLEET_DIR BROWSER...')
const playwright = await import(pathToFileURL(resolve(process.env.PLAYWRIGHT ?? '')).href)
const out = mkdtempSync(join(tmpdir(), 'hbiy-page-'))
try {
  execFileSync(native, ['--claude', join(fleet, 'claude'), '--codex', join(fleet, 'codex'), '--out', out])
  const rules = readFileSync(join(out, 'hbiy-fixes.md'), 'utf8')
  const card = readFileSync(join(out, 'hbiy-card.svg'), 'utf8').match(/<desc>(.*)<\/desc>/)?.[1]?.replaceAll('&quot;', '"')

  const stale = join(out, 'claude')
  mkdirSync(stale)
  const [log = ''] = readdirSync(join(fleet, 'claude'), { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.jsonl'))
  copyFileSync(join(fleet, 'claude', log), join(stale, 'deleted-since-the-last-pick.jsonl'))

  await Promise.all(browsers.map(async (name) => {
    const [kind, channel] = name.split(':')
    const browser = await playwright[kind ?? ''].launch({ channel })
    try {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true })
      const tab = await context.newPage()
      const problems: string[] = []
      const requests: string[] = []
      tab.on('pageerror', (e: Error) => problems.push(e.message))
      tab.on('request', (r: { url(): string }) => /^(blob|data|file):/.test(r.url()) || requests.push(r.url()))
      await tab.goto(pathToFileURL(resolve(page)).href)
      await context.setOffline(true)
      // A folder of the same name picked before is replaced, not added to.
      await tab.setInputFiles('#pick-claude', stale)
      // The last two are inside the first two, so they must not count twice.
      for (const folder of ['codex', 'claude', 'codex/2026', 'claude/-work-shop']) await tab.setInputFiles(`#pick-${folder.split('/')[0]}`, resolve(fleet, folder))
      await tab.waitForSelector('body[data-state="judged"]', { timeout: 30_000 })
      const download = tab.waitForEvent('download')
      await tab.click('#save-rules')
      assert.equal(readFileSync(await (await download).path(), 'utf8'), rules, `${name}: rules differ from the native binary`)
      assert.equal(await tab.getAttribute('#card', 'alt'), card, `${name}: card differs from the native binary`)
      assert.equal(await tab.locator('#rules article').count(), rules.match(/^```md$/gm)?.length, `${name}: a rule is missing`)
      assert.ok(await tab.evaluate('document.documentElement.scrollWidth <= innerWidth'), `${name}: the page is wider than a phone`)
      const checkWindow = async (label: string, hint: string, options: string[]) => {
        assert.equal(await tab.textContent('#days-label'), label)
        assert.equal(await tab.textContent('#days-hint'), hint)
        assert.deepEqual(await tab.locator('#days option').allTextContents(), options)
      }
      const recent = () => checkWindow('Time window', 'All logs or a recent stretch', ['All time', 'Last 14 days', 'Last 30 days', 'Last 90 days'])
      await recent()
      await tab.selectOption('#days', '14')
      await tab.waitForSelector('body[data-state="judged"]', { timeout: 30_000 })
      assert.match(await tab.textContent('#report'), /last 14 days/, `${name}: time window filter was ignored`)
      await tab.selectOption('#days', '0')
      await tab.waitForSelector('body[data-state="judged"]', { timeout: 30_000 })
      await tab.fill('#since', new Date(Date.now() - 35 * 86_400_000).toISOString().slice(0, 10))
      await tab.locator('#since').blur()
      await tab.waitForSelector('body[data-state="compared"]', { timeout: 30_000 })
      await checkWindow('Compare stretch', 'Max days on each side of the date', [
        'Default (up to 14 days each side)', 'Up to 14 days each side', 'Up to 30 days each side', 'Up to 90 days each side',
      ])
      assert.match(await tab.textContent('#report'), /14 days before against 14 days after/)
      await tab.selectOption('#days', '30')
      await tab.waitForSelector('body[data-state="compared"]', { timeout: 30_000 })
      assert.match(await tab.textContent('#report'), /30 days before against 30 days after/)
      // The date stays valid here, so the message has to blame the skip word.
      await tab.fill('#skip', '--')
      await tab.locator('#skip').blur()
      await tab.waitForSelector('body[data-state="idle"]', { timeout: 30_000 })
      assert.match(await tab.getAttribute('#card', 'src'), /^data:/, `${name}: a refused input left the old card up`)
      assert.match(await tab.textContent('#status'), /skip word/, `${name}: the wrong field was blamed`)
      await tab.fill('#skip', 'shop')
      await tab.fill('#since', '')
      await tab.locator('#skip').blur()
      await tab.waitForSelector('body[data-state="judged"]', { timeout: 30_000 })
      await recent()
      assert.match(await tab.textContent('#report'), /last 30 days/)
      assert.match(await tab.textContent('#report'), / 0 agents/, `${name}: a skipped project was read`)
      assert.deepEqual(problems, [], `${name}: the page threw`)
      assert.deepEqual(requests, [], `${name}: the page made a request`)
      console.log(`${name} ${browser.version()}: same rules and card as the native binary, offline, no requests`)
    } finally {
      await browser.close()
    }
  }))
} finally {
  rmSync(out, { recursive: true })
}
