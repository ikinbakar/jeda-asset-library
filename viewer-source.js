import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
let renderer,model,controls,mixer,action,clips,frame,previous,scene,camera,viewer,seq=0,asset,ro
function clean(o){o?.traverse(n=>{n.geometry?.dispose();for(let m of [n.material].flat())if(m){for(let k in m)if(m[k]?.isTexture)m[k].dispose();m.dispose()}})}
export function stop(){
 seq++;cancelAnimationFrame(frame);controls?.dispose();ro?.disconnect();renderer?.domElement.remove();mixer?.stopAllAction();clean(model);model=action=mixer=controls=viewer=null
}
function fit(){
 if(!model)return
 let a=asset,box=new T.Box3().setFromObject(model,true),center=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()),radius=sz.length()
 let dir=new T.Vector3(.66,.34,1)
 if(a.category==='characters')dir.set(.39,.17,1)
 if(a.category==='vehicles')dir.set(.84,.45,1)
 if(['motorcycle','radio','television','smartphone'].includes(a.id))dir.z=-1
 if(a.id==='smartphone')dir.y=1.7
 if(a.id==='earth-cutaway')dir.set(.8,.23,1)
 if(a.category==='astronomy')dir.set(.16,.21,1)
 if(a.id==='saturn')dir.set(.18,.42,1)
 if(['subduction','java-trench','volcano-cutaway'].includes(a.id))dir.set(.04,.14,1)
 camera.near=radius/200;camera.far=radius*60;camera.position.copy(center).addScaledVector(dir.normalize(),radius*3);camera.lookAt(center)
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 let view=new T.Box3()
 model.traverse(n=>{if(n.isMesh){for(let i=0;i<n.geometry.attributes.position.count;i++)view.expandByPoint(n.getVertexPosition(i,tmp).applyMatrix4(n.matrixWorld).applyMatrix4(camera.matrixWorldInverse))}})
 let size=view.getSize(new T.Vector3()),mid=view.getCenter(new T.Vector3())
 let shift=new T.Vector3(mid.x,mid.y,0).applyQuaternion(camera.quaternion)
 center.add(shift);let h=Math.max(size.y,size.x/camera.aspect),dist=h*.5/Math.tan(camera.fov*Math.PI/360)*1.22+size.z*.25
 camera.position.copy(center).addScaledVector(dir,dist);camera.lookAt(center)
 if(controls){controls.target.copy(center);controls.minDistance=dist*.36;controls.maxDistance=dist*3.6;controls.update()}
 draw()
}
const tmp=new T.Vector3()
function draw(){if(model)renderer.render(scene,camera)}
export function home(){fit()}
export function play(name){
 if(!mixer)return
 let clip=clips.find(x=>x.name===name)||clips[0]
 mixer.stopAllAction();action=mixer.clipAction(clip).reset().play()
 previous=performance.now();cancelAnimationFrame(frame);tick(previous)
}
function tick(t){
 if(!model||!action||action.paused)return
 mixer.update(Math.min(.1,(t-previous)/1000));previous=t;draw();frame=requestAnimationFrame(tick)
}
export function toggle(){if(!action)return false;action.paused=!action.paused;cancelAnimationFrame(frame);previous=performance.now();tick(previous);return !action.paused}
export async function show(el,a,poster=false){
 stop();let id=seq
 if(!renderer){renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.domElement.setAttribute('aria-label','Model 3D '+a.name)}
 let gltf=await new GLTFLoader().loadAsync(a.path)
 if(seq!==id){clean(gltf.scene);return}
 asset=a;model=gltf.scene;clips=gltf.animations;viewer=el
 scene=new T.Scene();camera=new T.PerspectiveCamera(31,1,.001,1000)
 let key=new T.DirectionalLight(0xfff2dc,2.15),rim=new T.DirectionalLight(0xb8d9ff,2.5)
 key.position.set(4,7,6);rim.position.set(-4,3,-5)
 scene.add(model,key,rim,new T.HemisphereLight(0xffffff,0xc4cce2,1.66))
 if(clips.length){mixer=new T.AnimationMixer(model);let idle=clips.find(x=>/^(idle|parado)$/i.test(x.name))||clips[0];action=mixer.clipAction(idle).play();mixer.update(.12);action.paused=true}
 if(a.id==='earth')model.rotation.y=-1.3
 if(a.id==='saturn')model.rotation.z=.29
 model.updateMatrixWorld(true)
 if(!poster){
 el.append(renderer.domElement);controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.addEventListener('change',draw)
 renderer.domElement.setAttribute('aria-label','Putar '+a.name)
 }
 function resize(){let w=poster?600:el.clientWidth,h=poster?420:el.clientHeight;if(!h||!w)return;renderer.setPixelRatio(poster?1:Math.min(devicePixelRatio,2));renderer.setSize(w,h,false);camera.aspect=w/h;fit()}
 resize()
 if(!poster){ro=new ResizeObserver(resize);ro.observe(el)}
 return poster?renderer.domElement.toDataURL('image/webp',.92):true
}
