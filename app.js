import {mintCatalog,getFile,downloadMint} from './mint.js'
import {editor,restore} from './maker/editor.js'
import icons from './icons.js'
const $=s=>document.querySelector(s),icon=(n,cl='')=>'<svg class="'+cl+'" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[n]+'</svg>'
document.querySelectorAll('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i))
const cats={all:['Semua aset','LayoutGrid'],mine:['Aset saya','Box'],saved:['Favorit','Heart'],animated:['Animasi','Film'],characters:['Karakter','Users'],vehicles:['Kendaraan','Car'],buildings:['Bangunan','Building2'],props:['Properti','Package'],nature:['Alam','Trees'],astronomy:['Astronomi','Orbit'],geology:['Geologi','Mountain'],geography:['Geografi','Map'],materials:['Material','Layers'],textures:['Tekstur','Images'],animals:['Hewan','Trees'],electronics:['Elektronik','Box'],furniture:['Furnitur','Package'],science:['Medis & sains','Orbit'],food:['Makanan','Package'],clothing:['Pakaian','Users']}
const loc={all:'Semua',indoor:'Indoor',outdoor:'Outdoor',both:'Keduanya'}
const names={earth:'Bumi',mercury:'Merkurius',jupiter:'Jupiter',mars:'Mars',neptune:'Neptunus',moon:'Bulan',saturn:'Saturnus',venus:'Venus',uranus:'Uranus','earth-cutaway':'Penampang Bumi','station-wagon':'Mobil keluarga','robot-expressive':'Robot ekspresif',rogue:'Petualang',mage:'Penyihir',smartphone:'Ponsel',indonesia:'Peta Indonesia',earth_clouds:'Awan Bumi',stars_milky_way:'Bima Sakti','crowd-mechanic-man-navy-overalls':'Mekanik', 'co-driver-fiona':'Fiona','stickman-static':'Stickman','two-storey-house':'Rumah dua lantai'}
const name=a=>names[a.id]||a.name
const order='hatchback rogue earth two-storey-house scooter cashier tree saturn robot-expressive pickup volcano-cutaway radio skyscraper sedan palm-tree smartphone footbridge food-courier satellite single-bed'.split(' ')
const glow={characters:'#30405a',astronomy:'#273755',buildings:'#304353',nature:'#233f3e',vehicles:'#333b54',geology:'#463a42',props:'#2c4151'}
const size=a=>a.bytes<1000000?Math.ceil(a.bytes/1000)+' KB':(a.bytes/1000000).toFixed(1)+' MB'
const grid=$('#grid'),q=$('#query'),detail=$('#detail'),codes=$('#codes')
let assetBase,cat='all',env='all',items=[],fav=new Set(),viewer,current,timer
try{fav=new Set(JSON.parse(localStorage.jedaFavorites||'[]'))}catch{}
function notify(msg){clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',2200)}
function matches(a,k){return k==='mine'&&a.local||k==='all'||k===a.category||k==='saved'&&fav.has(a.id)||k==='animated'&&a.animations?.length}
function pick(id,opts,label){return '<label class="pick"><select aria-label="'+label+'" id="'+id+'">'+opts+'</select>'+icon('ChevronDown')+'</label>'}
function menu(){
 let m='',o=''
 for(let [k,[label,i]] of Object.entries(cats)){
 let total=items.filter(a=>matches(a,k)).length
 if(k==='characters')m+='<hr><h3>Kategori</h3>'
 m+='<button data-cat="'+k+'" class="'+(k===cat?'on':'')+'" aria-pressed="'+(k===cat)+'">'+icon(i)+label+'<small>'+total+'</small></button>'
 o+='<option value="'+k+'" '+(cat===k?'selected':'')+'>'+label+' ('+total+')</option>'
 }
 $('#cats').innerHTML=m;$('#mobilecats').innerHTML=pick('category',o,'Kategori')
 $('#category').onchange=e=>choose(e.target.value)
 $('#environments').innerHTML=Object.entries(loc).map(([k,v])=>'<button data-env="'+k+'" aria-pressed="'+(k===env)+'" class="'+(k===env?'on':'')+'">'+v+'</button>').join('')
}
function choose(k){if(k!==cat||k==='mine')resetFilters();cat=k;menu();render();scrollTo(0,0)}
$('#cats').onclick=e=>{let b=e.target.closest('[data-cat]');if(b)choose(b.dataset.cat)}
$('#environments').onclick=e=>{if(e.target.dataset.env){env=e.target.dataset.env;choose(cat)}}
const formula=a=>a.format==='glb',anim=a=>!!a.animations?.length
function buttons(a){return '<div class="tools"><a class="btn blue" '+(a.mint?'data-mint="'+a.id+'" ':'')+'download="'+a.id+'.'+a.format+'" href="'+a.path+'">'+icon('Download')+'Unduh</a><button class="btn" data-code="'+a.id+'" aria-label="Salin kode '+name(a)+'" title="Salin kode">'+icon('Copy')+'Salin kode</button></div>'}
function card(a){
 let mark=a.mint?'Mint · 3D':a.local?'Kode JS':anim(a)?icon('Play')+a.animations.length+' klip':formula(a)?icon('Box')+'3D':a.format.toUpperCase()
 return '<article style="--glow:'+(glow[a.category]||'#304059')+'"><button class="art" data-view="'+a.id+'" aria-label="Pratinjau '+name(a)+'"><img loading="lazy" alt="" class="'+(formula(a)?'':'photo')+'" src="'+(a.preview||"thumb/"+a.id+".webp")+'"><span class="tag '+(anim(a)?'anim':'')+'">'+mark+'</span>'+icon('Maximize2','expand')+'</button><button class="icon heart '+(fav.has(a.id)?'liked':'')+'" data-heart="'+a.id+'" aria-label="Favorit '+name(a)+'" aria-pressed="'+fav.has(a.id)+'">'+icon('Heart')+'</button><div class="info"><button class="name" title="'+name(a)+'" data-view="'+a.id+'">'+name(a)+'</button><div class="meta">'+cats[a.category][0]+' · '+a.format.toUpperCase()+'<span>'+size(a)+'</span></div>'+buttons(a)+'</div></article>'
}
let page=0
const perPage=24
const source=$('#origin'),weight=$('#weight'),group=$('#group')
function resetFilters(){source.value=weight.value=group.value='all'}
function weightClass(a){return a.bytes<=1000000?'small':a.bytes<=2500000?'medium':'large'}
source.onchange=()=>{group.value='all';render()}
weight.onchange=()=>render()
group.onchange=()=>{if(group.value!=='all')source.value='mint';render()}
function render(keep=false){
 if(keep!==true)page=0
 let words=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
 let list=items.filter(a=>matches(a,cat)&&(env==='all'||env===a.environment||a.environment==='both'&&env!=='both')
  &&(source.value==='all'||(a.mint?'mint':'jeda')===source.value)
  &&(weight.value==='all'||weightClass(a)===weight.value)
  &&(group.value==='all'||group.value===a.group)
  &&(!words.length||words.every(w=>(a.search??=[a.id,name(a),a.name,cats[a.category][0],...a.tags,a.format,...(a.animations||[])].join(' ').toLowerCase()).includes(w))))
 let mode=$('#sort').value
 if(mode==='az')list.sort((a,b)=>name(a).localeCompare(name(b),'id'))
 if(mode==='size')list.sort((a,b)=>a.bytes-b.bytes)
 $('#count').textContent=list.length+' aset'
 const pages=Math.ceil(list.length/perPage)
 page=Math.max(0,Math.min(page,pages-1))
 $('#pages').hidden=pages<=1
 $('#pageNo').textContent=(page+1)+' / '+pages
 $('#prev').disabled=!page;$('#next').disabled=page>=pages-1
 grid.innerHTML=list.slice(page*perPage,(page+1)*perPage).map(card).join('')||'<div class="empty">'+icon('Search')+'<strong>'+(cat==='saved'&&!fav.size?'Belum ada favorit. Tekan ikon hati pada kartu.':'Tidak ada aset yang cocok.')+'</strong><button class="btn" id="reset">Tampilkan semua</button></div>'
}
$('#prev').onclick=()=>{page--;render(true);scrollTo(0,0)}
$('#next').onclick=()=>{page++;render(true);scrollTo(0,0)}
document.addEventListener('error',e=>{
 const im=e.target
 if(im instanceof HTMLImageElement&&im.src.startsWith('https://mint.gg/'))im.src='placeholder.svg'
},true)
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-mint]')
 if(button){e.preventDefault();downloadMint(items.find(a=>a.id===button.dataset.mint),button)}
})
grid.onclick=e=>{
 let b=e.target.closest('button');if(!b)return
 if(b.id==='reset'){q.value='';env='all';resetFilters();choose('all')}
 let id=b.dataset.heart
 if(id){if(fav.has(id))fav.delete(id);else fav.add(id);try{localStorage.jedaFavorites=JSON.stringify([...fav])}catch{}menu();render(true)}
 if(b.dataset.view)location.hash='aset/'+b.dataset.view
}
document.addEventListener('click',e=>{let c=e.target.closest('[data-code]');if(c)copyDialog(items.find(a=>a.id===c.dataset.code))})
q.oninput=()=>{render();scrollTo(0,0)};$('#sort').onchange=render
document.addEventListener('keydown',e=>{if(!$('#maker').open&&e.key==='/'&&!detail.open&&!codes.open&&document.activeElement!==q){e.preventDefault();q.focus()}})
const topbar=t=>'<div class="top"><h2>'+t+'</h2><button class="icon close" aria-label="Tutup">'+icon('X')+'</button></div>'
async function copy(text,btn){
 try{await navigator.clipboard.writeText(text)}catch{
 let el=document.createElement('textarea');el.value=text;(btn.closest('dialog')||document.body).append(el);el.select();let ok=document.execCommand('copy');el.remove();if(!ok){prompt('Salin secara manual',text);return}}
 let old=btn.innerHTML;btn.innerHTML=icon('Check')+'Tersalin';btn.disabled=true;setTimeout(()=>{btn.innerHTML=old;btn.disabled=false},1500)
}
function copyDialog(a){
 let url=new URL(a.path,assetBase).href,glb=formula(a)
 let opts=a.local?['Kode sumber','Jeda Studio']:glb?['Jeda Studio','Three.js','URL file','ID katalog']:['URL file','Three.js','ID katalog']
 codes.innerHTML=topbar('Salin kode')+'<p></p>'+pick('fmt',opts.map(x=>'<option>'+x+'</option>').join(''),'Format kode')+'<p id="note"></p><textarea readonly aria-label="Kode aset"></textarea><button id="copy" class="btn blue wide">'+icon('Copy')+'Salin kode</button>'
 codes.querySelector('p').textContent=name(a)+' · '+a.format.toUpperCase()
 let field=codes.querySelector('textarea')
 async function format(){
 let type=$('#fmt').value,studio=type==='Jeda Studio',js=type==='Three.js'
 const btn=codes.querySelector('#copy'),note=codes.querySelector('#note')
 btn.disabled=false
 if(studio&&a.mint&&!a.sha256){
  field.value='';btn.disabled=true;note.textContent='Menghitung ID Studio dari GLB asli…'
  try{await getFile(a)}catch{
   if(codes.contains(field)&&$('#fmt').value===type)note.textContent='GLB gagal dimuat. Pilih URL file atau coba lagi.'
   return
  }
  if(!codes.contains(field)||$('#fmt').value!==type)return
  btn.disabled=false
 }
 field.value=a.local&&!studio?a.code:studio?JSON.stringify({glb:'u:'+a.sha256.slice(0,16)}):js?(glb?"import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';\nconst model = await new GLTFLoader().loadAsync('"+url+"');\nscene.add(model.scene);":"import { TextureLoader } from 'three';\nconst texture = await new TextureLoader().loadAsync('"+url+"');"):type==='ID katalog'?a.id:url
 field.rows=(js||a.local&&!studio)?8:2
 $('#note').textContent=a.local&&!studio?'Kode asal model lokal. Tempel di Tambah dari kode untuk membuat salinan.':studio?'Unduh file, lalu pilih “Unggah .glb” di Model 3D di Studio pada perangkat yang sama. Gunakan properti glb ini untuk benda di naskah Three.js.':js?'Gunakan di proyek Three.js'+(glb?' dengan scene yang sudah dibuat.':'.'):type==='ID katalog'?(a.mint?'ID Jeda Assets untuk katalog Mint.':'ID untuk mencari aset di catalog.json.'):'Tautan langsung ke file asli.'
 }
 $('#fmt').onchange=format;format();$('#copy').onclick=e=>copy(field.value,e.currentTarget);codes.showModal()
}
function closeDetail(){if(detail.open)detail.close();current=null;viewer?.stop();if(location.hash.startsWith('#aset/'))history.replaceState(null,'',location.pathname+location.search)}
for(let d of [detail,codes]){
 d.onclick=e=>{if(e.target.closest('.close')||e.target===d&&!(e.clientX>=d.getBoundingClientRect().left&&e.clientX<=d.getBoundingClientRect().right&&e.clientY>=d.getBoundingClientRect().top&&e.clientY<=d.getBoundingClientRect().bottom))d===detail?closeDetail():d.close()}
 d.oncancel=e=>{e.preventDefault();d===detail?closeDetail():d.close()}
}
let openEditor
async function route(){
 if($('#maker').open)$('#maker').close()
 if(codes.open)codes.close()
 let a=items.find(x=>location.hash==='#aset/'+x.id)
 if(!a){closeDetail();return}
 current=a;viewer?.stop()
 let glb=formula(a),motion=anim(a)
 detail.innerHTML=topbar(name(a))+'<div class="stage" style="--glow:'+(glow[a.category]||'#324256')+'">'+(glb?'<span>Memuat model…</span><button id="home" class="icon" aria-label="Atur ulang kamera">'+icon('RotateCcw')+'</button>':'<img alt="'+name(a)+'" src="'+a.path+'">')+'</div><p class="tip">'+(glb?'Geser untuk memutar · Cubit atau gulir untuk zoom':'')+'</p><div id="controls"></div><div class="row"><div class="meta">'+cats[a.category][0]+' · '+loc[a.environment]+' · '+a.format.toUpperCase()+' · '+size(a)+'</div><button class="link" id="share">'+icon('Link2')+'Salin tautan</button></div><details><summary>Kredit dan lisensi</summary><a href="'+a.source+'" target="_blank" rel="noopener"></a><div></div></details>'+buttons(a)
 if(a.local){
  detail.querySelector('details').remove()
  const btn=$('#share')
  btn.textContent='Edit kode'
  btn.onclick=()=>{closeDetail();openEditor(a)}
  }else{
 detail.querySelector('details a').textContent=a.credit;detail.querySelector('details div').textContent=a.source_terms+' · '+a.changes
 $('#share').onclick=e=>copy(location.href,e.currentTarget)
 }
 if(!detail.open)detail.showModal();detail.scrollTop=0
 if(!glb)return
 try{
 viewer=await import('./viewer.js')
 if(current!==a)return
 $('#home').onclick=viewer.home
 let blobUrl
 try{
  if(a.mint){
   const file=await getFile(a)
   if(current!==a)return
   blobUrl=URL.createObjectURL(file)
  }
  if(!await viewer.show($('#detail .stage'),blobUrl?{...a,path:blobUrl}:a)||current!==a)return
 }finally{if(blobUrl)URL.revokeObjectURL(blobUrl)}
 $('#detail .stage span').remove()
 if(motion){
 let opts=[...a.animations].sort((x,y)=>Number(/^(idle|parado)$/i.test(y))-Number(/^(idle|parado)$/i.test(x)))
 $('#controls').innerHTML='<div class="player">'+pick('clip',opts.map(x=>'<option value="'+x+'">'+x.replaceAll('_',' ')+'</option>').join(''),'Pilih animasi')+'<button class="btn" id="play"></button></div>'
 let state=p=>$('#play').innerHTML=p?icon('Pause')+'Jeda':icon('Play')+'Putar'
 state(false);$('#clip').onchange=()=>{viewer.play($('#clip').value);state(true)}
 $('#play').onclick=()=>state(viewer.toggle())
 }
 }catch(e){if(current===a){console.error(e);$('#detail .stage').innerHTML='<img alt="" src="'+(a.preview||"thumb/"+a.id+".webp")+'">';$('.tip').textContent='3D tidak tersedia di browser ini. File tetap bisa diunduh.'}}
}
try{
 let data=await (await fetch('catalog.json')).json()
 assetBase=data.base_url || new URL(".",location.href).href
 items=data.assets.sort((a,b)=>(order.indexOf(a.id)+1||100)-(order.indexOf(b.id)+1||100))
 openEditor=editor({categories:Object.entries(cats).slice(4).map(([k,[label]])=>[k,label]),update:(a,old)=>{
  if(old){URL.revokeObjectURL(old.path);items=items.filter(x=>x.id!==old.id)}
  if(a)items.unshift(a)
  else if(old){fav.delete(old.id);try{localStorage.jedaFavorites=JSON.stringify([...fav])}catch{}}
  q.value='';env='all';$('#sort').value='default';choose('mine')
  notify(a?'Tersimpan di Aset saya':'Aset dihapus dari perangkat')
 }})
 try{items.unshift(...await restore())}catch{notify('Penyimpanan lokal tidak tersedia')}
 $('#addCode').disabled=false
 menu();render()
 let loading=true
 const navigate=()=>{if(!loading||!location.hash.startsWith('#aset/mint-'))route()}
 window.addEventListener('hashchange',navigate);navigate()
 try{
  const {assets,groups}=await mintCatalog()
  const highlights=new Set(['mint-adventure-touring-motorcycle','mint-vintage-wooden-radio','mint-bus-station','mint-vintage-crt-television'])
  items.splice(8,0,...assets.filter(a=>highlights.has(a.id)))
  items.push(...assets.filter(a=>!highlights.has(a.id)))
  for(const [k,v] of Object.entries(groups).sort((a,b)=>a[1][2].localeCompare(b[1][2],'id')))group.add(new Option(v[2],k))
  $('#mintStatus').hidden=true;group.disabled=false
  menu();render(true)
 }catch(e){$('#mintStatus').textContent='Katalog Mint gagal dimuat. Muat ulang untuk mencoba lagi.';console.error(e)}
 loading=false
 if(location.hash.startsWith('#aset/mint-'))route()
}catch(e){grid.innerHTML='<button class="btn" onclick="location.reload()">Gagal memuat. Coba lagi</button>';console.error(e)}
