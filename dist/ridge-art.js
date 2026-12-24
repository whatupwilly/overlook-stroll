// Low annual grasses, sage and poppies at the margins of the open space.
import {paint} from './garden.js'
import {nearest,circle} from './trail.js'
import {streetTree} from './streettrees.js'
const {sin,cos,PI,hypot,min,max,abs}=Math
function random(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
const atlases=new WeakMap()
function meadow(T){
 if(atlases.has(T))return atlases.get(T)
 const rand=random(40331),pick=a=>a[~~(rand()*a.length)]
 const map=paint(512,(c,n)=>{
   function oval(x,y,w,h,a,color){
     c.beginPath();c.fillStyle=color;c.ellipse(x,y,w,h,a,0,PI*2);c.fill()
   }
   for(let tile=0;tile<4;tile++){
     c.save();c.translate((tile%2)*256,(tile>>1)*256)
     const straw=tile<2,poppy=tile===2
     const greens=['#8c9e57','#848f3e','#c0b55c','#a7ac69','#899146','#69864c']
     const stems=['#ddb067','#ae8743','#c5a058','#ecd28a','#d3b16a','#d3aa61']
     const sage=['#849566','#9aa26c','#446043','#75875a','#a3ae7c']
     for(let j=0;j< (straw?149:poppy?80:63);j++){
       const d=rand()*2-1,x=128+rand()*107-53
       const u=128+d*113,y=238-(straw?105:160)*(1-d*d*.79)*(.24+.92*rand())
       const color=pick(straw?stems:poppy?greens:sage)
       c.strokeStyle=color;c.lineWidth=2.3+rand()*4;c.beginPath();c.moveTo(x,252);c.quadraticCurveTo(x,y-28,u,y);c.stroke()
       if(!straw)for(let i=0;i<8;i++){
         const q=i/8*.86,b=1-q
         oval(x+(u-x)*b*b,y+q*q*(252-y)-40*q*b,poppy?7:18,poppy?4:10,d+rand()-.9,pick(poppy?greens:sage))
       }
     }
     if(straw||poppy)for(let j=0;j<(poppy?16:21);j++){
       const x=128+(rand()-.5)*85,y=92+rand()*83
       const d=rand()*2-1,u=128+d*96,v=32+79*rand()+d*d*44
       c.strokeStyle=pick(straw?stems:greens);c.lineWidth=poppy?3:1.8
       c.beginPath();c.moveTo(x,252);c.quadraticCurveTo(x,max(v-25,y-106),u,v);c.stroke()
       if(poppy){
         const w=7+rand()*6
         oval(u,v,w,w*.71,0,'#e27218')
         oval(u-w*.58,v-3,w*.66,w*.82,-.59,'#ff8c16')
         oval(u+w*.58,v-5,w*.58,w*.89,.81,'#ffb923')
         oval(u,v-7,w*.48,w*.41,0,'#ffe789')
       }else for(let k=0;k<4;k++){
         oval(u-k*3*d,v+k*2.9,3.1,8.5,-d*1.25+.27*(k%2),pick(['#f6dfab','#e6cb80','#ffd892']))
       }
     }
     c.restore()
   }
 })
 const mat=new T.MeshBasicMaterial({map,alphaTest:.39,vertexColors:true,side:T.DoubleSide})
 atlases.set(T,mat)
 return mat
}
function panel(T,label,kind){
 const big=kind==='start',w=big?1.57:2.01,h=big?.88:.62
 const map=paint(512,(c,n)=>{
   c.scale(n/512,n/(h/w*512))
   const H=512*h/w
   c.fillStyle='#193f35';c.fillRect(0,0,512,H)
   if(big){
     c.fillStyle='#ffdea0';c.fillRect(0,0,512,116)
     c.fillStyle='#fffbd2';c.beginPath();c.arc(336,56,30,0,PI*2);c.fill()
     c.fillStyle='#cd9349';c.beginPath();c.moveTo(0,39);c.bezierCurveTo(112,3,141,117,283,74);c.quadraticCurveTo(425,30,512,66);c.lineTo(512,120);c.lineTo(0,120);c.fill()
     c.fillStyle='#658359';c.beginPath();c.moveTo(0,96);c.quadraticCurveTo(89,39,254,94);c.bezierCurveTo(351,119,434,21,512,41);c.lineTo(512,120);c.lineTo(0,120);c.fill()
     c.fillStyle='#193f35';c.beginPath();c.moveTo(0,79);c.quadraticCurveTo(116,73,240,112);c.quadraticCurveTo(392,120,512,69);c.lineTo(512,126);c.lineTo(0,126);c.fill()
     for(let [x,y,k] of [[117,100,1],[51,102,.56],[423,110,.58],[453,91,.38]]){
       c.save();c.translate(x,y);c.scale(k,k)
       c.fillRect(-3,-50,7,56)
       for(let [a,b,r] of [[-23,-57,16],[3,-63,25],[21,-48,16],[-7,-41,17]]){
         c.beginPath();c.ellipse(a,b,r*1.44,r,.05,0,PI*2);c.fill()
       }
       c.restore()
     }
   }
   c.fillStyle='#ffdf93';c.textAlign='center';c.textBaseline='middle'
   c.font='bold 21px Arial,sans-serif'
   c.fillText(big?'W A L N U T   C R E E K':kind==='overlook'?'S C E N I C    V I E W':'O P E N    S P A C E',256,big?153:49,440)
   c.font='bold 55px Georgia,serif';c.fillStyle='#fff5d7';c.fillText(label,256,big?214:98,454)
   c.strokeStyle='#ebcb85';c.lineWidth=3;c.strokeRect(8,8,496,H-16)
 })
 map.wrapS=map.wrapT=T.ClampToEdgeWrapping
 const mat=new T.MeshBasicMaterial({map})
 return {mat,w,h}
}
// All offsets use the tangent at the anchor, including the railings.
export function buildRidgeArt(K,tracks,spots,groundHeight){
 const {T,box,beam,mesh}=K,rand=random(878390),pick=a=>a[~~(rand()*a.length)]
 const segments=[],groups=[]
 for(let {points,width} of tracks){
   const group={len:0,r:width/2,lines:[]}
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],len=hypot(b.x-a.x,b.z-a.z)
     if(len<.001)continue
     const u=(b.x-a.x)/len,v=(b.z-a.z)/len
     const line={a,b,u,v,len,d:group.len,r:group.r}
     group.lines.push(line);segments.push(line);group.len+=len
   }
   if(group.len)groups.push(group)
 }
 function edge(x,z){
   let result=Infinity,radius=1.52
   for(let l of segments){
     const a=x-l.a.x,b=z-l.a.z,s=min(l.len,max(0,l.u*a+l.v*b))
     const dist=(a-l.u*s)**2+(b-l.v*s)**2
     if(dist<result){result=dist;radius=l.r}
   }
   return {radius,gap:Math.sqrt(result)-radius}
 }
 function at(g,d,r){
   const l=g.lines.find(k=>k.d+k.len>=d)||g.lines.at(-1)
   const t=min(l.len,max(0,d-l.d)),x=l.a.x+t*l.u-r*l.v,z=l.a.z+t*l.v+r*l.u
   const y=groundHeight?.(x,z)??l.a.y+(l.b.y-l.a.y)*t/l.len
   return {x,z,y,az:Math.atan2(l.u,-l.v)}
 }
 const courts=spots.filter(s=>s.kind==='courts')
 function courtArea(p,r){
   return courts.some(s=>{
     const x=p.x-s.x,z=p.z-s.z,c=cos(s.yaw),d=sin(s.yaw)
     return abs(x*c+z*d)<20.55+r&&abs(z*c-x*d)<18.22+r
   })
 }
 const blocked=(p,r=0,avoid=4.1)=>hypot(p.x-circle.x,p.z-circle.z)<12.4+r||courtArea(p,r)||nearest(p.x,p.z).gap<4.67+r||edge(p.x,p.z).gap<r||spots.some(q=>hypot(p.x-q.x,p.z-q.z)<avoid)
 const bins=new Map()
 function clump(p,tile,h,w,planes=2){
   const key=Math.floor(p.x/42)+','+Math.floor(p.z/42)
   if(!bins.has(key))bins.set(key,{xyz:[],uv:[],rgb:[],index:[]})
   const {xyz,uv,rgb,index}=bins.get(key)
   const a=rand()*PI,light=.69+rand()*.37
   for(let i=0;i<planes;i++){
     const k=xyz.length/3,m=a+i*PI/planes,dx=cos(m)*w*.5,dz=sin(m)*w*.5,lean=.08*h*(rand()-.5)
     const flip=rand()<.5?-1:1
     for(let [u,v] of [[-1,0],[1,0],[1,1],[-1,1]]){
       xyz.push(p.x+dx*u+v*lean,p.y+v*h-h*.125-.078,p.z+dz*u)
       uv.push((tile&1)*.5+.25+.244*u*flip,(1-(tile>>1))*.5+.009+.481*v)
       const c=light*(v?1.12:.40)
       rgb.push(c,c*.968,c*.868)
     }
     index.push(k,k+1,k+2,k,k+2,k+3)
   }
 }
 const rock=new T.IcosahedronGeometry(1,0)
 function stone(p,w){
   const o=mesh(rock,pick([0x988670,0x9f9688,0x857564,0xab9476]),p.x,p.y-.042,p.z)
   o.scale.set(w,.29*w+rand()*.44*w,w*(.45+.53*rand()))
   o.rotation.set(rand()*.38,rand()*6.28,rand()*.18)
 }
 const nearTrees=[]
 for(let g of groups)for(let side of [-1,1]){
   const pos=(d,r)=>at(g,d,(g.r+r)*side)
   const phase=rand()*PI*2
   for(let d=.5;d<g.len-.3;d+=.44+rand()*.66){
     const p=pos(d,.23+rand()*.67)
     if(blocked(p,.05,1.5))continue
     const bloom=sin(.23*d+phase)+.51*sin(d*.71)>1.04
     const h=.41+rand()*.36+.094*sin(d*.5)
     clump(p,bloom?2:~~(rand()*2),h,h*1.68)
     if(bloom){
       for(let j=0;j<3;j++){
         const q=pos(d+rand()*1.65-.73,.77+rand()*.68)
         if(!blocked(q,.17,1.65))clump(q,j===2?0:2,h*.83,h*1.07)
       }
     }
   }
   for(let d=1.8;d<g.len-1;d+=.97+rand()*1.24){
     let p=pos(d,1.44+rand()*1.44)
     if(!blocked(p,.46,3.18)){
       let h=.58+.36*rand()
       clump(p,~~(rand()*2),h,1.97+h,2)
     }
     if(sin(d*.19+phase)>.34){
       const q=pos(d,2.36+rand()*2.41)
       if(!blocked(q,1.19,4.2)){
         const h=.79+rand()*.88
         clump(q,3,h,h*1.68,4)
         clump({x:q.x+.57,y:q.y-.068,z:q.z+.24},3,.69*h,1.22*h,2)
       }
     }
   }
   for(let d=4.2;d<g.len-1;d+=6+rand()*9){
     const w=.24+rand()*.72,p=pos(d,w+.44+rand()*1.71)
     if(blocked(p,w))continue
     stone(p,w)
     const q=pos(d+.75*w,w*.76+.43)
     if(!blocked(q,w*.54))stone(q,w*.51)
   }
   for(let d=3.5+rand()*8;d<g.len-4;d+=14+rand()*19){
     if(sin(d*.088+phase)<-.45)continue
     const p=pos(d,3.66+rand()*3.48)
     if(blocked(p,2.8,5.8)||nearTrees.some(c=>hypot(c.x-p.x,c.z-p.z)<6.55))continue
     nearTrees.push(p)
     // Broad, spreading crowns on the exposed ridge.
     const first=K.scene.children.length,spread=1.21+.39*rand()
     streetTree(K,p.x,p.y-.32,p.z,5.9+rand()*4.7,pick([0,6,7,9,10,11,16,20,21,23,25,26,28,33,37,41,43]))
     for(let k=first;k<K.scene.children.length;k++){
       const scale=K.scene.children[k].scale
       scale.x*=spread;scale.z*=spread
     }
   }
   // Hand-hewn split rails in short runs, interrupted on either side of a crossing.
   for(let start=10+rand()*28;start<g.len-10;start+=58+rand()*53){
     let prev
     for(let d=start;d<min(start+16,g.len-2);d+=2.61){
       const p=pos(d,.78)
       if(blocked(p,.34,5.1)){prev=null;continue}
       box(p.x,p.y+.43,p.z,.154,1.47,.149,0x82603e,-p.az)
       if(prev&&hypot(prev.x-p.x,prev.z-p.z)<3.27){
         for(let y of [.44,.929]){
           const a=[p.x,p.y+y,p.z],b=[prev.x,prev.y+y,prev.z]
           beam(a,b,.076,0x986e47,5,.091)
         }
       }
       prev=p
     }
   }
 }
 const grass=meadow(T)
 for(let {xyz,uv,rgb,index} of bins.values()){
   const g=new T.BufferGeometry()
   for(let [key,arr,n] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
   g.setIndex(index);g.computeVertexNormals()
   mesh(g,grass)
 }
 function basis(o,az=o.yaw){
   const c=cos(az),s=sin(az)
   const pt=(x,y,z)=>[o.x+x*c-z*s,o.y+y,o.z+x*s+z*c]
   const board=(x,y,z,w,h,d,m)=>box(...pt(x,y,z),w,h,d,m,-az)
   const post=(x,y,z,h,m=0x825738,w=.145)=>board(x,y+h/2,z,w,h,w,m)
   return {pt,board,post}
 }
 const metal=0x525858,cedar=0x905c35,oak=0xa76e3b
 for(let spot of spots){
   const {kind,label,yaw}=spot,r=edge(spot.x,spot.z).radius
   const start=kind==='start',end=kind==='overlook'
   const frame=basis(spot)
   if(kind==='courts'){tennis(K,frame);continue}
   // Choose a clear shoulder, including at skewed forks.
   function shoulder(side,offset){
     let best,score=-Infinity
     for(let z of [0,.87,-1.36,2.25,-2.63,3.2,4.38,-4.1,5.82]){
       for(let sign of side?[side]:[1,-1]){
         const [x,,Z]=frame.pt(sign*(r+offset),0,z)
         const y=groundHeight?.(x,Z)??spot.y
         const value=min(1.27,edge(x,Z).gap,nearest(x,Z).gap-4.32)-.065*abs(z)-.68*abs(spot.y-y)
         if(value>score){best={x,y,z:Z,yaw:yaw+sign*.394,side:sign};score=value}
       }
     }
     return best
   }
   const loc=shoulder(start?1:0,start?1.56:1.52)
   const {board,post,pt}=basis(loc)
   const {mat,w,h}=panel(T,label,kind),y=start?1.25:1.54
   for(let j of [-1,1]){
     post(j*(w*.5-.13),-.53,0,y+h*.5+.64,cedar,.165)
     board(j*(w*.5-.13),y+h*.5+.11,0,.19,.04,.19,oak)
   }
   board(0,y,.105,w+.074,h+.074,.127,0x5e422b)
   const img=mesh(new T.PlaneGeometry(w,h),mat,...pt(0,y,.176))
   img.rotation.y=-loc.yaw
   board(0,y+h*.5+.072,.073,w+.236,.104,.22,oak)
   if(start){
     const back=mesh(new T.PlaneGeometry(w,h),mat,...pt(0,y,-.102))
     back.rotation.y=PI-loc.yaw
     for(let j of [-1,1]){
       const roof=board(0,y+h*.5+.263,j*.211,w+.463,.09,.52,0x3e4738)
       roof.rotation.order='YXZ';roof.rotation.x=.409*j
       board(j*(w*.5-.13),y+h*.5+.152,0,.137,.105,.85,cedar)
     }
     board(0,y+h*.5+.369,0,w+.51,.093,.145,0x484536)
     // Pale bollards at the path mouth, with the cypress beyond them.
     for(let j of [-1,1]){
       const x=j*(r+.022)
       for(let [y,radius,length,tint] of [[.35,.069,1.245,0xd9dbd4],[.055,.107,.081,0x8c938e],[.812,.072,.057,0xb3bab8],[.987,.074,.045,0xfafbf4]])
         K.cyl(...frame.pt(x,y,0),radius,radius,length,tint,10)
     }
     const [cx,,cz]=frame.pt(-r-1.31,0,-2.72)
     cypress(K,cx,groundHeight?.(cx,cz)??spot.y,cz)
   }
   if(end){
     const seat=shoulder(-loc.side,1.86)
     if(edge(seat.x,seat.z).gap<.97)continue
     const bench=basis(seat,seat.yaw+seat.side*.716)
     for(let j of [-.795,.795]){
       for(let z of [-.218,.218])bench.post(j,-.53,z,.972,metal,.083)
       bench.post(j,.369,-.222,.593,metal,.079)
       bench.board(j,.394,0,.096,.066,.631,metal)
     }
     for(let k=0;k<4;k++)bench.board(0,.461,k*.149-.218,1.98,.073,.134,oak)
     for(let k=0;k<3;k++)bench.board(0,.612+k*.148,-.159,1.98,.134,.063,cedar)
   }
 }
}

