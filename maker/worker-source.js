import {newQuickJSWASMModuleFromVariant} from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-wasmfile-release-sync'

// Only an isolated guest receives the user source. No host APIs are exposed.
const extract = `(root => {
 if(!root?.isObject3D) throw Error('Gunakan scene.add(mesh) atau return objek Three.js.')
 root.updateMatrixWorld(true)
 let total=0, parts=[]
 root.traverseVisible(o=>{
   if(!o.isMesh)return
   if(o.isSkinnedMesh||o.isInstancedMesh) throw Error('Gunakan mesh statis biasa.')
   const g=o.geometry
   const count=g.index?.count??g.attributes.position?.count
   total+=count
   if(total>240000) throw Error('Model melebihi 80.000 segitiga. Kurangi detail geometri.')
   if(!g.attributes.normal)g.computeVertexNormals()
   const m=o.matrixWorld, normal=new THREE.Matrix3().getNormalMatrix(m)
   const mirrored=m.determinant()<0
   const groups=Array.isArray(o.material)?g.groups:[{start:0,count}]
   for(let group of groups){
     let mat=Array.isArray(o.material)?o.material[group.materialIndex]:o.material
     if(!mat||!mat.visible)continue
     if(mat.map||mat.isShaderMaterial||mat.vertexColors)throw Error('Gunakan material warna polos tanpa tekstur, shader, atau warna per titik.')
     let p=[],n=[],v=new THREE.Vector3()
     for(let j=0;j<group.count;j++){
       let k=group.start+j+(mirrored?[0,1,-1][j%3]:0)
       let index=g.index?g.index.getX(k):k
       p.push(...v.fromBufferAttribute(g.attributes.position,index).applyMatrix4(m).toArray())
       n.push(...v.fromBufferAttribute(g.attributes.normal,index).applyNormalMatrix(normal).toArray())
     }
     if(p.length)parts.push({p,n,c:[...(mat.color?.toArray()??[1,1,1]),mat.transparent?mat.opacity:1],r:mat.roughness??0.8,m:mat.metalness??0})
     if(parts.length>400)throw Error('Batas 400 bagian per model.')
   }
 })
 if(!parts.length)throw Error('Belum ada mesh. Tambahkan mesh ke scene atau kembalikan mesh dengan return.')
 return JSON.stringify(parts)
})(result)`

function encode(parts){
 const bad=()=>{throw Error('Geometri tidak valid. Periksa ukuran, warna dan koordinat.')}
 if(!Array.isArray(parts)||!parts.length||parts.length>400)bad()
 const doc={asset:{version:'2.0',generator:'Jeda Assets'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[]}],materials:[],bufferViews:[],accessors:[]}
 let blocks=[],bytes=0,vertices=0
 function floats(a){
   if(!Array.isArray(a)||!a.every(v=>Number.isFinite(v)&&Math.abs(v)<1e6))bad()
   return Float32Array.from(a)
 }
 function attr(a,isPos){
   const i=doc.bufferViews.length
   doc.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:a.byteLength,target:34962})
   const acc={bufferView:i,componentType:5126,type:'VEC3',count:a.length/3}
   if(isPos){
     const min=[Infinity,Infinity,Infinity],max=min.map(()=>-Infinity)
     a.forEach((v,j)=>{let k=j%3;min[k]=Math.min(min[k],v);max[k]=Math.max(max[k],v)})
     Object.assign(acc,{min,max})
   }
   doc.accessors.push(acc);blocks.push(a);bytes+=a.byteLength;return i
 }
 for(let item of parts){
   let p=floats(item.p),n=floats(item.n),c=Array.from(floats(item.c))
   vertices+=p.length/3
   if(!p.length||p.length%9||n.length!==p.length||vertices>240000||c.length!==4||![...c,item.r,item.m].every(v=>Number.isFinite(v)&&v>=0&&v<=1))bad()
   for(let i=0;i<n.length;i+=3){const len=Math.hypot(n[i],n[i+1],n[i+2]);if(len<1e-8){n[i]=n[i+2]=0;n[i+1]=1}else for(let j=i;j<i+3;j++)n[j]/=len}
   doc.meshes[0].primitives.push({attributes:{POSITION:attr(p,true),NORMAL:attr(n,false)},material:doc.materials.length})
   doc.materials.push({doubleSided:true,alphaMode:c[3]<1?'BLEND':'OPAQUE',pbrMetallicRoughness:{baseColorFactor:c,roughnessFactor:item.r,metallicFactor:item.m}})
 }
 doc.buffers=[{byteLength:bytes}]
 const j=new TextEncoder().encode(JSON.stringify(doc)),padded=(j.length+3)&~3
 const output=new Uint8Array(28+padded+bytes)
 new Uint32Array(output.buffer,0,5).set([0x46546c67,2,output.length,padded,0x4e4f534a])
 output.fill(32,20,20+padded);output.set(j,20)
 new Uint32Array(output.buffer,20+padded,2).set([bytes,0x004e4942])
 let off=28+padded
 for(let a of blocks){output.set(new Uint8Array(a.buffer),off);off+=a.byteLength}
 return {buffer:output.buffer,triangles:vertices/3}
}

self.onmessage=async({data})=>{
 try{
  if(typeof data!=='string'||data.length>60000)throw Error('Batas kode 60.000 karakter.')
  const [Q,core]=await Promise.all([newQuickJSWASMModuleFromVariant(variant),fetch(new URL('three-core.txt',import.meta.url)).then(r=>r.text())])
  const vm=Q.newContext()
  vm.runtime.setMemoryLimit(64*1024*1024)
  vm.runtime.setMaxStackSize(512*1024)
  const deadline=Date.now()+5000
  vm.runtime.setInterruptHandler(()=>Date.now()>deadline)
  const run=code=>{
    const r=vm.evalCode(code)
    if(r.error){const msg=vm.dump(r.error);r.error.dispose();throw Error(String(msg?.message||msg||'Kode tidak valid').slice(0,220))}
    const str=vm.typeof(r.value)==='string'?vm.getString(r.value):''
    r.value.dispose()
    return str
  }
  run('globalThis.console={log(){},warn(){},error(){}};'+core)
  const body=data.trim().replace(/^\x60{3}(javascript|js)?\s*\n/,'').replace(/\n\x60{3}$/,'')
    .replace(/^\s*import\s+\*\s+as\s+THREE\s+from\s+["']three["'];?/,'')
    .replace(/^\s*export\s+default\s+function\s+createModel\s*\(/m,'function createModel(')
  run('const scene=new THREE.Scene();const result=(function(){\n'+body+'\n;if(typeof createModel==="function")return createModel(THREE);if(typeof model!=="undefined")return model;return scene;})() || scene')
  const result=encode(JSON.parse(run(extract)))
  self.postMessage(result,[result.buffer])
 }catch(e){self.postMessage({error:String(e.message||e).slice(0,240)})}
}
