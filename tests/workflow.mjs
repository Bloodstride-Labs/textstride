import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {run} from '../tools/reconcile.mjs'
const raw=await readFile(new URL('../examples/input.json',import.meta.url))
const input=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw))

const results=run(input)
assert.deepEqual(results.map(r=>r.status),['exact','ambiguous','exact','exact','unmatched'])
assert.deepEqual(results[1].candidates.map(x=>x.index),[0,1])
assert.equal(run({catalog:['apple'],queries:['aple']})[0].status,'suggestion')
assert.equal(run({catalog:['A','a'],queries:['a']})[0].status,'ambiguous')
assert.throws(()=>run({...input,cutoff:-1}))

console.log('textstride workflow checks passed')
