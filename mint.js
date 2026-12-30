// Mint artifact URLs are opaque. Only the downloaded bytes determine the Studio ID.
const root='https://mint.gg/free-3d-models/'
const labels={motorcycle:'Motor',smartphone:'Ponsel',television:'Televisi',house:'Rumah',bridge:'Jembatan',building:'Gedung',chair:'Kursi',truck:'Truk',car:'Mobil',tree:'Pohon',table:'Meja',ship:'Kapal',boat:'Perahu',train:'Kereta',plane:'Pesawat',bed:'Tempat tidur',tower:'Menara',lamp:'Lampu',helmet:'Helm',bus:'Bus',bicycle:'Sepeda',skyscraper:'Gedung tinggi',radio:'Radio',rock:'Batu',cat:'Kucing',dog:'Anjing',horse:'Kuda',station:'Stasiun',hospital:'Rumah sakit',school:'Sekolah',castle:'Kastel',camera:'Kamera',watch:'Jam tangan',sofa:'Sofa'}
export async function mintCatalog(){
 const {groups,words,models}=await (await fetch('mint.json')).json()
 const assets=models.map(([slug,key,bytes,triangles,group,style,category,environment])=>{
  const parts=slug.split('-'), title=parts.map(w=>w[0].toUpperCase()+w.slice(1))
  const noun=labels[parts.at(-1)]
  const name=noun?[noun,...title.slice(0,-1)].join(' '):title.join(' ')
  const source=root+slug
  return {id:'mint-'+slug,name,source,format:'glb',mint:true,category,group,environment,bytes,triangles,
   tags:[slug.replaceAll('-',' '),style,groups[group][2],...parts.map(w=>words[w]||'')],
   path:'https://cdn.mint.gg/owned-artifacts/'+key,preview:source+'.webp',
   credit:'Mint · '+title.join(' '),source_terms:'CC0 1.0',changes:'GLB asli · '+triangles.toLocaleString('id-ID')+' segitiga · '+style}
 })
 return {assets,groups}
}
let last
export function getFile(a){
 if(last?.id===a.id)return last.pending
 const pending=(async()=>{
  const response=await fetch(a.path,{signal:AbortSignal.timeout(45000)})
  if(!response.ok)throw Error('Mint '+response.status)
  const buf=await response.arrayBuffer()
  if(buf.byteLength!==a.bytes||new DataView(buf).getUint32(0,true)!==0x46546c67)throw Error('Invalid GLB')
  const digest=await crypto.subtle.digest('SHA-256',buf)
  a.sha256=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
  return new Blob([buf],{type:'model/gltf-binary'})
 })()
 last={id:a.id,pending}
 pending.catch(()=>{if(last?.pending===pending)last=null})
 return pending
}
export async function downloadMint(a,button){
 const original=button.innerHTML
 if(button.ariaBusy==='true')return
 button.ariaBusy='true';button.textContent='Memuat…'
 try{
  const url=URL.createObjectURL(await getFile(a)),link=document.createElement('a')
  link.href=url;link.download=a.id+'.glb';link.click()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
 }catch{
  button.href=a.source;button.removeAttribute('download');button.removeAttribute('data-mint')
  button.target='_blank';button.rel='noopener';button.textContent='Buka Mint ↗'
  return
 }finally{
  button.ariaBusy='false'
  if(button.hasAttribute('data-mint'))button.innerHTML=original
 }
}
