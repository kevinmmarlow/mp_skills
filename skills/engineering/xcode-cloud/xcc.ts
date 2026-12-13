#!/usr/bin/env bun
// Xcode Cloud status via App Store Connect API.
// Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH (.p8)
// Usage:
//   xcc.ts products                     list Xcode Cloud products (apps)
//   xcc.ts runs [product] [--limit N]   recent build runs (product = name substring or id; default all)
//   xcc.ts run <buildRunId>             one run: actions + issues + test summary
//   xcc.ts workflows <product>          workflows for a product
import { readFileSync } from 'fs'

const API = 'https://api.appstoreconnect.apple.com'
const env = (k: string) => process.env[k] || (console.error(`missing env ${k}`), process.exit(2))

const b64url = (b: ArrayBuffer | Uint8Array | string) =>
  Buffer.from(typeof b === 'string' ? b : new Uint8Array(b as ArrayBuffer)).toString('base64url')

async function token(): Promise<string> {
  const pem = readFileSync(env('ASC_KEY_PATH').replace(/^~/, process.env.HOME!), 'utf8')
  const der = Buffer.from(pem.replace(/-----[^-]+-----|\s/g, ''), 'base64')
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const now = Math.floor(Date.now() / 1000)
  const head = b64url(JSON.stringify({ alg: 'ES256', kid: env('ASC_KEY_ID'), typ: 'JWT' }))
  const body = b64url(JSON.stringify({ iss: env('ASC_ISSUER_ID'), iat: now, exp: now + 600, aud: 'appstoreconnect-v1' }))
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${head}.${body}`))
  return `${head}.${body}.${b64url(sig)}`
}

let jwt: string
async function get(path: string): Promise<any> {
  jwt ??= await token()
  const res = await fetch(path.startsWith('http') ? path : API + path, { headers: { Authorization: `Bearer ${jwt}` } })
  if (!res.ok) {
    const err = await res.text()
    console.error(`HTTP ${res.status} ${path}\n${err}`)
    if (res.status === 403) console.error('403: key role lacks access to this resource.')
    process.exit(1)
  }
  return res.json()
}

async function products() {
  const r = await get('/v1/ciProducts?limit=200&include=app')
  return r.data as any[]
}

async function findProduct(q?: string) {
  const all = await products()
  if (!q) return all
  const hit = all.filter(p => p.id === q || p.attributes.name.toLowerCase().includes(q.toLowerCase()))
  if (!hit.length) { console.error(`no product matches "${q}". Products: ${all.map(p => p.attributes.name).join(', ')}`); process.exit(1) }
  return hit
}

const fmtTime = (s?: string) => (s ? new Date(s).toLocaleString() : '-')
const dur = (a?: string, b?: string) => (a && b ? `${Math.round((+new Date(b) - +new Date(a)) / 60000)}m` : '')

const args = process.argv.slice(2)
const limIdx = args.indexOf('--limit')
const limit = limIdx >= 0 ? Number(args.splice(limIdx, 2)[1]) : 5
const [cmd = 'runs', arg] = args

switch (cmd) {
  case 'products':
    for (const p of await products()) console.log(`${p.id}\t${p.attributes.name}\t${p.attributes.productType}`)
    break
  case 'workflows':
    for (const p of await findProduct(arg)) {
      const w = await get(`/v1/ciProducts/${p.id}/workflows?limit=200`)
      console.log(`# ${p.attributes.name}`)
      for (const x of w.data) console.log(`${x.id}\t${x.attributes.name}\t${x.attributes.isEnabled ? 'enabled' : 'disabled'}`)
    }
    break
  case 'runs':
    for (const p of await findProduct(arg)) {
      const r = await get(`/v1/ciProducts/${p.id}/buildRuns?limit=${limit}&sort=-number&include=workflow,sourceBranchOrTag`)
      const inc = new Map((r.included ?? []).map((i: any) => [`${i.type}:${i.id}`, i]))
      const rel = (x: any, k: string) => { const d = x.relationships?.[k]?.data; return d ? inc.get(`${d.type}:${d.id}`) as any : undefined }
      console.log(`# ${p.attributes.name}`)
      for (const x of r.data) {
        const a = x.attributes
        const wf = rel(x, 'workflow')?.attributes?.name ?? '?'
        const br = rel(x, 'sourceBranchOrTag')?.attributes?.name ?? a.sourceCommit?.commitSha?.slice(0, 7) ?? ''
        const status = a.completionStatus ?? a.executionProgress
        const issues = a.issueCounts ? Object.entries(a.issueCounts).filter(([, n]) => n).map(([k, n]) => `${k}=${n}`).join(' ') : ''
        console.log(`#${a.number}\t${status}\t${wf}\t${br}\t${fmtTime(a.createdDate)}\t${dur(a.startedDate, a.finishedDate)}\t${issues}\t${x.id}`)
      }
    }
    break
  case 'run': {
    if (!arg) { console.error('usage: run <buildRunId>'); process.exit(2) }
    const r = await get(`/v1/ciBuildRuns/${arg}`)
    const a = r.data.attributes
    console.log(`#${a.number} ${a.completionStatus ?? a.executionProgress} started ${fmtTime(a.startedDate)} ${dur(a.startedDate, a.finishedDate)}`)
    if (a.sourceCommit) console.log(`commit ${a.sourceCommit.commitSha?.slice(0, 7)} ${a.sourceCommit.message?.split('\n')[0] ?? ''}`)
    const acts = await get(`/v1/ciBuildRuns/${arg}/actions?limit=50`)
    for (const act of acts.data) {
      const b = act.attributes
      console.log(`- ${b.name} [${b.actionType}] ${b.completionStatus ?? b.executionProgress}`)
      const iss = await get(`/v1/ciBuildActions/${act.id}/issues?limit=50`)
      for (const i of iss.data) {
        const f = i.attributes.fileSource
        console.log(`    ${i.attributes.issueType}: ${i.attributes.message}${f ? ` (${f.path}:${f.lineNumber})` : ''}`)
      }
      if (b.actionType === 'TEST') {
        const t = await get(`/v1/ciBuildActions/${act.id}/testResults?limit=200`)
        const failed = t.data.filter((x: any) => x.attributes.status === 'FAILURE')
        console.log(`    tests: ${t.data.length} results, ${failed.length} failed`)
        for (const f of failed.slice(0, 20)) console.log(`      ✗ ${f.attributes.className}.${f.attributes.name}: ${f.attributes.message ?? ''}`)
      }
    }
    break
  }
  default:
    console.error('commands: products | runs [product] [--limit N] | run <id> | workflows <product>')
    process.exit(2)
}
