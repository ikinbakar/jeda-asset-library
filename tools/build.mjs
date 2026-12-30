// Run from the repository root with Node.js 20+. No package install required.
import {readFile, writeFile, mkdir, copyFile, rm} from 'node:fs/promises'
import {dirname} from 'node:path'
import {createHash} from 'node:crypto'
const output='dist'
const catalog=JSON.parse(await readFile('catalog.json','utf8'))
const validCategories=new Set(['characters','vehicles','buildings','props','nature','astronomy','geology','geography','materials','textures'])
const ids=new Set(), paths=new Set()
const files=['maker/worker.js','maker/editor.js','maker/three-core.txt','maker/emscripten-module.wasm','maker/LICENSE.txt','index.html','ui.css','icons.js','app.js','viewer.js','logo-mark.png','jakarta.woff2','three-license.txt','icons-license.txt','font-license.txt','_headers']
let previews=0
for(const a of catalog.assets){
 const check=(ok,field)=>{if(!ok)throw new Error('Invalid '+field+' for '+a.id)}
 check(/^[a-z0-9_-]+$/.test(a.id)&&!ids.has(a.id),'id')
 check(validCategories.has(a.category),'category')
 check(['indoor','outdoor','both'].includes(a.environment),'environment')
 check(/^[a-z0-9_-]+(\/[a-z0-9_-]+)+\.(glb|jpg|png|webp)$/i.test(a.path)&&a.path.startsWith(a.category+'/')&&!paths.has(a.path)&&a.path.endsWith('.'+a.format),'path')
 check(typeof a.name==='string' && !/[<>"&]/.test(a.name) && Array.isArray(a.tags),'name/tags')
 check(/^https:\/\//.test(a.source)&&!/[<>"]/g.test(a.source),'source')
 check((a.animations??[]).every(n=>typeof n==='string'&&!/[<>"]/g.test(n)),'animations')
 ids.add(a.id);paths.add(a.path)
 const data=await readFile(a.path)
 check(a.bytes===data.length && createHash('sha256').update(data).digest('hex')===a.sha256,'size or sha256')
 if(a.format==='glb')check(data.toString('ascii',0,4)==='glTF'&&data.readUInt32LE(8)===data.length,'GLB')
 files.push(a.path)
 const image='thumb/'+a.id+'.webp'
 try{
  const buf=await readFile(image)
  check(buf.toString('ascii',8,12)==='WEBP','thumbnail')
  files.push(image);previews++
 }catch(e){
  if(e.code!=='ENOENT')throw e
  a.preview=a.format==='glb'?'placeholder.svg':a.path
  console.warn('Missing preview:',image)
 }
}
const sha=process.env.CF_PAGES_COMMIT_SHA
if(sha&&/^[0-9a-f]{40}$/i.test(sha))catalog.base_url='https://raw.githubusercontent.com/ikinbakar/jeda-asset-library/'+sha+'/'
await rm(output,{recursive:true,force:true})
for(const f of [...files,'placeholder.svg']){
 await mkdir(dirname(output+'/'+f),{recursive:true})
 await copyFile(f,output+'/'+f)
}
await writeFile(output+'/catalog.json',JSON.stringify(catalog,null,2)+'\n')
console.log('Jeda Assets: '+ids.size+' assets, '+previews+' thumbnails.')
