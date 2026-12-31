const $=s=>document.querySelector(s), player=$('audio'), q=$('#q'), group=$('#group'), sort=$('#sort')
let data,kind,page,active,timer
const size=16,fmt=n=>n.toLocaleString('id-ID')
const aliases={hujan:'rain',sungai:'stream',burung:'bird',pantai:'waves',sepatu:'footstep',pintu:'door',kayu:'wood',kaca:'glass',koin:'coin',buku:'book',buka:'open',tutup:'close',klik:'click',kain:'cloth',karpet:'carpet',ledakan:'explosion',logam:'metal',lompat:'jump',pedang:'sword',air:'water',tembak:'shot',lari:'run',tenang:'santai',uang:'coin'}
function notice(text){
 clearTimeout(timer)
 $('#msg').textContent=text
 $('#msg').hidden=false
 timer=setTimeout(()=>$('#msg').hidden=true,3500)
}
function mark(){
 for(const row of document.querySelectorAll('article')){
  const current=row.id===active
  row.classList.toggle('active',current)
  const playing=current&&!player.paused
  row.firstChild.textContent=playing?'Ⅱ':'▶︎'
  row.firstChild.setAttribute('aria-label',(playing?'Jeda ':'Putar ')+row.querySelector('b').textContent)
 }
}
function stop(){
 active=null
 player.pause()
 player.removeAttribute('src')
 player.load()
 $('aside').hidden=true
 mark()
}
function play(item,url){
 if(active!==item.id){
  active=item.id
  $('#track').textContent=item.name
  player.src=url
  $('aside').hidden=false
 }else if(!player.paused)return player.pause()
 player.play().catch(e=>{if(e.name!=='AbortError')notice('Gagal memutar. Coba unduh atau buka sumber.')})
}
async function save(btn,item,url){
 btn.disabled=true
 btn.textContent='Mengunduh…'
 try{
  const r=await fetch(url)
  if(!r.ok)throw Error()
  const blob=await r.blob()
  if(blob.size!==item.bytes)throw Error()
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=decodeURIComponent(item.url.split('/').pop())
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch{notice('Unduhan gagal. Coba tautan sumber.')}
 finally{btn.disabled=false;btn.textContent='Unduh'}
}
function duration(t){
 return t<60?fmt(+t.toFixed(3))+' dtk':Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
}
function row(x){
 const url=x.url
 const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e}
 const r=document.createElement('article'), info=document.createElement('div')
 const start=el('button','▶︎'),copy=el('button','Salin URL'),download=el('button','Unduh')
 r.id=x.id
 start.className='play'
 start.onclick=()=>play(x,url)
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(url);notice('URL audio disalin')}
  catch{prompt('Salin URL audio',url)}
 }
 download.onclick=()=>save(download,x,url)
 const credit=el('a','Sumber ↗')
 credit.href=x.source||data.sources[x.pack]
 credit.target='_blank'
 credit.rel='noopener'
 const meta=el('small',[x.group,duration(x.seconds),x.url.split('.').pop().toUpperCase(),x.pause?'Ada jeda':''].filter(Boolean).join(' · ')+' · ')
 meta.append(credit)
 info.append(el('b',x.name),meta)
 r.append(start,info,copy,download)
 return r
}
function render(){
 const terms=q.value.toLowerCase().trim().split(/\s+/)
 const items=data[kind].filter(x=>{
  if(group.value&&group.value!==x.group)return false
  const s=[x.name,x.tags,x.group,x.pack].join(' ').toLowerCase()
  return terms.every(t=>s.includes(t)||(aliases[t]&&s.includes(aliases[t])))
 })
 if(sort.value)items.sort((a,b)=>(a.seconds-b.seconds)*Number(sort.value))
 $('#count').textContent=items.length?fmt(items.length)+' audio':'Audio tidak ditemukan. Coba kata lain atau ubah kategori.'
 $('#list').replaceChildren(...items.slice(page*size,(page+1)*size).map(row))
 $('#prev').disabled=!page
 $('#next').disabled=(page+1)*size>=items.length
 $('#page').textContent=items.length?(page+1)+' / '+Math.ceil(items.length/size):''
 mark()
}
function init(){
 stop()
 kind=location.hash==='#music'?'music':location.hash==='#all'?'sfx':'scene'
 document.body.classList.toggle('music',kind==='music')
 for(const k of ['music','sfx','scene']){
  $('#tab-'+k+' small').textContent=fmt(data[k].length)
  $('#tab-'+k).setAttribute('aria-current',String(k===kind))
 }
 q.placeholder=kind==='music'?'Cari musik, misalnya lofi atau narasi':'Cari efek suara, misalnya hujan atau pintu'
 q.value=sort.value=''
 group.replaceChildren(new Option('Semua kategori',''),...[...new Set(data[kind].map(x=>x.group))].sort().map(g=>new Option(g,g)))
 page=0
 render()
}
try{
 const [catalog,extra]=await Promise.all(['audio.json','scene-sfx.json'].map(async path=>(await fetch(path)).json()))
 data=catalog
 for(const k of ['sfx','music'])for(const x of data[k])x.url=data.roots[k]+x.path
 const everyday=data.sfx.filter(x=>['impact-sounds','rpg-audio','oga-footsteps'].includes(x.pack))
 data.scene=[...extra,...everyday]
 data.sfx=[...extra,...data.sfx]
 init()
 window.onhashchange=init
 player.onplay=player.onpause=player.onended=mark
 $('#close').onclick=stop
 q.oninput=sort.onchange=group.onchange=()=>{page=0;render()}
 for(const [id,d] of [['prev',-1],['next',1]])$('#'+id).onclick=()=>{page+=d;render();$('section').scrollIntoView()}
}catch{$('#count').textContent='Katalog belum bisa dimuat. Muat ulang halaman.'}
