import {followCamera} from './camera.js'
import {buildGarden,hasSpa,hasDeck,deckStyle} from './designs.js'
import {buildStairs} from './stair-asset.js'
import {Dk,table,bowl} from './deck.js'
import * as T from './three.js'
import {kit,yard,paint,clamp,H} from './garden.js'
import {buildOak} from './oak.js'
import {buildHouse} from './house.js'
import {makeWalker} from './cast.js'
import {makeEffects} from './effects.js'
import {ironGate} from './garden.js'
import {buildStreet,streetBlock} from './neighborhood.js'
import {buildFront} from './galen-front.js'
import {buildGalen,buildPaths} from './galen.js'
import {total,along,end} from './trail.js'
import {physics} from './physics.js'
import {buildInterior} from './interior.js'

function batch(scene,cell){
 let bins=new Map(),unlit=[]
 scene.updateMatrixWorld(true)
 scene.traverse(obj=>{
 if(!obj.isMesh)return
 const source=obj.material
 if(source.transparent||source.isMeshBasicMaterial||source.vertexColors||source.emissiveMap||obj.userData.floor){
 obj.receiveShadow=true;obj.castShadow=!source.transparent&&!obj.userData.floor
 unlit.push(obj);return
 }
 const m4=obj.matrixWorld.elements
 const region=cell&&!source.map?':'+Math.floor(m4[12]/cell)+':'+Math.floor(m4[14]/cell):''
 const key=(source.map?.uuid||'flat')+':'+source.side+region
 if(!bins.has(key))bins.set(key,{m:source,objs:[],verts:0,ind:0})
 let a=bins.get(key);a.objs.push(obj);a.verts+=obj.geometry.attributes.position.count
 a.ind+=obj.geometry.index?.count||obj.geometry.attributes.position.count
 })
 scene.clear()
 for(let o of unlit){o.matrixWorld.decompose(o.position,o.quaternion,o.scale);scene.add(o)}
 const p=new T.Vector3(),q=new T.Matrix3()
 for(let {m,objs,verts,ind} of bins.values()){
 const n=new Float32Array(verts*3),v=new Float32Array(verts*3),u=new Float32Array(verts*2),c=new Float32Array(verts*3),idx=new Uint32Array(ind)
 let k=0,l=0
 for(let obj of objs){
 let g=obj.geometry,attr=g.attributes,col=obj.material.color
 q.getNormalMatrix(obj.matrixWorld)
 for(let i=0;i<(g.index?.count||attr.position.count);i++)idx[l++]=k+(g.index?g.index.getX(i):i)
 for(let i=0;i<attr.position.count;i++,k++){
 p.fromBufferAttribute(attr.position,i).applyMatrix4(obj.matrixWorld);p.toArray(v,k*3)
 p.fromBufferAttribute(attr.normal,i).applyNormalMatrix(q).toArray(n,k*3)
 col.toArray(c,k*3)
 let shade=1
 if(p.x>=-.15&&p.x<=Dk.left+.01&&p.y<=2.83&&p.z<.1&&p.z> -10)shade=.28+.53*clamp(1+p.z*.45,0,1)
 if(p.y>-.08&&p.y<.33&&p.z<2)shade*=.75
 for(let j=0;j<3;j++)c[k*3+j]*=shade
 if(attr.uv){u[2*k]=attr.uv.getX(i);u[2*k+1]=attr.uv.getY(i)}
 }}
 let geo=new T.BufferGeometry()
 for(let [name,a,size] of [['normal',n,3],['position',v,3],['uv',u,2],['color',c,3]])geo.setAttribute(name,new T.BufferAttribute(a,size))
 geo.setIndex(new T.BufferAttribute(idx,1))
 const material=m.clone();material.vertexColors=true;material.color.set(0xffffff)
 let o=new T.Mesh(geo,material);o.receiveShadow=o.castShadow=true;scene.add(o)
 }
}
export function createWorld(canvas){
 const context=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
 if(!context)throw new Error("This device needs a browser with WebGL 2 enabled.")
 const ext=context.getExtension('WEBGL_debug_renderer_info')
 const soft=ext&&/swiftshader|llvmpipe|software/i.test(context.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 const renderer=new T.WebGLRenderer({canvas,context,antialias:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=soft?T.BasicShadowMap:T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.035,118)
 const yardGroup=new T.Group(),home=new T.Group(),district=new T.Group(),gate=new T.Group()
 scene.add(yardGroup,home,district)
 // Restrict cutaways to scenery. Keep the player and contact shadow intact.
 renderer.localClippingEnabled=true
 const foreground=new T.Plane(new T.Vector3(0,0,1),1e4)
 const floorPlane=new T.Plane(new T.Vector3(0,-1,0),0)
 const cutaway=[foreground,floorPlane]
 function cuttable(o){
   if(!o.isMesh||o.material.isShaderMaterial)return
   o.material.clippingPlanes=cutaway
   o.material.clipIntersection=true
 }
 const K=kit(yardGroup),I=kit(home)
 yard(K);buildOak(K)
 const config=deckStyle({open:true,stairs:true,cable:true,finish:'warm',tub:'balance8',plunge:true,sauna:true,seating:true,garden:'japanese',path:'steps'})
 buildHouse(K,config);buildFront(K);buildStairs(K,config);buildGarden(K,config)
 const {walk,solid,height,can}=physics(K,I)
 const branches=yardGroup.children.filter(o=>o.name?.startsWith("Oak "))
 function finish(group,cell=0){
 batch(group,cell)
 for(let o of group.children){
 const m=o.material
 if(m.alphaTest>.05){
 o.receiveShadow=false
 m.map.anisotropy=1
 if(!m.vertexColors){
 o.material=new T.MeshBasicMaterial({map:m.map,color:0xbac09b,side:T.DoubleSide,vertexColors:true,alphaTest:.45})
 o.renderOrder=2
 }
 }else if(soft&&m.isMeshStandardMaterial&&!m.emissiveMap){
 if(m.map)m.map.anisotropy=1
 o.material=new T.MeshLambertMaterial({color:m.color,map:m.map,side:m.side,vertexColors:m.vertexColors,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite})
 }
   cuttable(o)
 }
 }
 finish(yardGroup,7)
 K.slider.traverse(cuttable)
 ironGate(kit(gate));finish(gate)
 gate.children.forEach(o=>o.castShadow=false)
 yardGroup.add(gate,K.slider)
 const doorBase=K.slider.position.clone()
 buildStreet(kit(district));finish(district)
 const districts=[]
 const highStreet=new T.Group(),paths=new T.Group()
 district.add(highStreet,paths)
 for(let d=0;d<total;d+=80)districts.push({d,...along(Math.min(total,d+40))})
 function refreshDistricts(x,z){
   highStreet.visible=Math.hypot(x+8,z+31)<217
   if(highStreet.visible&&!highStreet.children.length){buildGalen(kit(highStreet));finish(highStreet,32)}
   paths.visible=x< -6||z< -92||Math.hypot(x+74,z+78)<93
   if(paths.visible&&!paths.children.length){buildPaths(kit(paths));finish(paths,34)}
   for(let d of districts){
     const active=Math.hypot(x-d.x,z-d.z)<150
     if(active&&!d.group){
       d.group=new T.Group()
       streetBlock(kit(d.group),d.d,Math.min(total,d.d+80))
       finish(d.group,25);district.add(d.group)
     }
     if(d.group)d.group.visible=active
   }
 }
 const effects=makeEffects(T,yardGroup),walkers=[]
 let walker
 function cast(id){
   if(walker)scene.remove(walker.root)
   walker=walkers[id]??=makeWalker(T,id)
   scene.add(walker.root)
 }
 cast(0)
 const light=new T.AmbientLight(0xffeed5,1.36);scene.add(light)
 const sun=new T.DirectionalLight(0xffe4b7,2.28)
 sun.position.set(17,22,15);sun.target.position.set(3,0,6)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00033;sun.shadow.normalBias=.024
 Object.assign(sun.shadow.camera,{near:.2,far:62,left:-21,right:21,top:20,bottom:-20})
 scene.add(sun,sun.target,new T.HemisphereLight(0xfff8f2,0x9a9894,1.58))
 scene.fog=new T.FogExp2(0xffedcd,.019)
 const blueMist=new T.Color(0xc7d8de),goldMist=new T.Color(0xffedcd)
 const sky=new T.Mesh(new T.SphereGeometry(80,32,16),new T.ShaderMaterial({
 uniforms:{outside:{value:0},rise:{value:0}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float rise;uniform float outside;varying vec3 v;void main(){vec3 d=normalize(v);vec3 s=mix(vec3(1.,.91,.75),vec3(.35,.63,.87),smoothstep(0.,.86,d.y));s=mix(s,mix(vec3(.83,.89,.925),vec3(.235,.518,.81),smoothstep(-.12,.65,d.y)),outside);float t=atan(d.x,-d.z);float rid=.027+.027*sin(t*8.)+.013*cos(19.*t)+.006*sin(t*53.)+.002*sin(134.*t);s=mix(s,vec3(.48,.61,.69),rise*.77*(1.-smoothstep(rid-.004,rid,d.y)));rid=-.02+.027*sin(t*5.)+.009*cos(29.*t)+.003*sin(t*115.);s=mix(s,vec3(.32,.48,.53),rise*.67*(1.-smoothstep(rid-.003,rid,d.y)));rid=-.105+.015*sin(9.*t)+.012*cos(21.*t)+.004*sin(72.*t);s=mix(s,vec3(.686,.713,.642),rise*(1.-smoothstep(rid-.005,rid,d.y)));float l=max(dot(normalize(vec3(14.,22.,9.)),d),0.);gl_FragColor=vec4(s+vec3(1.,.8,.5)*(.45*pow(l,15.)+2.*pow(l,500.)),1.);}'
 }));scene.add(sky)
 let sm=paint(96,(g)=>{let a=g.createRadialGradient(48,48,1,48,48,48);a.addColorStop(0,'rgba(32,18,10,0.74)');a.addColorStop(.58,'rgba(29,13,1,0.37)');a.addColorStop(1,'rgba(11,14,10,0)');g.fillStyle=a;g.fillRect(0,0,96,96)})
 let shadow=new T.MeshBasicMaterial({map:sm,transparent:true,depthWrite:false,opacity:.68})
 function shade(x,y,z,w,d){let obj=K.mesh(new T.PlaneGeometry(w,d),shadow,x,y,z);obj.rotation.x=-Math.PI/2;return obj}
 let feet=shade(0,0,0,1.06,.81)
 shade(5,.044,5,5,4.6);shade(5,.045,5,3.35,2.25);scene.add(feet)
 shade(1.6,.016,-1,7,7);shade(5,.016,.16,12,1.98);shade(-2.8,.018,.09,8,1.22)
 for(let b of K.blocks){if(b.y>1.5&&b.y<2)shade((b.x+b.X)/2,H+.025,(b.Z+b.z)/2,b.X-b.x+1.1,b.Z-b.z+1.12)}
 shade(table[0],Dk.level+.021,table[1],3.2,2.48)
 shade(bowl[0],Dk.level+.008,bowl[1],1.69,1.63)
 shade(Dk.end-1.16,Dk.level+.009,Dk.back+.59,3.46,1.67)
 shade(Dk.end-.46,Dk.level+.009,Dk.back+1.48,1.62,2.91)
 shade(3.13,Dk.level+.01,Dk.back+.76,2.29,1.27)
 let perf=soft?.51:1, quality=soft?.6:1
 let width=0,screenHeight=0,scale=0
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const ratio=Math.min(devicePixelRatio||1,1.72,Math.sqrt(2150000/w/h))*quality
  if(width===w&&screenHeight===h&&ratio===scale)return
  width=w;screenHeight=h;scale=ratio
  renderer.setDrawingBufferSize(w,h,ratio)
  camera.aspect=w/h;camera.fov=clamp(79-11*camera.aspect,56,76)
  camera.updateProjectionMatrix()
 }
 resize()
 let inCourt=false,dist=0,step=0,avatar=0,wasInside,clock=0
 function render(s,dt,speed,snap=false){
  const next=s.moving?perf:soft?.91:1
  quality=next;resize()
  const {x,z,yaw,pitch,third,deck,outside,inside}=s
  clock+=dt
  if(inside!==wasInside){
    if(inside&&!home.children.length){buildInterior(I);finish(home)}
    home.visible=light.visible=inside;district.visible=!inside
    sun.intensity=inside?.45:2.28
    sun.castShadow=!inside
    wasInside=inside
    renderer.shadowMap.needsUpdate=true
  }
  const daylight=inside?0:outside?clamp(.56+Math.hypot(x-12.23,z-20.5)/18,0,1):clamp((z-12)*.066,0,.56)
  sky.material.uniforms.outside.value=daylight
  scene.fog.density=.019-.0078*daylight;scene.fog.color.copy(goldMist).lerp(blueMist,daylight)
  const vista=outside?clamp((height(s)-5)/18,0,1):0
  scene.fog.density-=.003*vista
  sky.material.uniforms.rise.value=vista
  const homeDistance=Math.hypot(x,z)
  yardGroup.visible=!inside&&homeDistance<(soft?52:82)
  district.visible=!inside&&(outside||z>8.5||x>12||deck)
  if(soft)branches.forEach(o=>o.visible=homeDistance<39)
  if(!inside){
    if(district.visible)refreshDistricts(x,z)
    const court=outside&&Math.hypot(x-end.x,z-end.z)<23
    const tx=court?end.x-3:x,tz=court?end.z-12:z,ty=outside?height(s):0
    if(Math.hypot(tx-sun.target.position.x,tz-sun.target.position.z)>10||court!==inCourt){
      inCourt=court
      sun.target.position.set(tx,ty,tz);sun.position.set(tx+14,ty+22,tz+9)
      renderer.shadowMap.needsUpdate=true
    }
    gate.position.x=-5.16*clamp((6.75-Math.hypot(x-12.23,z-20.6))/4,0,1)
    if(yardGroup.visible){
      const slide=.47*s.door
      K.slider.position.set(doorBase.x+slide,doorBase.y,doorBase.z-slide)
      K.tick.value=clock
      effects.update(dt,clock,Math.hypot(x+6.47,z-4.29)<12,s.spa==='sauna')
    }
  }
  const floor=height(s),seat=s.spa==='tub'?.842-walker.eye*.62+.017*Math.sin(clock*3):s.spa==='sauna'?.796-walker.height*.488:0
  const y=floor+s.lift+seat*s.sit
  const view=followCamera(s,walker.eye,y,floor,dist,dt,snap,solid)
  dist=view.dist
  const cut=view.cut
  if(cut)foreground.setComponents(cut.nx,cut.ny,cut.nz,cut.c).normalize()
  else foreground.setComponents(0,0,1,1e4)
  floorPlane.constant=floor+.025
  if(snap)avatar=s.face
  avatar+=Math.atan2(Math.sin(s.face-avatar),Math.cos(s.face-avatar))*(1-Math.exp(-dt*14))
  walker.root.rotation.y=-avatar;walker.root.position.set(x,y+.032,z)
  walker.update(dt,speed,s.air,s.sit)
  walker.root.visible=third
  feet.visible=walker.root.visible&&!s.spa
  feet.position.set(x,floor+(inside?.015:.058),z)
  step+=speed*dt*4.7
  let bob=Math.min(speed,3)*.009*Math.sin(step*2)
  camera.position.set(view.x,view.y+(third?0:bob),view.z)
  camera.rotation.set(view.look,-yaw,0,'YXZ')
  sky.scale.setScalar(1+vista*.365);sky.position.copy(camera.position)
  renderer.render(scene,camera)
 }
 return {render,walk,can,cast,soft,splash:effects.splash,optimize(){perf=Math.max(.47,perf*.82)}}
}
