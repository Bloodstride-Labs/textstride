import {readFile} from 'node:fs/promises'
import {createTextstride} from './web/textstride.mjs'
export {createTextstride}
export async function load(){
  return createTextstride(await readFile(new URL('./web/textstride.wasm',import.meta.url)))
}
