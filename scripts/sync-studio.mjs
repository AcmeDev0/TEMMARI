// The two Studio versions need local Sanity types. Copy canonical source only;
// imports resolve against each Studio's own dependency installation.
import {copyFileSync} from 'node:fs'
for (const [source, target] of [
  ['../sanity/schemaTypes/productType.ts', '../studio-temmari/schemaTypes/productType.ts'],
  ['../sanity/structure.ts', '../studio-temmari/structure.ts'],
]) copyFileSync(new URL(source, import.meta.url), new URL(target, import.meta.url))
console.log('Standalone schema and structure synchronized from sanity/.')