function cypress(K,x,y,z){
  K.cyl(x,y+1.1,z,.124,.188,3.14,0x64523d,9)
  // Overlapping sprays taper to a narrow conical tip.
  for(const [height,width,lift,seed] of [[5.5,2.39,-.72,26],[7.64,2.27,.12,10],[5.5,1.94,3.28,37],[4.2,1.44,5.49,9],[2.71,.81,7.52,20]]){
    const n=K.scene.children.length
    streetTree(K,x,y+lift,z,height,seed)
    for(let i=n;i<K.scene.children.length;i++){
      const part=K.scene.children[i]
      part.scale.x=part.scale.z=width
      if(i===n)continue
      part.material=part.material.clone()
      part.material.color.set([0x234736,0x2b5236,0x366043][i-n-1])
    }
  }
}

// Two full-size doubles courts. Local +Z is the near end. The 4 m aisle
// through the middle stays clear of posts, grass and tennis equipment.
function tennis(K,{pt,board,post}){
 const {T,mesh,beam}=K
 const pine=0x31473e,white=0xfffef0
 function screen(diamond){
   const pos=[],uv=[],idx=[]
   function add(a,b,topA,topB,bottom){
     const start=pos.length/3,len=hypot(a[0]-b[0],a[1]-b[1]),s=diamond?.46:.266
     for(let [x,z,h,u] of [[...a,bottom,0],[...b,bottom,len],[...b,topB,len],[...a,topA,0]]){
       pos.push(...pt(x,h,z))
       uv.push(u/s,h/s)
     }
     idx.push(start,start+1,start+2,start,start+2,start+3)
   }
   function finish(){
     const map=paint(128,(c,n)=>{
       c.lineWidth=diamond?1.9:2.45
       c.strokeStyle=diamond?'#1c372e':'#182329'
       c.beginPath()
       for(let i=-128;i<=256;i+=32){
         c.moveTo(i,0);c.lineTo(diamond?i+n:i,n)
         if(diamond){c.moveTo(i,0);c.lineTo(i-n,n)}
         else {c.moveTo(0,i);c.lineTo(n,i)}
       }
       c.stroke()
     })
     const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:diamond?.84:.97,side:T.DoubleSide,depthWrite:false})
     mat.forceSinglePass=true
     const geom=new T.BufferGeometry()
     geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     geom.setIndex(idx);geom.computeVertexNormals()
     mesh(geom,mat)
   }
   return {add,finish}
 }
 const fence=screen(true),net=screen(false)
 function run(a,b,sub){
   const top=3.27
   fence.add(a,b,top,top,.127)
   const xyz=(p,h)=>pt(p[0],h,p[1])
   for(let h of [.136,top])beam(xyz(a,h),xyz(b,h),.032,pine,6)
   for(let i=0;i<sub;i++){
     const u=i/sub,p=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]
     beam(xyz(p,.042),xyz(p,top+.017),.045,pine,7)
   }
 }
 for(let side of [-1,1]){
   const cx=11*side
   board(cx,-.225,0,18,.54,35,0x438b79)
   board(cx,.043,0,10.97,.034,23.77,0x3a82ac)
   for(let j of [-1,1]){
     for(let dx of [5.485,4.115])board(cx+j*dx,.065,0,.065,.016,23.77,white)
     board(cx,.073,11.885*j,11.025,.017,.085,white)
     board(cx,.073,6.4*j,8.23,.017,.062,white)
     board(cx,.064,11.78*j,.07,.012,.169,white)
     const x=cx+j*8.95,z=17.45*j
     run([x,-z],[x,z],12);run([x,z],[cx-j*8.95,z],6)
     post(cx+j*6.4,.032,0,1.15,pine,.106)
     board(cx+j*6.4,1.186,0,.133,.042,.133,pine)
     // Perimeter benches stay inside the fences, out of the run-off lanes.
     const sx=cx+side*7.971,sz=4.85*j
     for(let k of [-.698,.698])post(sx,.05,sz+k,.408,pine,.102)
     for(let k of [-1,0,1])board(sx+.153*k,.474,sz,.138,.062,1.82,0xcbd6bf)
     for(let k of [-1,1])post(sx+side*.193,.436,sz+.738*k,.447,pine,.058)
     board(sx+side*.15,.781,sz,.07,.204,1.82,0xcbd6bf)
   }
   board(cx,.063,0,.059,.018,12.8,white)
   for(let i=-4;i<4;i++){
     const x=cx+i*1.6,h=.998+i*i*.0098,t=.998+(i+1)**2*.0098
     net.add([x,0],[x+1.6,0],h,t,.092)
     beam(pt(x,h,0),pt(x+1.6,t,0),.032,white,6)
   }
   post(cx,.068,0,.944,white,.053)
   // A few loose balls, to give the court a sense of scale.
   for(const [x,z] of [[-3.8,10],[4.5,-10.7],[5.2,-10.98]])mesh(new T.IcosahedronGeometry(.044,0),0xdce85e,...pt(cx+x,.102,z*side))
 }
 fence.finish();net.finish()
}
