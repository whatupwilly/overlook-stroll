import {H,roadEdges,tracks,closestLink,linkHeight,nearest,along,tennis,circle,lookout,length} from './trail.js'
import {buildHome} from './homes.js'
import {streetTree} from './streettrees.js'
import {paint} from './garden.js'
import {buildRidgeArt} from './ridge-art.js'

const {sin,cos,abs,hypot,min,max,PI}=Math
const clipped=x=>min(1,max(0,x))
const fade=x=>clipped(x)**2*(3-2*clipped(x))
const [street,front,...paths]=tracks
function palette(T,color,dry=false){
 let seed=56576
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const map=paint(512,(c,n)=>{
   c.fillStyle=color;c.fillRect(0,0,n,n)
   for(let i=0;i<72000;i++){
     c.fillStyle=r()>.5?'#ffefd32f':'#3122142a'
     c.fillRect(r()*n,r()*n,1+r()*2,1+r()*2)
   }
   if(dry)for(let j=0;j<780;j++){
     const x=r()*n,y=r()*n
     c.fillStyle=r()<.48?'#4f413433':'#feeeda83';c.beginPath()
     c.ellipse(x,y,1+r()*2,1+r()*4,r()*5,0,6.29);c.fill()
   }
 })
 return new T.MeshLambertMaterial({map,side:T.DoubleSide})
}
function paving(K,t,material,height,base=0){
 const {T,mesh}=K, g=new T.BufferGeometry(),p=[],uv=[],idx=[]
 const edges=roadEdges(t)
 for(let i=0;i<t.points.length;i++){
   const d=t.line[i]?.along??t.total,j=2*i
   for(let k of [0,1]){
      const pt=edges[j+k]
      p.push(pt.x,pt.y+height,pt.z)
      uv.push(k*t.width/7,d/7)
   }
   if(i)idx.push(j-2,j-1,j,j,j-1,j+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 if(material instanceof Array){
  for(let i=0;i<t.line.length;i++){
    const u=g.index.array.slice(i*6,i*6+6),q=g.clone()
    q.setIndex([...u]);mesh(q,material[i])
  }
 }else mesh(g,material)
}
function disk(K,p,r,m,y){
 const g=new K.T.CircleGeometry(r,68)
 for(let i=0;i<g.attributes.uv.count;i++)g.attributes.uv.setXY(i,g.attributes.uv.getX(i)*r/3.5,g.attributes.uv.getY(i)*r/3.5)
 K.mesh(g,m,p.x,y,p.z).rotation.x=-PI/2
}
// The road runs at the level of the upper storey. Its shoulders drop away
// beyond the frontage on the Montecito side.
export function buildGalen(K){
 const {box,T,cyl,beam}=K
 const surface=palette(T,'#67696a')
 paving(K,street,surface,.016)
 disk(K,circle,9.71,surface,H+.052)
 const at=(d,side=0)=>{
   const p=along(d,side,street.line)
   return {...p,y:linkHeight(nearest(p.x,p.z,street.line))}
 }
 const verge=palette(T,'#908551')
 paving(K,{...street,width:17.2},verge,-.044)
 // Earth skirt under both raised verges.
 for(let d=6;d<street.total-8;d+=1){
   let a=at(d),b=at(d+1.03)
   if(d>9&&d<134)box(a.x,a.y-.988,a.z,16.9,1.70,1.67,0x978866,-a.yaw)
   for(let s of [-1,1]){
     const p=at(d,s*4.12),q=at(d+1.01,s*4.12)
     if(s<0&&abs(p.x-5)<1.45&&p.z<-19)continue
     const w=hypot(p.x-q.x,p.z-q.z)
     if(w>2.55)continue
     let o=box((p.x+q.x)/2,(a.y+b.y)*.5-.034,(p.z+q.z)/2,.321,.172,w+.015,d%6<.5?0xb9b6a9:0xcac5b7,-Math.atan2(q.x-p.x,p.z-q.z))
     o.rotation.order='YXZ';o.rotation.x=Math.atan2(b.y-a.y,w)
   }
 }
 // Homes looking onto the street, with detached garages on the bend.
 const lots=[[35,1,0,20],[66,1,2,22],[90,1,1,18],[124,1,0,19],[149,1,0,20],[120,-1,0,18],[144,-1,2,17]]
 function home(x,y,z,angle,w,style,seed){
   box(x-12*sin(angle),y-.944,z-12*cos(angle),w,1.871,24.25,0x8d855b,angle)
   buildHome(K,{x,y,z,angle,w,style,seed})
 }
 for(let [d,s,style,w] of lots){
   const p=at(d,s*4.55)
   home(p.x,p.y,p.z,Math.atan2(p.v*s,-p.u*s),w,style,6847+d)
 }
 for(const [a,w,seed] of [[-2.3,15,953],[-1.38,15,813],[.35,16,223]]){
   home(circle.x+10.4*sin(a),H,circle.z-10.4*cos(a),-a,w,0,seed)
 }
 for(let i=0;i<68;i++){
   const a=PI*i/34
   if(cos(a-1.893)>.882||cos(a+.606)>.975)continue
   box(circle.x+9.77*sin(a),H-.021,circle.z-9.77*cos(a),.924,.148,.286,0xccc9bd,-a)
 }
 for(const [d,side,h] of [[8,6,8],[16,-5.8,11],[21,6,8],[29,-5.3,13],[42,-6,10],[48,6,11],[54,7,13],[78,7,10],[85,-7,9],[99,-6,16],[106,7,9],[129,-6,13],[139,7,10],[154,-6,14]]){
    let p=at(d,side)
    streetTree(K,p.x,p.y-.08,p.z,h,d*325)
 }
 for(let d of [21,53,105,157]){
    const p=at(d,4.66),x=p.x,z=p.z,y=p.y
    cyl(x,y+3.27,z,.052,.092,6.69,0x46564e)
    cyl(x,y+.176,z,.14,.2,.48,0x516253)
    const f=[x+p.v*1.4,y+7.15,z-p.u*1.4]
    beam([x,y+6.54,z],f,.044,0x718577)
    K.mesh(new T.SphereGeometry(1,10,6),0xeae2cf,...f).scale.set(.31,.112,.21)
 }
 // The wayfinding blade faces walkers turning in from Hilltop.
 const post=at(8,4.51)
 cyl(post.x,H+1.35,post.z,.053,.065,2.84,0x65766a)
 const m=new T.MeshBasicMaterial({map:paint(384,(c,n)=>{
   c.fillStyle='#174d44';c.fillRect(0,0,n,n)
   c.strokeStyle='#f4f5d9';c.lineWidth=9;c.strokeRect(7,22,n-14,n-44)
   c.scale(1,4.2);c.fillStyle='white';c.textAlign='center';c.font='bold 50px Arial'
   c.fillText('Galen Dr',n/2,62)
 })})
 for(let s of [0,PI])K.mesh(new T.PlaneGeometry(2.4,.57),m,post.x,H+2.54,post.z).rotation.y=-post.yaw+s
}
// A continuous height field keeps the incline below the walking surface.
const ridge=paths.at(-1)
function land(x,z){
 const t=closestLink(x,z),rise=linkHeight(t)-H
 const road=nearest(x,z).gap
 const d=t.gap,k=t.segment.id
 if(k==='front'||k==='galen'||road<5.25||hypot(x-tennis.x,z-tennis.z)<28)return H-.054
 const r=hypot(x-lookout.x,z-lookout.z)
 const distGalen=nearest(x,z,street.line).gap
 if(distGalen<30||hypot(x-circle.x,z-circle.z)<36)return H-.054
 const edge=fade((d-2.3)/10)*fade((r-5.5)/11)
 const waves=4+2.8*sin(.17*x+.098*z)+2.46*cos(.096*x-.153*z)+1.5*sin(z*.043-x*.037)
 const drop=fade((d-4)/32)
 const delta=rise*(1-drop)+edge*waves*.64*fade((d-1)/7)+drop*fade((r-18)/35)*7.8
 return H-.054+delta*fade((road-28)/18)*fade((distGalen-30)/12)*fade((hypot(x-circle.x,z-circle.z)-36)/12)*fade((hypot(x-tennis.x,z-tennis.z)-28)/14)
}
export function buildPaths(K){
 const {T,mesh}=K
 const stone=palette(T,'#898476')
 const gold=palette(T,'#cda064',true)
 const ground=palette(T,'#dfca91',true)
 ground.vertexColors=true
 for(let x=-324;x<20;x+=48)for(let z=-546;z<0;z+=48){
   const q=closestLink(x+24,z+24)
   if(q.gap>108||q.segment.id==='galen'&&z> -90&&x> -65)continue
   const size=24
   const g=new T.PlaneGeometry(48,48,size,size)
   g.rotateX(-PI/2)
   const p=g.attributes.position,u=g.attributes.uv,c=[]
   for(let i=0;i<p.count;i++){
     const X=x+24+p.getX(i),Z=z+24+p.getZ(i),Y=land(X,Z)
     const dark=.58+.12*cos(Z/4+X/3)+.081*sin(X/.83-Z)+.11*sin(X*.05+Z*.18)
     const tint=new T.Color(0xffe3ae).lerp(new T.Color(0x97b670),.48+.32*sin(X*.134-Z*.091)).multiplyScalar(dark+.36)
     c.push(tint.r,tint.g,tint.b);u.setXY(i,X/5,Z/5);p.setY(i,Y-H)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
   const o=mesh(g,ground,x+24,H,z+24);o.userData.floor=true
 }
 paths.forEach((t,i)=>{
   const cover=t.id==='ridge'?t.line.map(l=>l.along>=109?gold:stone):t.id==='west'?gold:stone
   paving(K,t,cover,.029+i*.002)
 })
 disk(K,lookout,4.45,gold,lookout.y+.042)
 const spot=(id,d,kind,label)=>{
   const t=tracks.find(t=>t.id===id),p=along(d,0,t.line)
   return {...p,y:linkHeight(nearest(p.x,p.z,t.line)),kind,label}
 }
 buildRidgeArt(K, paths.map(t=>({...t,points:t.points.map(p=>({...p,y:p.y??H}))})),[
   spot('path',14.3,'start','Acalanes Ridge'),
   spot('path',66,'junction','Tiburon Ct'),
   spot('ridge',128,'junction','Regional Trail'),
   spot('ridge',ridge.total+2.9,'overlook','Acalanes Ridge'),
   {...tennis,kind:'courts',yaw:.643501109}
 ],land)
 for(const [d,side,h] of [[15,5.7,8.8],[21,7.2,6.1],[23,11.4,10.4],[26,5.2,4.5],[35,10,8.1],[42,13,12.8],[45,5.6,7.6]]){
    const p=along(d,side,paths[0].line)
    streetTree(K,p.x,land(p.x,p.z)-.09,p.z,h,d*492+1)
 }
 // Clumps of oaks are silhouetted against the distant folds of the ridge.
 for(let i=0;i<47;i++){
   const a=-.836+1.47*sin(3.8*i),r=26+i*.99+6*sin(i)
   const x=lookout.x+r*sin(a),z=lookout.z-r*cos(a)
   if(nearest(x,z).gap>36&&closestLink(x,z).gap>8)
      streetTree(K,x,land(x,z)-.42,z,6.2+2.9*sin(i*.74),i*209+36)
 }
 for(let i=0;i<145;i++){
   const x=-281+230*(.5+.5*sin(i*2.79)),z=-506+409*((i*.618034)%1)
   const t=closestLink(x,z)
   if(t.gap<10||t.gap>70||nearest(x,z).gap<34||hypot(x-tennis.x,z-tennis.z)<29||hypot(x-lookout.x,z-lookout.z)<19||z> -107&&x> -135)continue
   streetTree(K,x,land(x,z)-.52,z,7.5+3*sin(i*2.18),3000+i)
 }
}
