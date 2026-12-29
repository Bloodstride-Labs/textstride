# Textstride

Match misspelled labels using Unicode edit distance, a distance cutoff and stable ranking. The Blood implementation runs natively and through WebAssembly.

[Live example](https://bloodstride-labs.vercel.app/textstride) · [C header](textstride.h) · [Kernel](native/lib.blood) · [Contribute](CONTRIBUTING.md)

**Try it offline** · [Flag ambiguous product names](examples/first-run.mjs) · [Find an open starter task](https://github.com/Bloodstride-Labs/textstride/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+-linked%3Apr+label%3A%22good+first+issue%22)

Avoid silently choosing the first product when two labels are equally close. From this checkout with Node.js 22+, run `node examples/first-run.mjs`. Expect `Review bat or cot`.

**[Open the workbench · Reconcile product labels](https://textstride.vercel.app/workbench/)**

Compare imported names with your approved catalog. Flag ties for human review and export a decision queue without changing the original text. Use one label per line. Matching normalizes case, spaces and Unicode. Up to 250,000 label comparisons.

For a local preview, run `python -m http.server 8000 --bind 127.0.0.1 --directory web` from this checkout and open [the local workbench](http://127.0.0.1:8000/workbench/). Run `node tests/workbench.mjs` to exercise the sample and error cases.

## Reconcile imported labels against a canonical catalog

Produce an audit of exact matches, unique spelling suggestions, ambiguous ties and unmatched labels. Keep the original text and catalog indexes so a reviewer can check suggestions before importing.

~~~sh
node tools/reconcile.mjs examples/input.json
~~~

Run from the repository root with Node.js 22 or newer. The result goes to standard output. Redirect it to a new file to use it in another tool. The command accepts regular files up to 8 MiB. Supply catalog and queries arrays and an optional edit cutoff from 0 to 8. Matching uses NFC normalization, collapsed whitespace and lowercase spelling. Exact refers to normalized text. Equal best candidates are all retained. Use nonempty labels up to 512 UTF-16 units and at most 250,000 comparisons.

Import the named function `run` from `./tools/reconcile.mjs` for programmatic use. See [the workflow tests](tests/workflow.mjs) for input and output examples.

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

## Install a local release candidate

Use Node.js 22+ and npm. From this checkout run `npm pack --ignore-scripts`. In a separate project install the resulting file with `npm install --offline --ignore-scripts /path/to/package.tgz`, replacing the path with the printed tarball name. The package is marked private to prevent accidental publication. No registry release is implied.

~~~js
import {load} from '@bloodstride-labs/textstride'
const api = await load()
console.log(Object.keys(api))
~~~

The workflow subpath exports run for the file workflow. Use `python tests/package_check.py` for a clean offline installation and consumer check.

## Reapply verified aliases

The reconciliation input accepts an optional aliases array. For example, `{"query":"MNT","index":0,"label":"Mint Tea"}` maps a spelling to the exact zero-based catalog entry after a human decision. Approved rows retain their input spelling and have status approved with a null edit distance. A changed target label, missing ID or duplicate normalized query fails before matching. Review and regenerate the mapping if you reorder the catalog.

## Reuse a catalog

Build `const db = api.index(labels)` once, then use `db.search(query, {cutoff:2, limit:5})`. Results include matches, evaluated and skipped counts. Blood counts UTF-8 scalar lengths in one packed batch. The adapter skips buckets whose length difference exceeds the edit budget, then calls the same Blood distance kernel as exhaustive ranking. Ties keep the original input order. Normalize before indexing if desired. The index snapshots up to one million labels, 24 MiB encoded and 4,096 scalars per string. Broad cutoffs can still evaluate and sort every label.

In a Windows v26.2.0 Node process with 1827 USGS location labels, building took 8.27 ms. 24 top-20 queries took 109.68 ms in total and skipped 29778 candidate evaluations. Every result matched exhaustive ranking at cutoffs 0, 1 and 3. Process peak RSS including the comparison and JSON checks was 58248 KiB. Single local run, no warmup.

## Return only the best matches

Build `const db = api.index(labels)` and call `db.top(query,{cutoff:2,limit:5})`. The packed catalog is copied into Wasm per query. Blood validates cumulative byte offsets, prunes by Unicode scalar length and maintains at most 1,024 ranked candidates. Equal distances use original row order. The kernel retains one length per input label. For large limits or queries that prune most candidates, compare against db.search on your own data before choosing.

## Separate ambiguous labels for human review

`api.reconcile(['desk','disk'],['desk','dusk','boat'],{cutoff:1})` returns matched, review and unmatched rows. Normalization trims and collapses whitespace, applies NFC and lowercases. Blood ranks the two best candidates and retains original source IDs. A gap smaller than margin sends a row to review, even if the second candidate is just beyond the cutoff. The default gap is one edit. Review and unmatched rows never receive an automatic ID. The default budget is one million candidate pairs.

## Find groups of likely duplicates

`api.duplicateGroups(labels,{cutoff:1,maxPairs:250000})` returns original row IDs grouped by connectivity. Exact normalized duplicates share a representative. For other rows the Blood distance kernel evaluates only compatible length buckets. Chains are transitive, so two labels in one group may differ by more than the cutoff. Treat these as review groups before changing data. The result is ordered by earliest source position. The operation rejects the entire request if it would exceed the comparison budget.

## Link two record sets without reusing a match

Call `api.linkRecords(left,right,{field:'name',block:'region',cutoff:2,margin:1})`. Both sides must have the chosen string field. An optional exact string block restricts candidates before ranking. A match must be the unique preferred choice in both directions. Ties and competing choices go to review. Results use original positions, include candidate IDs and distances and list unclaimed right rows. The comparison budget counts both directions. No records are mutated or automatically merged.

## Match aliases without double-counting a candidate

Create an index with <code>api.aliases([{id:'a',label:'Café',aliases:['Cafe']},{id:'b',label:'Tea'}])</code>. Call <code>index.resolve('cafe', {cutoff:2, margin:1, limit:5})</code>. It returns the canonical ID, status and distinct candidates with the original label, matching term and edit distance.

Aliases are normalized for whitespace, NFC and lowercase. Blood ranks the terms. Only the strongest term per ID competes for the match. Equal scores across different IDs go to review. A missing or ambiguous match has a null ID. Use up to 15 aliases per entity, a candidate limit of 2–64 and a catalog of up to 50,000 entities within the text budget. Rebuild the index after catalog changes.
