import assert from 'node:assert/strict'
import {load} from '@bloodstride-labs/textstride'
const api=await load()
assert.equal(api.distance('cat','cut'),1)
import {run} from '@bloodstride-labs/textstride/workflow'
assert.equal(typeof run,'function')
