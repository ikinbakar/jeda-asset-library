import {build} from 'esbuild'
import {copyFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {dirname,join} from 'node:path'
const resolve = createRequire(import.meta.url).resolve
const opts = {bundle:true, minify:true, platform:'browser', target:'es2020'}
await build({...opts,entryPoints:[join(dirname(resolve('three')),'three.core.js')],format:'iife',globalName:'THREE',outfile:'maker/three-core.txt'})
await build({...opts,entryPoints:['maker/worker-source.js'],format:'esm',outfile:'maker/worker.js'})
await copyFile(join(dirname(resolve('@jitl/quickjs-wasmfile-release-sync')),'emscripten-module.wasm'),'maker/emscripten-module.wasm')
