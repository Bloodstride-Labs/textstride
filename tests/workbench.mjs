import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {execute} from '../web/workbench/operation.mjs'
import {config} from '../web/workbench/config.mjs'
const sample=Object.fromEntries(config.fields.map(f=>[f.id,f.value]))
const check=(values={})=>execute({...sample,sample:true,...values},url=>readFile(url))
const result=await check()
assert.ok(result.report!==undefined||result.file)

assert.equal(result.stats.Exact,2)
assert.equal(result.rows[3].status,'ambiguous')
assert.equal((await check({review:'ties'})).report.length,1)
await assert.rejects(check({queries:''}))

console.log('Textstride workbench checks passed')
