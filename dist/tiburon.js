import {kit,paint} from './garden.js'
import {H,total,along,end} from './trail.js'
import {courtPosition,doorYaw,footway} from './trail.js'
import {streetTree} from './streettrees.js'
import {buildNeighbor} from './court-neighbor.js'
import {houseMesh,skin,fin} from './house-finishes.js'

const {sin,cos,PI}=Math
function materials(T){
 let seed=23563
 const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 function picture(f,scale=512){
   const map=paint(scale,f);map.anisotropy=4
   return new T.MeshStandardMaterial({map,roughness:.87,side:T.DoubleSide})
 }
 const brick=picture((c,n)=>{
   c.fillStyle='#bc9784';c.fillRect(0,0,n,n)
   for(let j=0;j<32;j++)for(let i=-1;i<11;i++){
     const x=i*51.2+(j%2)*25.6,y=j*16,m=r()*34
     c.fillStyle='rgb('+(139+m)+','+(65+m*.96)+','+(46+m*1.04)+')'
     c.fillRect(x,y,49.5,14.35)
     c.fillStyle='#50251477';c.fillRect(x,y+13.55,49.5,1.2)
     c.fillStyle='#ffd5b833';c.fillRect(x,y,49,.9)
   }
   for(let i=0;i<47000;i++){c.fillStyle=r()<.5?'#3f261e2d':'#f1c8aa37';c.fillRect(n*r(),n*r(),r()*2.2,r()*1.4)}
 })
 const roof=picture((c,n)=>{
  c.fillStyle='#695c50';c.fillRect(0,0,n,n)
  for(let j=0;j<22;j++)for(let i=-1;i<14;i++){
   const x=39.4*i+(j%2)*19.7,y=j*n/22,k=r()*39
   c.fillStyle='rgb('+(141+k)+','+(121+k)+','+(103+k)+')';c.fillRect(x,y,38.7,21.8)
   c.fillStyle='#56493a4c';c.fillRect(x,y+18.6,38.7,2.9)
   c.fillStyle='#fff5c948';c.fillRect(x,y,38.7,1.4)
  }
  for(let j=0;j<91000;j++){c.fillStyle=r()<.43?'#39291138':'#fff1d236';c.fillRect(n*r(),n*r(),1.7,1.6)}
 })
 const pane=picture((c,n)=>{
   const a=c.createLinearGradient(0,0,0,n)
   a.addColorStop(0,'#688494');a.addColorStop(.44,'#a1b0ac');a.addColorStop(1,'#394b42')
   c.fillStyle=a;c.fillRect(0,0,n,n)
   for(let i=0;i<900;i++){
     let x=r()*n,y=n*(.42+.14*sin(x*.043)+.68*r())
     c.beginPath();c.fillStyle=r()<.4?'#152d2450':'#59675350';c.arc(x,y,3+r()*17,0,PI*2);c.fill()
   }
   for(let i=0;i<n;i+=2){
     let drape=i<86||i>431,opacity=drape?.61+.23*sin(i*.23):.12+.03*sin(i*.1)
     c.fillStyle='rgba(252,232,203,'+opacity+')';c.fillRect(i,0,2,n)
   }
   c.fillStyle='#15272355';c.fillRect(0,0,n,25)
 })
 const drive=picture((c,n)=>{
   c.fillStyle='#d4c2ab';c.fillRect(0,0,n,n)
   for(let i=0;i<82000;i++){c.fillStyle=r()<.5?'#523f3218':'#fffaed29';c.fillRect(r()*n,r()*n,r()*2,r()*2)}
   c.strokeStyle='#927e699b';c.lineWidth=2;c.strokeRect(0,0,n,n)
 })
 const address=picture((c,n)=>{
   c.fillStyle='#282924';c.fillRect(0,0,n,n)
   c.lineWidth=9;c.strokeStyle='#caaf7f';c.strokeRect(12,18,n-24,n-36)
   c.fillStyle='#ffedbd';c.textAlign='center';c.textBaseline='middle';c.font='bold 275px Georgia,serif';c.fillText('247',n/2,n*.52,n*.82)
 },256)
 return {brick,roof,pane,drive,address}
}

