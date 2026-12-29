import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createTextstride} from '../web/textstride.mjs'
const lib=await createTextstride(await readFile(new URL('../web/textstride.wasm',import.meta.url)))
function reference(left,right){
  const a=[...left],b=[...right]
  let prev=Array.from({length:b.length+1},(_,i)=>i)
  for(let i=0;i<a.length;i++){
    let row=[i+1]
    for(let j=0;j<b.length;j++)row.push(Math.min(prev[j+1]+1,row[j]+1,prev[j]+Number(a[i]!==b[j])))
    prev=row
  }
  return prev[b.length]
}
let seed=42
const random=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0
function word(){return Array.from({length:random()%24},()=>['x','ü','a','😁','中'][random()%5]).join('')}
for(let i=0;i<500;i++){
  const a=word(),b=word(),expect=reference(a,b)
  for(const k of [0,1,2,4,8,4096])assert.equal(lib.distance(a,b,k),Math.min(expect,k+1))
}
assert.deepEqual(lib.rank('cat',['bat','cot','cat','kitten'],1).map(x=>x.index),[2,0,1])
const labels=['cat','cut','cat','dog']
const exact=[{label:'cat',index:0,distance:0},{label:'cat',index:2,distance:0}]
assert.deepEqual(lib.rank('cat',labels,0),exact)
assert.deepEqual(lib.rank('cat',labels,1),[...exact,{label:'cut',index:1,distance:1}])
assert.throws(()=>lib.distance('x'.repeat(4097),'a'))

console.log('Textstride checks passed')

{
  const items=['','a','a','α','😀','abc','a😀','zzzzzz','e\u0301','é']
  const db=lib.index(items)
  for(const query of items)for(const cutoff of [0,1,2,5])
    assert.deepEqual(db.search(query,{cutoff,limit:5}).matches,lib.rank(query,items,cutoff).slice(0,5))
  assert.ok(db.search('',{cutoff:0}).skipped>0)
  assert.throws(()=>lib.index(['x'.repeat(4097)]))
  assert.throws(()=>db.search('a',{limit:0}))
}

{
  const labels=['','a','ac','α','a','😀','a😀','cat','cat','kitten','ab']
  const db=lib.index(labels)
  for(const query of labels)for(const cutoff of [0,1,3,5])for(const limit of [1,2,11])
    assert.deepEqual(db.top(query,{cutoff,limit}),lib.rank(query,labels,cutoff).slice(0,limit))
  assert.deepEqual(lib.index([]).top('cat'),[])
  assert.throws(()=>db.top('x',{limit:0}))
}

{
  const rows=lib.reconcile(['ABC','abc','desk','disk'],['Abc','desk','dusk','missing'],{cutoff:1})
  assert.deepEqual(rows.map(x=>x.status),['review','matched','review','unmatched'])
  assert.deepEqual(rows[0].candidates.map(x=>x.index),[0,1])
  assert.equal(rows[1].index,2)
  assert.equal(lib.reconcile(['desk','disk'],['desk'],{cutoff:0,margin:2})[0].status,'review')
  assert.throws(()=>lib.reconcile(['a','b'],['a'],{maxPairs:1}))
}

{
  const items=['CAT','dog','cot','dot','cat','desk']
  assert.deepEqual(lib.duplicateGroups(items).groups,[[0,1,2,3,4],[5]])
  assert.deepEqual(lib.duplicateGroups([' Café','CAFE\u0301','cafe'],{cutoff:0,maxPairs:0}).groups,[[0,1],[2]])
  assert.throws(()=>lib.duplicateGroups(items,{maxPairs:1}),/budget/)
  assert.deepEqual(lib.duplicateGroups([]).groups,[])
}

{
  const left=[{n:'Ada',region:'x'},{n:'ada',region:'x'},{n:'Ada',region:'y'},{n:'Lee',region:'z'}]
  const right=[{n:'Ada',region:'y'},{n:'Ada',region:'x'}]
  const r=lib.linkRecords(left,right,{field:'n',block:'region',cutoff:0})
  assert.deepEqual(r.rows.map(x=>x.status),['review','review','matched','unmatched'])
  assert.equal(r.rows[2].right,0)
  assert.deepEqual(r.unmatchedRight,[1])
  assert.throws(()=>lib.linkRecords(left,right,{field:'n',maxPairs:3}))
}

{
  const records=[{id:'a',label:'Café',aliases:['Cafe','CAFE','Café Central']},
                 {id:'b',label:'Coffee',aliases:['Café Central']}]
  const db=lib.aliases(records)
  records[0].aliases.length=0
  assert.equal(db.resolve(' CAFE ').id,'a')
  assert.equal(db.resolve('Cafe\u0301').id,'a')
  assert.equal(db.resolve('Café Central').status,'review')
  assert.equal(db.resolve('Cafe Central',{margin:2}).id,null)
  assert.equal(db.resolve('other',{cutoff:0}).status,'unmatched')
  assert.throws(()=>lib.aliases([records[0],records[0]]))
  assert.throws(()=>db.resolve('cafe',{limit:65}))
  const dense=lib.aliases([{id:'a',label:'cat',aliases:['bat','cot','rat']},{id:'b',label:'mat'}])
  assert.equal(dense.resolve('hat',{limit:2}).status,'review')
}
