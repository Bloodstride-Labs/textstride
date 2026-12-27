# Textstride

Match misspelled labels using Unicode edit distance, a distance cutoff and stable ranking. The Blood implementation runs natively and through WebAssembly.

[Live example](https://bloodstride-labs.vercel.app/textstride) · [C header](textstride.h) · [Kernel](native/lib.blood) · [Contribute](CONTRIBUTING.md)

## Quickstart

Use Node 22 or newer. The WebAssembly module is included.

```sh
git clone https://github.com/Bloodstride-Labs/textstride.git
cd textstride
node tests/check.mjs
```

Save as example.mjs in the repo root and run `node example.mjs`.

```js
import {readFile} from 'node:fs/promises'
import {createTextstride} from './web/textstride.mjs'
const lib = await createTextstride(await readFile('./web/textstride.wasm'))
console.log(lib.distance('kitten','sitting')) // 3
console.log(lib.rank('cat',['cart','cat','kitten'],1))
```

## Input and error handling

distance(a,b,cutoff) counts Unicode scalar insertions, deletions and substitutions. Above the cutoff the return value is cutoff + 1. Omit it for the exact distance. rank(query,labels,cutoff) retains matches within the cutoff, then sorts by distance and original position. The default rank cutoff is three. Inputs are case-sensitive with no implicit normalization. Each string may have at most 4,096 scalars.

The JavaScript binding throws on bad inputs. The native API returns a negative status for malformed input or insufficient output space. Discard partial output on failure. For ts_distance pass two UTF-8 byte strings and a cutoff. Distances count scalars, so a multi-code-point grapheme can require several edits.

## Browser

Run `python -m http.server 8000 --bind 127.0.0.1 --directory web` and open <http://127.0.0.1:8000/>. In a browser import the adapter and call `await createTextstride()` without a file argument. The demo processes data locally.

[Native build and test commands](CONTRIBUTING.md#verify-a-checkout) · [MIT license](LICENSE)
