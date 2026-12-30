const sample = `// Meja bundar • ubah warna atau ukurannya
const kayu = 0xd48b51
const besi = 0x394760
const meja = new THREE.Group()

function bagian(bentuk, warna, x, y, z) {
  const bahan = new THREE.MeshStandardMaterial({
    color: warna, roughness: 0.64
  })
  const benda = new THREE.Mesh(bentuk, bahan)
  benda.position.set(x, y, z)
  meja.add(benda)
}

bagian(new THREE.CylinderGeometry(1, 1, 0.12, 40),
  kayu, 0, 1.12, 0)
for (const x of [-0.48, 0.48]) {
  for (const z of [-0.48, 0.48]) {
    bagian(new THREE.BoxGeometry(0.1, 1.06, 0.1),
      besi, x, 0.53, z)
  }
}
return meja`

function db(mode,action){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('jeda-local-models',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('models',{keyPath:'id'})
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const store=req.result
   const tx=store.transaction('models',mode)
   const op=action(tx.objectStore('models'))
   tx.oncomplete=()=>{store.close();resolve(op.result)}
   tx.onabort=()=>{store.close();reject(tx.error)}
  }
 })
}
const localize=r=>({...r,path:URL.createObjectURL(r.blob)})
export async function restore(){
 const rows=await db('readonly',s=>s.getAll())
 return rows.filter(a=>valid(a.name)&&a.local&&a.blob instanceof Blob).sort((a,b)=>b.updated-a.updated).map(localize)
}
const valid=s=>/^[\p{L}\p{N} .,_()'–-]{1,60}$/u.test(s)
const $=s=>document.querySelector(s)
let worker,runId=0,url,output,edit,viewer
const dialog=$('#maker')
const code=$('#script'),name=$('#assetName'),msg=$('#makerStatus'),save=$('#saveModel'),download=$('#getGlb')
const note=(s,bad=false)=>{msg.textContent=s;msg.classList.toggle('bad',bad)}
function clear(){
 runId++;worker?.terminate();worker=null;viewer?.stop()
 if(url)URL.revokeObjectURL(url)
 url=null;output=null;save.disabled=true;download.hidden=true;download.removeAttribute('href')
 $('#runModel').disabled=false
 $('#modelStage').innerHTML='<span>Jalankan kode untuk melihat model</span>'
}
async function preview(){
 clear()
 const id=runId,source=code.value.trim()
 if(!source){note('Tempel kode Three.js atau gunakan contoh.',true);return}
 note('Menyiapkan model…');$('#runModel').disabled=true
 try{
  const data=await new Promise((resolve,reject)=>{
   const w=worker=new Worker('maker/worker.js',{type:'module'})
   const timer=setTimeout(()=>{w.terminate();reject(Error('Waktu habis. Coba kode yang lebih sederhana.'))},15000)
   w.onmessage=e=>{clearTimeout(timer);w.terminate();e.data.error?reject(Error(e.data.error)):resolve(e.data)}
   w.onerror=()=>{clearTimeout(timer);w.terminate();reject(Error('Mesin kode gagal dimuat. Periksa koneksi atau muat ulang halaman.'))}
   w.postMessage(source)
  })
  if(id!==runId)return
  const blob=new Blob([data.buffer],{type:'model/gltf-binary'})
  const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data.buffer)),b=>b.toString(16).padStart(2,'0')).join('')
  const mod=await import('../viewer.js')
  if(id!==runId)return
  viewer=mod
  url=URL.createObjectURL(blob)
  const asset={id:'preview',name:'hasil kode',path:url,category:$('#modelCategory').value}
  const thumb=await viewer.show(null,asset,true)
  if(id!==runId)return
  if(!thumb||!await viewer.show($('#modelStage'),asset)||id!==runId)return
  $('#modelStage span')?.remove()
  output={blob,sha256,preview:thumb,code:source,bytes:blob.size}
  save.disabled=false;download.href=url;download.hidden=false
  note(data.triangles.toLocaleString('id-ID')+' segitiga · '+Math.ceil(blob.size/1024)+' KB · Geser untuk memutar')
 }catch(e){
  if(id===runId)note(e.message.includes('interrupted')?'Kode melampaui batas waktu 5 detik. Periksa perulangan.':e.message,true)
 }finally{if(id===runId)$('#runModel').disabled=false}
}
export function editor({categories,update}){
 const category=$('#modelCategory'),env=$('#modelEnv')
 for(const [key,label] of categories) category.add(new Option(label,key))
 $("#loadLabel").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("#loadCode").click()}}
 const open=a=>{
  edit=a;name.value=a?.name||'';category.value=a?.category||'props';env.value=a?.environment||'both'
  code.value=a?.code||'';save.textContent=a?'Simpan perubahan':'Simpan aset'
  $('#makerTitle').textContent=a?'Edit kode':'Tambah dari kode'
  $('#removeModel').hidden=!a
  clear();note('');dialog.showModal();dialog.scrollTop=0
  if(a)preview()
 }
 $('#addCode').onclick=()=>open(null)
 $('#exitMaker').onclick=()=>dialog.close()
 dialog.onclose=clear
 $('#example').onclick=()=>{if(code.value.trim()&&code.value!==sample&&!confirm('Ganti isi editor dengan contoh meja?'))return;code.value=sample;if(!name.value)name.value='Meja bundar';preview()}
 $('#runModel').onclick=preview
 code.oninput=()=>{if(output||worker){clear();note('Kode berubah. Jalankan lagi sebelum menyimpan.')}else note('')}
 code.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')preview()}
 $('#loadCode').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  e.target.value=''
  if(f.size>60000){note('Ukuran file maksimal 60 KB.',true);return}
  if(code.value.trim()&&!confirm('Ganti kode dengan isi file?'))return
  clear();code.value=await f.text();if(!name.value)name.value=f.name.replace(/\.[^.]+$/,'').slice(0,60)
  note('File siap. Tekan Jalankan untuk melihat model.')
 }
 const fileName=()=>(name.value.trim()||'aset-jeda').replace(/[^\p{L}\p{N}_-]+/gu,'-')
 download.onclick=()=>download.download=fileName()+'.glb'
 $('#getSource').onclick=()=>{
  if(!code.value.trim()){note('Isi kode terlebih dahulu.',true);return}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([code.value],{type:'text/plain'}));a.download=fileName()+'.js';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 $('#removeModel').onclick=async()=>{
  if(!edit||!confirm('Hapus '+edit.name+' dari perangkat ini? Unduh kode dahulu bila masih diperlukan.'))return
  try{await db('readwrite',s=>s.delete(edit.id));dialog.close();update(null,edit)}catch{note('Aset gagal dihapus.',true)}
 }
 save.onclick=async()=>{
  if(!output)return
  const label=name.value.trim()
  if(!valid(label)){note('Beri nama aset dengan huruf, angka, spasi, atau tanda hubung.',true);name.focus();return}
  const data={...output,local:true,format:'glb',id:edit?.id||'local-'+crypto.randomUUID(),name:label,category:category.value,environment:env.value,tags:['kode','lokal','procedural','three.js'],updated:Date.now()}
  save.disabled=true
  try{await db('readwrite',s=>s.put(data));dialog.close();update(localize(data),edit)}
  catch{save.disabled=false;note('Penyimpanan browser tidak tersedia atau penuh. Unduh file untuk menyimpannya.',true)}
 }
 return open
}