function build247(K){
 const {T,box,cyl,beam,mesh}=K,{brick,roof,pane,drive,address}=materials(T)
 let seed=562066;const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const {face,finish}=houseMesh(K,0,0,0,1,1,1,0)
 const ivory=0xfff3da,painted=0xe5d6bc,soffit=0xbcae96,dark=0x38372f, cedar=0x9f683f,base=0xb7a18d
 // Texture coordinates are in metres so the brick courses match at corners.
 function quad(m,arr,uv){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(arr.flat(),3))
   geom.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
   geom.setIndex(arr.length===4?[0,1,2,0,2,3]:[0,1,2]);geom.computeVertexNormals()
   return mesh(geom,m)
 }
 const wall=(x,z,w,h,bottom=0)=>quad(brick,[[x,bottom,z],[x+w,bottom,z],[x+w,h,z],[x,h,z]],[[0,bottom/2.52],[w/2.37,bottom/2.52],[w/2.37,h/2.52],[0,h/2.52]])
 function masonry(x,y,z,w,h,d){
   let g=new T.BoxGeometry(w,h,d),u=g.attributes.uv
   for(let i=0;i<u.count;i++){
     let scale=i<8?d:w,vertical=i>=8&&i<16?d:h
     u.setXY(i,u.getX(i)*scale/2.37,u.getY(i)*vertical/2.52)
   }
   mesh(g,brick,x,y,z)
 }
 function slope(...p){
   const side=Math.abs(p[0][0]-p[1][0])<.01
   return quad(roof,p,p.map(([x,y,z])=>[(side?z:x)/4.9,((side?x:z)+.023*y)/3.5]))
 }
 function hip(l,u,f,b,h,t){
   const k=(f-b)*.34
   const A=[l,h,f],B=[u,h,f],C=[u,h,b],D=[l,h,b],E=[l+k,h+t,(f+b)/2],F=[u-k,h+t,(f+b)/2]
   slope(A,B,F,E);slope(B,C,F);slope(C,D,E,F);slope(D,A,E)
   beam(E,F,.078,0x9e8270,6)
   for(const [a,b] of [[A,E],[D,E],[B,F],[C,F]])beam(a,b,.055,0xb3967c,5)
   box((l+u)/2,h-.108,(b+f)/2,u-l,.205,f-b,painted)
   box((l+u)/2,h-.076,f+.015,u-l,.168,.09,ivory)
   cyl(l+.25,h/2,f-.47,.045,.045,h,ivory)
 }
 function highGable(x,z,back,w,h,rise,clad){
   const l=x-w/2,u=x+w/2,t=h+rise
   const A=[l,h,z],B=[l,h,back],C=[u,h,back],D=[u,h,z],E=[x,t,z],F=[x,t,back]
   slope(B,A,E,F);slope(D,C,F,E)
   beam(E,F,.052,0x917560,6)
   face(clad,[l,h-.09,z-.098],[u,h-.09,z-.098],[x,t,z-.098])
   for(let i of [-1,1]){
     box(x+i*w*.25,h+rise/2-.06,z,Math.hypot(w/2,rise)+.085,.202,.235,ivory).rotation.z=-i*Math.atan2(rise,w/2)
     box(x+i*w*.25,h+rise/2+.069,z,Math.hypot(w/2,rise)+.11,.053,.27,0x715c50).rotation.z=-i*Math.atan2(rise,w/2)
     box(x+i*w*.5,h-.098,(z+back)/2,.104,.162,z-back,painted)
   }
   box(x,h-.085,z,w+.14,.195,.22,ivory)
   box(x,h-.184,z+.04,w-.23,.063,.187,soffit)
   box(x,h-.128,(z+back)/2,w-.07,.108,z-back,soffit)
 }
 // The porch and recessed paired doors sit between the masonry wings.
 box(0,1.62,-5.83,19.66,3.24,11.66,0x874634)
 wall(-9.84,.008,19.68,3.24)
 hip(-10.36,10.38,.75,-12.17,3.47,2.04)
 masonry(-5.87,3.52,-3.17,.82,4.35,1.12)
 masonry(-5.87,5.66,-3.17,.94,.17,1.23)
 cyl(-5.87,5.86,-3.17,.154,.16,.34,dark)
 box(-5.87,6.06,-3.17,.51,.058,.46,dark)
 const sage=skin(0xaaa493,fin.siding)
 for(const side of [-1,1]){
   const x=side*2.685
   box(x,2.03,.41,2.65,3.05,.84,0x867966)
   face(sage,[x-1.327,.53,.843],[x+1.327,.53,.843],[x+1.327,3.63,.843],[x-1.327,3.63,.843])
   masonry(side*4.18,1.97,.39,.36,3.2,1.04)
 }
 highGable(0,3.17,-3.49,10.62,3.846,2.48,sage)
 box(0,5.24,3.08,.43,.63,.064,0xa49a84);box(0,5.24,3.117,.34,.536,.02,dark)
 for(let j=0;j<7;j++)box(0,5.011+j*.074,3.135,.34,.017,.037,0x756e61)
 box(0,.28,1.59,9.60,.56,3.26,base)
 box(0,.562,1.62,9.69,.055,3.29,0xd7c4ad)
 for(let j=0;j<3;j++){
   box(0,.083+.169*j,4.11-.349*j,2.88,.166,.37,base)
   box(0,.17+.17*j,4.12-.349*j,2.96,.051,.38,0xe6d6bc)
 }
 for(let x of [-4.54,-1.46,1.46,4.54]){
   cyl(x,2.06,2.689,.097,.127,2.98,ivory,14)
   for(let [h,w] of [[.668,.367],[.763,.318],[3.46,.334],[3.57,.394]])box(x,h,2.689,w,.106,w,ivory)
   for(let y of [.85,3.388])cyl(x,y,2.689,.164,.163,.086,painted,16)
 }
 for(let x of [-2.72,0,2.72]){
   cyl(x,3.59,2.21,.135,.145,.063,0x684f36)
   cyl(x,3.543,2.21,.113,.114,.043,new T.MeshBasicMaterial({color:0xffe6b0}))
 }
 const win=(x,y,z,w,h,n)=>{
  box(x,y,z,w+.19,h+.18,.134,ivory)
  box(x,y,z+.058,w+.027,h+.046,.096,0x574f42)
  mesh(new T.PlaneGeometry(w,h),pane,x,y,z+.113)
  for(let i=1;i<n;i++)box(x-w/2+w*i/n,y,z+.127,.045,h,.064,painted)
  box(x,y-h/2-.112,z+.067,w+.257,.09,.24,painted)
  box(x,y+h/2+.087,z+.054,w+.25,.076,.171,ivory)
 }
 for(let a of [-1,1]){
   win(a*2.69,1.985,.906,1.272,1.957,2)
   win(a*6.28,2.06,.11,2.60,1.74,3)
   for(let b of [-1,1])box(a*6.28+b*1.576,2.063,.115,.309,1.92,.139,0x696757)
   for(let j=0;j<5;j++)box(a*6.28,1.038-.094*j,.125,2.86,.081,.096,0x716855)
 }
 const ox=-8.61
 for(let [radius,col,d] of [[.622,ivory,.063],[.52,0x524c42,.093],[.485,0x8c9c98,.103]])mesh(new T.CylinderGeometry(radius,radius,.062,8),col,ox,2.19,d).rotation.set(PI/2,PI/8,0)
 for(let k of [-1,1])box(ox+k*.158,2.19,.167,.043,.88,.05,ivory)
 box(0,1.774,.081,2.564,2.52,.14,0x51412d)
 for(let x of [-1.196,-.85,0,.85,1.196])box(x,1.789,.176,.085,2.406,.122,cedar)
 for(let side of [-1,1]){
   const x=side*.421
   box(x,1.775,.166,.788,2.284,.115,0xae7b4c)
   box(x,1.237,.234,.556,.806,.033,0x815834)
   box(x,1.237,.253,.498,.747,.029,0xa5784e)
   for(let j of [-1,1])for(let k of [-1,1])box(x+j*.162,2.29+k*.262,.239,.276,.473,.04,k<0?0xc9985c:0xe4b479)
   for(let j of [1.66,2.55])box(side*1.015,j,.204,.236,.768,.039,0xb98b56)
   box(side*.103,1.68,.335,.038,.441,.04,0x342919)
   for(let h of [1.48,1.88])box(side*.1,h,.278,.041,.044,.109,dark)
   for(let x of [1.167,4]){
     let zz=x===4?2.13:.71
     box(x*side,.901,zz,.243,.53,.233,dark)
     box(x*side,.898,zz+.008,.245,.438,.241,0xefbd78)
     cyl(x*side,1.23,zz,.026,.212,.182,dark,4)
   }
 }
 // Two timber benches and striped cushions.
 for(let x of [-2.966,2.966]){
   for(let d of [-1,1]){
     for(let e of [-1,1])box(x+.762*d,.87,1.83+.3*e,.076,.665,.076,0x775338)
     box(x+d*.754,1.215,1.83,.087,.082,.74,cedar)
   }
   box(x,.99,1.83,1.63,.122,.739,cedar)
   for(let j=0;j<8;j++)box(x-.68+j*.197,1.378,1.51,.149,.722,.054,0x735138).rotation.x=-.14
   box(x,1.1,1.825,1.42,.133,.58,0xe6d7ba)
   for(let i of [-1,1]){
     box(x+i*.405,1.375,1.731,.486,.472,.173,0xeae1c5).rotation.x=-.16
     for(let n=-2;n<=2;n++)box(x+i*.405+n*.094,1.375,1.822,.048,.463,.027,0x5d5b51).rotation.x=-.16
   }
 }
 // Attached, staggered garage with a low front gable and clerestory panes.
 masonry(-13.61,1.55,-4.13,8.74,3.1,10.523)
 hip(-18.43,-9.282,1.544,-9.75,3.30,1.39)
 masonry(-14.976,1.53,1.92,6.016,3.06,1.68)
 highGable(-14.97,3.192,-2.21,6.72,3.301,1.508,sage)
 for(let [x,w,z] of [[-15,5.12,2.799],[-10.79,2.277,1.151]]){
   box(x,1.383,z,w+.17,2.727,.11,painted)
   box(x,1.355,z+.062,w,2.67,.058,0xe0d7c9)
   const n=w>4?8:4
   for(let i=0;i<n;i++){
     let a=x-w/2+(i+.5)*w/n
     for(let j=0;j<4;j++)box(a,.30+j*.544,z+.105,w/n-.082,.445,.041,0xf7eddc)
     box(a,2.395,z+.108,w/n-.093,.323,.04,0x606157)
     box(a,2.40,z+.139,.031,.314,.023,ivory)
   }
   for(let d of [-1,1])box(x+d*(w*.5+.202),2.2,z+.153,.105,.295,.19,dark)
 }
 for(let a of [-1,1])box(a*8.4,2.08,.141,.169,.443,.18,0x71503a)
 finish()
 // Poured approach, separate pedestrian path and two planted islands.
 const lawn=pictureGrass(T,r)
 function pavingRow(m,a,b,z,q,w,x,y=.026,scale=2.78){
   const points=[[a,y,z],[b,y,z],[x,y,q],[w,y,q]]
   quad(m,points,points.map(([u,v,l])=>[u/scale,l/scale]))
 }
 pavingRow(lawn,-23,9.84,-12.5,5.2,-23,9.84,.004,4.4)
 pavingRow(lawn,-23,9.84,5.2,17.95,-20,9.06,.004,4.4)
 pavingRow(drive,-18.245,-9.46,.887,4.845,-18.24,-8.418)
 const path=[
 [-18.24,-8.42,4.84],[-17.98,-7.12,6],[-17.15,-6.14,7.3],[-15.77,-5.68,8.6],[-14.41,-5.35,10],
 [-12.88,-5.24,11.54],[-11.37,-5.21,13.01],[-9.22,-5.18,14.625],[-6.84,-4.25,15.52],[-5.53,-3.95,15.94]
 ]
 for(let i=1;i<path.length;i++){
   const [a,b,z]=path[i-1],[l,u,t]=path[i];pavingRow(drive,a,b,z,t,l,u,.027)
 }
 // A second curb cut arcs past the right wing.
 const island=[
 [-10,5.482,4.66],[-8.996,6.13,5.12],[-8.29,6.63,5.90],[-7.582,6.965,6.76],[-6.548,7.181,7.486],[-4.86,7.337,8.175],[-1.17,7.437,8.81],[1.72,7.385,9.48],[3.05,7.24,10.27],[3.565,7.06,11.142],[3.47,6.871,12.1],[2.58,6.55,13.61],[2.09,5.81,14.87],[2.11,5.19,15.16]
 ]
 for(let i=1;i<island.length;i++){
   const [a,b,z]=island[i-1],[l,u,t]=island[i];pavingRow(drive,a,b,z,t,l,u,.029)
 }
 for(let i=0;i<26;i++){
   let z=3.75+.394*i,t=z+.395,l=footway(z),u=footway(t),w=1.235-.1*Math.max(0,Math.min(1,z-10.53)),v=1.235-.1*Math.max(0,Math.min(1,t-10.53))
   pavingRow(drive,l-w,l+w,z,t,u-v,u+v,.048,1.18)
 }
 // Curbside lanterns with masonry piers and the small house number plaque.
 for(let side of [-1,1]){
   const x=1.35*side,z=12.68
   masonry(x,.678,z,.524,1.358,.524)
   masonry(x,1.286,z,.60,.14,.59)
   box(x,1.414,z,.473,.078,.455,0x483a31)
   box(x,1.709,z,.285,.481,.285,0xffdda4)
   for(let a of [-1,1])for(let b of [-1,1])box(x+a*.147,1.71,z+b*.147,.029,.49,.029,dark)
   cyl(x,1.988,z,.027,.32,.212,dark,4).rotation.y=PI/4
   cyl(x,2.114,z,.023,.039,.142,dark)
   if(side===1){
     box(x,1.024,z+.272,.263,.125,.053,dark)
     mesh(new T.PlaneGeometry(.447,.21),address,x,.735,z+.282)
   }
 }
 // Mixed foundation planting, shrubs, and the two small entrance trees.
 const bush=(x,z,h,w=h*.87)=>{
   const v=mesh(new T.IcosahedronGeometry(1,1),[0x536537,0x40592c,0x637738,0x587032][~~(r()*4)],x,h*.413,z)
   v.scale.set(w,h*.62,w*.9)
   for(let n=0;n<9;n++){
     let a=n*2.40,k=r()*.78
     const b=mesh(new T.IcosahedronGeometry(1,0),[0x567031,0x658043,0x69823b,0x778d43][~~(r()*4)],x+cos(a)*w*k,h*(.93-k*.25),z+sin(a)*w*k)
     b.scale.set(w*(.22+r()*.19),h*(.16+r()*.21),w*.34)
   }
 }
 const bladeGeo=new T.BufferGeometry(),p=[],colors=[]
 function tuft(x,z,h=.48,w=.32,bloom=false){
   const tint=new T.Color([0x849330,0x8a943f,0x7d8836,0x63732c,0x6a8a3b][~~(r()*5)])
   for(let j=0;j<46;j++){
     const a=r()*2*PI,f=r(),k=h*(.65+.8*r())*(1.1-f*.6),dx=cos(a)*w,dz=sin(a)*w
     const x0=x+dx*f*.521,z0=z+dz*f*.521,m=.017+r()*.016
     p.push(x0-m,.04,z0-m*.76,x0+m,.04,z0+m*.76,x0+dx*f*1.46,k,z0+dz*f*1.46)
     for(let l of [.39,.54,1.14+r()*.51])colors.push(l*tint.r,l*tint.g,l*tint.b)
     if(bloom&&j%8===0)mesh(new T.IcosahedronGeometry(.043,0),j%3?0xd7964c:0xfce9b5,x0+dx*f*1.46,k,z0+dz*f*1.46)
   }
 }
 for(let side of [-1,1]){
   for(let j=0;j<26;j++){
     const x=side*(1.77+j*.308),z=j<11?3.58+r()*.622:1.43+r()*1.04
     tuft(x,z,.3+.35*r(),.32,j%4===0)
     if(j%3===1)bush(x,z-.491,.43+.36*r(),.64)
   }
   for(let j=0;j<7;j++){
     bush(side*(1.88+j*.168),12.82-j*.38,.47+.24*r(),.437)
     tuft(side*(1.744+j*.165),12.703-j*.414,.38,.231,j%2===1)
   }
 }
 for(let j=0;j<19;j++){
   let x=8.02+r()*1.08,z=3.68+j*.527
   bush(x,z,.58+r()*.84,.78)
   tuft(x-.53,z,.81,.61)
 }
 for(let j=0;j<15;j++)tuft(-15-j*.19,12.85-j*.246,.88,.737)
 for(let j=0;j<7;j++)bush(-6.48+.716*j,4.214,.314,.57)
 for(let [x,z,h,n] of [[-3.56,10.68,4.62,236],[-2.59,9.986,3.46,79],[-7.46,2.15,5.76,58],[8.92,-.23,9.83,167],[-18.69,3.19,12.52,211]])streetTree(K,x,.026,z,h,n)
 bladeGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));bladeGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));bladeGeo.computeVertexNormals()
 mesh(bladeGeo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 // Curved silver streetlight at the right driveway.
 const pole=[7.61,15.40]
 cyl(pole[0],.026,pole[1],.309,.331,.088,0xb9b6a3,10)
 cyl(pole[0],3.580,pole[1],.066,.113,7.16,0x979891,12)
 cyl(pole[0],.196,pole[1],.157,.234,.399,0x888982,10)
 const arc=new T.CatmullRomCurve3([[7.61,7.122,15.40],[7.55,7.6,15.53],[7.17,8.09,15.92],[6.61,8.304,16.32],[6.23,8.38,16.49]].map(a=>new T.Vector3(...a)))
 mesh(new T.TubeGeometry(arc,12,.046,7,false),0x939491)
 mesh(new T.SphereGeometry(1,12,6),0x949999,6.09,8.35,16.58).scale.set(.422,.131,.234)
 mesh(new T.SphereGeometry(1,10,5),0xfff4cb,6.09,8.277,16.58).scale.set(.316,.082,.173)
}
function pictureGrass(T,r){
 const map=paint(256,(ctx,n)=>{
   ctx.fillStyle='#7b9149';ctx.fillRect(0,0,n,n)
   for(let i=0;i<35000;i++){
     ctx.fillStyle=r()>.5?'#35531b69':'#c2bc794d'
     ctx.fillRect(r()*n,r()*n,1+2*r(),r()*3)
   }
 })
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:1})
}
export function buildCourt(K){
 const {T}=K
 function locate(build,p,rot){
   const g=new T.Group()
   g.position.set(p.x,H,p.z);g.rotation.y=rot
   build(kit(g));K.scene.add(g)
 }
 locate(build247,courtPosition(0,0),-doorYaw)
 const otherAngle=along(total).yaw+.633
 locate(buildNeighbor,{x:end.x+10.24*sin(otherAngle),z:end.z-10.24*cos(otherAngle)},-otherAngle)
 for(let i=0;i<27;i++){
  let a=i*.118-1.65,d=36+9*Math.abs(sin(i*3.4))
  streetTree(K,end.x+d*sin(a),H-.03,end.z-d*cos(a),9.7+cos(i*7)*3.2+4.2*sin(i*2.21),9454+i)
 }
 for(let j=0;j<6;j++){
   const a=along(total+27+j*.68,-8+j*3.18)
   streetTree(K,a.x,H,a.z,13.5+sin(j)*3.8,49056+j)
 }
}
