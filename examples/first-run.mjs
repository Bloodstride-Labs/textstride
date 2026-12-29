import assert from 'node:assert/strict'
import { load } from '../node.mjs'

const api = await load()
const matches = api.rank('cat', ['bat', 'notebook', 'cot'], 1)
const best = matches.filter(item => item.distance === matches[0].distance)
assert.deepEqual(best.map(item => item.index), [0, 2])
assert.equal(api.rank('cat', ['notebook'], 1).length, 0)
console.log('Review ' + best.map(item => item.label).join(' or '))
