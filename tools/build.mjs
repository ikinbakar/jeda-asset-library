// Run from the repository root with Node.js 20+. No package install required.
import {readFile, writeFile, mkdir, copyFile, rm} from 'node:fs/promises'
import {dirname} from 'node:path'
import {createHash} from 'node:crypto'
const output='dist'
const catalog=JSON.parse(await readFile('catalog.json','utf8'))
const validCategories=new Set(['characters','vehicles','buildings','props','nature','astronomy','geology','geography','materials','textures'])
const ids=new Set(), paths=new Set()
const files=['scene-sfx.json','audio.html','audio.css','audio.js','audio.json','mint.json','mint.js','maker/worker.js','maker/editor.js','maker/three-core.txt','maker/emscripten-module.wasm','maker/LICENSE.txt','index.html','ui.css','icons.js','app.js','viewer.js','logo-mark.png','jakarta.woff2','three-license.txt','icons-license.txt','font-license.txt','_headers']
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
const {models,groups}=JSON.parse(await readFile('mint.json','utf8'))
const allowed=new Set([...validCategories,'food','electronics','animals','clothing','science','furniture'])
const keys=new Set()
for(const [slug,key,bytes,triangles,group,style,category,env] of models){
 const id='mint-'+slug
 if(ids.has(id)||keys.has(key)||!/^[a-z0-9-]+$/.test(slug)||!/^([a-f0-9]{64})$/.test(key)
   ||!Number.isSafeInteger(bytes)||bytes<=0||!Number.isSafeInteger(triangles)
   ||!Object.hasOwn(groups,group)||!allowed.has(category)||!['indoor','outdoor','both'].includes(env))
  throw Error('Invalid Mint entry '+slug)
 ids.add(id);keys.add(key)
}
console.log('Mint: '+models.length+' entries, '+ids.size+' total.')
const audio=JSON.parse(await readFile('audio.json','utf8'))
for(const [kind,count] of [['sfx',1449],['music',39]]){
 const root=audio.roots[kind]
 if(audio.license!=='CC0-1.0'||audio[kind].length!==count||!/^https:\/\/raw\.githubusercontent\.com\/(Mcamento8\/open-game-sfx-index|uncle-sheepsky\/duru-ai-cc0-bgm)\/[a-f0-9]{40}\/$/.test(root)) throw Error('Invalid catalog '+kind)
 for(const x of audio[kind]){
  if(!x.id||ids.has(x.id)||!new URL(x.path,root).href.startsWith(root)||!/^https:\/\//.test(audio.sources[x.pack])||!(x.bytes>0&&x.seconds>0)) throw Error('Invalid audio '+x.id)
  ids.add(x.id)
 }
 console.log(kind,count)
}
const scene=JSON.parse(await readFile('scene-sfx.json','utf8'))
if(scene.length!==30)throw Error('Incomplete scene SFX')
for(const x of scene){
 const url=new URL(x.url)
 if(!/^https:\/\/raw\.githubusercontent\.com\/(BrenoBertucci\/Terrarium|ricardo\/overlay-motion|Gary06868\/QuietField|rafaelmardojai\/blanket)\/[a-f0-9]{40}\/.+\.(wav|mp3|ogg)$/.test(url.href)
  ||x.license!=='CC0-1.0'||!x.name||!x.group||new URL(x.source).protocol!=='https:'||ids.has(x.id)
  ||x.id!=='fx-'+x.sha256.slice(0,16)||!(x.seconds>0&&x.bytes>0))throw Error('Invalid scene audio '+x.id)
 ids.add(x.id)
}
console.log('Scene SFX:',scene.length)
