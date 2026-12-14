'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const root = path.join(require('node:os').homedir(), '.t3')
const data = path.join(root, 'userdata')
const cli = process.env.T3_CHECK_CLI || path.join(root, 'bin', process.platform === 'win32' ? 't3.cmd' : 't3')
function t3(...args) {
  const cmd = /\.cmd$/i.test(cli)
  return execFileSync(cmd ? process.env.ComSpec : cli, cmd ? ['/d','/s','/c', '"' + [`"${cli}"`,...args].join(' ') + '"'] : args,
    {windowsVerbatimArguments:cmd, windowsHide:true, stdio:['ignore','pipe','pipe'],encoding:'utf8',timeout:20000})
}
function check(url, [environmentId, threadId, itemId]) {
  return new Promise(resolve => {
    const ws = new WebSocket(url)
    const timeout = setTimeout(()=>finish('timeout'), 30000)
    function finish(status) {
      clearTimeout(timeout)
      resolve(status)
      ws.close()
    }
    ws.onopen = () => ws.send(JSON.stringify({_tag:'Request',id:'1',tag:'peerLinks.threadItem',payload:{environmentId,threadId,itemId},headers:[]}))
    ws.onmessage = ({data}) => {
      try {
        const response = JSON.parse(data)
        if(response._tag !== 'Exit' || response.requestId !== '1') return
        finish(response.exit?._tag === 'Success' && response.exit.value?.item ? 'ok' : 'peer read failed')
      } catch { finish('invalid response') }
    }
    ws.onerror = () => finish('socket error')
    ws.onclose = () => {clearTimeout(timeout); resolve('socket closed')}
  })
}
async function run() {
  const self = fs.readFileSync(path.join(data,'environment-id'),'utf8').trim()
  const targets = JSON.parse(fs.readFileSync(path.join(root, 'probe-targets.json'), 'utf8'))
  if (!Array.isArray(targets) || targets.length < 2 ||
      !targets.every(row => Array.isArray(row) && row.length === 3 &&
        row.every(s => typeof s === 'string' && s.trim()) && /^[a-f0-9-]{36}$/i.test(row[0])) ||
      new Set(targets.map(row => row[0])).size !== targets.length ||
      !targets.some(row => row[0] === self)) throw Error()
  const peers = targets.filter(([id])=>id!==self)
  const {origin} = JSON.parse(fs.readFileSync(path.join(data,'server-runtime.json')))
  if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw Error()
  const {token,sessionId}=JSON.parse(t3('auth','session','issue','--ttl','2m','--scope','orchestration:read','--label','T3-manual-link-check','--json'))
  if(!/^[a-f0-9-]{36}$/i.test(sessionId)) throw Error()
  try {
    await Promise.all(peers.map(async (peer,index)=>{
      const id='peer-'+(index+1)
      try {
        const res=await fetch(origin+'/api/auth/websocket-ticket/rpc',{method:'POST',headers:{authorization:'Bearer '+token},signal:AbortSignal.timeout(8000),redirect:'error'})
        if(!res.ok) throw Error()
        const {ticket}=await res.json()
        results[id]=await check(origin.replace('http:','ws:')+'/ws?orchestrationProtocol=2&wsTicket='+encodeURIComponent(ticket),peer)
      } catch { results[id]='local request failed' }
    }))
  } finally { t3('auth','session','revoke',sessionId) }
}
const results={}
run().catch(()=>{results.local='Check local targets, CLI and T3 availability'}).finally(()=>{
  const report=JSON.stringify({time:new Date().toISOString(),results})+'\n'
  fs.writeFileSync(path.join(root,'probe-status.json'),report,{mode:0o600})
  console.log(report.trim())
  if(Object.values(results).some(s=>s!=='ok'))process.exitCode=1
})
