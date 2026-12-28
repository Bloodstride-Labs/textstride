import {readFile,stat} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {createTextstride} from '../web/textstride.mjs'
const api=await createTextstride(await readFile(new URL('../web/textstride.wasm',import.meta.url)))

export function run({catalog,queries,cutoff=2}){
  if(![catalog,queries].every(a=>Array.isArray(a)&&a.every(v=>typeof v==='string'&&v.trim()&&v.length<=512))||
    !catalog.length||catalog.length*queries.length>250000||!Number.isInteger(cutoff)||cutoff<0||cutoff>8)
    throw RangeError('Check labels, cutoff and comparison budget')
  const normalize=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ').toLowerCase()
  const labels=catalog.map(normalize)
  return queries.map(query=>{
    const matches=api.rank(normalize(query),labels,cutoff)
    const best=matches[0]?.distance??null
    const tied=matches.filter(m=>m.distance===best)
    return {query,status:best===null?'unmatched':tied.length>1?'ambiguous':best===0?'exact':'suggestion',
      distance:best,candidates:tied.map(m=>({index:m.index,label:catalog[m.index]}))}
  })
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const [source,...options]=process.argv.slice(2)
    if(!source)throw Error('Usage: node tools/reconcile.mjs INPUT ')
    const info=await stat(source)
    if(!info.isFile()||info.size>8*1024*1024)throw Error('Expected a regular file within the size limit')
    const raw=await readFile(source)
    if(raw.length>8*1024*1024)throw Error('File grew beyond the size limit')
    const input=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw))
    console.log(JSON.stringify(run(input,...options)))
  }catch(error){
    console.error(error.message)
    process.exitCode=1
  }
}
