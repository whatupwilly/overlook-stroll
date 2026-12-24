// Static neighbourhood vehicles in metres. The long hood points to local +Z.
// Hard creases and reflected bands are painted into the panel geometry so
// everything joins the street's existing static batches on mobile devices.
const colours=[0xe8e7df,0x5d676d,0x345063,0xbcbfbe,0x792f32,0xe3e2dc,0x3a4145,0x9fa4a8,0x38534d,0xd2c7af,0xdce1e2,0x445972,0x282b2d,0x817e78]
function mix(a,b,t){
 const ch=k=>Math.min(255,Math.max(0,Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)))
 return ch(16)*65536+ch(8)*256+ch(0)
}
function hash(seed){
 let n=2166136261
 for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619)
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
const lerp=(a,b,f)=>a+(b-a)*f,clamp=x=>Math.max(0,Math.min(1,x)),tau=2*Math.PI
export function parkedCar(K,x,y,z,angle=0,seed=0){
 const {T}=K,n=hash(seed)
 const kind=Number.isInteger(seed)?((seed%3)+3)%3:n%3
 const suv=kind===0,sedan=kind===1
 const [L,W,B,H,r,axle,front,rear,rf,rr]=[
  [2.4,.957,1.124,1.717,.371,1.473,.917,-2.208,.227,-1.808],
  [2.34,.917,.982,1.463,.328,1.393,.983,-1.702,.115,-.99],
  [2.08,.882,.985,1.506,.317,1.29,.897,-1.908,.149,-1.535]
 ][kind]
 const paint=colours[(n>>>3)%colours.length], hi=mix(paint,0xedf6fa,.27),glint=mix(paint,0xf9fbff,.48),
   shade=mix(paint,0x19242a,.27),low=mix(paint,0x171926,.48),mid=mix(paint,0x7998a7,.19)
 const trim=0x262c31,black=0x171a1e,shadow=0x11151a,steel=0x6c767f,rim=0xc1c6c9,
   tyre=0x292a2c,red=0xaa1f24,signal=0xef4a35,amber=0xe89235,lens=0xdeeff4,
   sky=0x7394a2,glass=0x3b5966,glassLow=0x263946
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],down=[0,-1,0]
 const bins=new Map()
 // Facing is explicit because both sides share sheet and lamp profiles.
 function poly(m,face,...pts){
   const [a,b,c]=pts,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
   const inv=(uy*vz-uz*vy)*face[0]+(uz*vx-ux*vz)*face[1]+(ux*vy-uy*vx)*face[2]<0
   if(!bins.has(m))bins.set(m,{p:[],i:[]})
   const {p,i}=bins.get(m),k=p.length/3
   for(const v of pts)p.push(...v)
   for(let j=2;j<pts.length;j++)inv?i.push(k,k+j,k+j-1):i.push(k,k+j-1,k+j)
 }
 function box(u,h,v,w,t,d,m){
   const a=u-w/2,b=u+w/2,c=h-t/2,f=h+t/2,g=v-d/2,j=v+d/2
   poly(m,Y,[a,f,g],[a,f,j],[b,f,j],[b,f,g])
   poly(m,down,[a,c,g],[a,c,j],[b,c,j],[b,c,g])
   for(let s of [-1,1]){
    let xx=s<0?a:b,zz=s<0?g:j
    poly(m,[s,0,0],[xx,c,g],[xx,f,g],[xx,f,j],[xx,c,j])
    poly(m,[0,0,s],[a,c,zz],[b,c,zz],[b,f,zz],[a,f,zz])
   }
 }
 const A=r+.045, rocker=suv?.236:.178,end=L-.159
 const HH=r*2+.105
 const endW=v=>W*(1-.093*clamp((Math.abs(v)-end+.22)/.222))
 const belt=v=>B-(suv?.188:.162)*clamp((v-front)/(end-front))-(sedan?.014:0)*clamp((rear-v)/(rear+end))
 // Longitudinal panel stations include the wheel opening profiles.
 const arch=[]
 for(let q of [-axle,axle]){
   arch.push([q-A,rocker,true])
   for(let j=0;j<=8;j++){
     const a=Math.PI-j*Math.PI/8
     arch.push([q+A*Math.cos(a),r+A*Math.sin(a),true])
   }
   arch.push([q+A,rocker,false])
 }
 const stations=[[-end,rocker+.008,false],...arch,[end,rocker+.008,false]]
 for(const cut of [rear,front]){
   const index=stations.findIndex(a=>a[0]>cut)
   const a=stations[index-1],b=stations[index]
   stations.splice(index,0,[cut,lerp(a[1],b[1],(cut-a[0])/(b[0]-a[0])),a[2]])
 }
 for(let s of [-1,1]){
  const side=[s,0,0]
  // Two shoulders, recessed sill and a contrasting fender flare.
  const slice=([v,h])=>{
    const w=endW(v)*s,b=belt(v)
    return [[w*.981,h,v],[w,h+.036,v],[w*.997,HH,v],[w*.984,b-.055,v],[w*.94,b,v]]
  }
  for(let i=1;i<stations.length;i++){
   const a=stations[i-1],b=stations[i],u=slice(a),v=slice(b)
   if(Math.abs(a[0]-b[0])>.0001){
    const palette=[a[2]||suv?trim:shade,shade,paint,hi]
    for(let j=0;j<4;j++)poly(palette[j],side,u[j],v[j],v[j+1],u[j+1])
    if(a[2]){
     let p=u[0],q=v[0]
     poly(shadow,down,p,q,[s*(W-.16),q[1],q[2]],[s*(W-.16),p[1],p[2]])
    }
   }else{
    const low=Math.min(a[1],b[1]),high=Math.max(a[1],b[1])
    const t=a[1]<b[1]?1:-1
    poly(trim,side,[s*W,low,a[0]-t*.031],[s*W,high,a[0]-t*.031],[s*W*1.003,high,a[0]],[s*W*1.003,low,a[0]])
   }
  }
  // Hood, pressed bonnet shoulders, and boot.
  for(let sign of [-1,1]){
   const a=sign>0?front:rear,b=sign*end
   const section=t=>{
    const w=endW(t),h=belt(t)
    return [[0,h+.036,t],[s*w*.646,h+.033,t],[s*w*.739,h+.044,t],[s*w*.94,h,t]]
   }
   const P=section(a),Q=section(b)
   for(let i=0;i<3;i++)poly([paint,hi,mid][i],Y,P[i],Q[i],Q[i+1],P[i+1])
  }
  // Waist rail and clean inset glass bounded by A, B and C pillars.
  const top=suv?.786:.767
  const span=(f,u)=>lerp(lerp(rear,rr,f),lerp(front,rf,f),u)
  const point=(u,f,off=0)=>[s*(lerp(endW(span(0,u))*.94,W*top,f)+off),lerp(B,H-.060,f),span(f,u)]
  const ranges=suv?[[0,.082,paint],[.082,.252,glass],[.252,.279,trim],[.279,.61,glass],[.61,.651,black],[.651,.956,glass],[.956,1,paint]]:
      [[0,sedan?.146:.101,paint],[sedan?.146:.101,.529,glass],[.529,.576,black],[.576,.949,glass],[.949,1,paint]]
  for(const [i,j,col] of ranges){
   if(col!==glass){poly(col,side,point(i,0),point(j,0),point(j,1),point(i,1));continue}
   let levels=[0,.045,.117,.60,.88,.945,1],cs=[suv?rim:steel,black,glassLow,glass,sky,trim]
   for(let m=0;m<cs.length;m++){
    let lo=levels[m],hi=levels[m+1]
    poly(cs[m],side,point(i,lo),point(j,lo),point(j,hi),point(i,hi))
   }
   poly(0x527386,side,point(i+.013,.848,.003),point(j-.022,.756,.003),point(j-.015,.842,.003),point(i+.022,.88,.003))
  }
  // Side mirrors with black lower shell, cool glass and a repeater strip.
  const mirror=front-.294
  box(s*W*.939,B+.073,mirror,.147,.058,.086,trim)
  box(s*(W+.047),B+.106,mirror,.197,.113,.147,paint)
  box(s*(W+.047),B+.053,mirror,.196,.042,.15,trim)
  box(s*(W+.047),B+.108,mirror-.076,.162,.083,.012,sky)
  box(s*(W+.073),B+.099,mirror+.076,.128,.02,.012,lens)
  const split=span(0,suv?.632:.555)
  for(const v of [split,front-.213,Math.max(-axle+.275,rear+.36)]){
   const l=Math.abs(v)>axle-A?HH-.021:rocker+.063
   const f=(e,dy)=>[s*W*e,dy,v-.005]
   const line=(e,dy)=>[s*W*e,dy,v+.005]
   poly(low,side,f(1.002,l),line(1.002,l),line(1.003,HH),f(1.003,HH))
   poly(low,side,f(1.003,HH),line(1.003,HH),line(.986,B-.055),f(.986,B-.055))
  }
  for(const v of [split+.174,Math.max(-axle+.167,split-.86)]){
   box(s*W*.991,B-.103,v,.033,.036,.19,trim)
   box(s*W*1.002,B-.094,v,.034,.031,.169,n%2?rim:hi)
  }
  poly(suv?trim:low,side,[s*W,rocker,-axle+A],[s*W,rocker,axle-A],[s*W,rocker+.089,axle-A-.042],[s*W,rocker+.089,-axle+A+.042])
  poly(suv?steel:hi,side,[s*(W+.002),rocker+.062,-axle+A+.114],[s*(W+.002),rocker+.062,axle-A-.114],[s*(W+.002),rocker+.086,axle-A-.08],[s*(W+.002),rocker+.086,-axle+A+.08])
  // Crown and roof channels.
  const ridge=(v,u,l)=>[s*W*u,l,v]
  for(let [u,v,h,t,m] of [[0,.665,H,H-.014,paint],[.665,top,H-.014,H-.060,hi]])
   poly(m,Y,ridge(rr,u,h),ridge(rf,u,h),ridge(rf,v,t),ridge(rr,v,t))
  if(suv){
   box(s*W*.66,H+.04,(rf+rr)/2,.046,.046,rf-rr-.211,steel)
   for(let v of [rf-.216,rr+.216])box(s*W*.66,H+.006,v,.073,.066,.204,trim)
  }
  // Wheel shoulders and machined rims, with tapered alloy spokes.
  for(const v of [-axle,axle]){
   const w=W*.974,steps=14,phase=piPhase(n)
   const circle=(a,f,e)=>[s*(w+e),r+f*r*Math.cos(a),v+f*r*Math.sin(a)]
   for(let j=0;j<steps;j++){
    let a=tau*j/steps,b=tau*(j+1)/steps,radial=[0,Math.cos((a+b)/2),Math.sin((a+b)/2)]
    poly(black,radial,circle(a,1,-.174),circle(b,1,-.174),circle(b,1,-.023),circle(a,1,-.023))
    for(const [R,Q,d,f,col] of [[1,.904,-.023,.009,tyre],[.904,.681,.009,.012,black],[.681,.607,.012,.017,rim]])
      poly(col,side,circle(a,R,d),circle(b,R,d),circle(b,Q,f),circle(a,Q,f))
    poly(trim,side,circle(a,.607,.012),circle(b,.607,.012),[s*w,r,v])
   }
   for(let j=0;j<6;j++){
    let a=phase+tau*j/6
    poly(rim,side,circle(a-.27,.129,.021),circle(a+.30,.129,.021),circle(a+.13,.62,.021),circle(a-.046,.62,.021))
    poly(steel,side,circle(a-.41,.153,.021),circle(a-.27,.129,.021),circle(a-.046,.62,.021),circle(a-.11,.62,.021))
   }
   poly(rim,side,...Array.from({length:8},(_,i)=>circle(i*tau/8,.17,.024)))
   poly(steel,side,...Array.from({length:6},(_,i)=>circle(i*tau/6,.091,.026)))
  }
 }
 // Glazing changes pitch between the long sedan deck and upright hatch.
 for(const sign of [-1,1]){
  const face=[0,0,sign],u=sign>0?front:rear,v=sign>0?rf:rr
  const F=(a,t,d=0)=>{
   const f=Math.abs(a),top=suv?.786:.767,w=lerp(endW(u)*.94,W*top,t)
   const edge=top*f,hood=.94*f
   const crown=edge<.665?.014*edge/.665:lerp(.014,.06,(edge-.665)/(top-.665))
   const sill=hood<.646?lerp(.036,.033,hood/.646):hood<.739?lerp(.033,.044,(hood-.646)/.093):.044*(.94-hood)/.201
   return [w*a,lerp(belt(u)+sill,H-crown,t),lerp(u,v,t)+sign*d]
  }
  for(const [a,b,c] of [[-1,-.943,paint],[-.943,-.885,black],[-.885,.885,null],[.885,.943,black],[.943,1,paint]]){
   if(c){poly(c,face,F(a,0),F(b,0),F(b,1),F(a,1));continue}
   let levels=[0,.067,.26,.648,.824,.925,1]
   for(let j=0;j<levels.length-1;j++){
    const l=levels[j],h=levels[j+1]
    const cuts=[.646/.94,.739/.94,.665/(suv?.786:.767)]
    const points=[a,...cuts.map(n=>-n).reverse(),0,...cuts,b]
    for(let n=0;n<points.length-1;n++){
     const i=points[n],k=points[n+1]
     poly([black,glassLow,glass,0x527080,sky,paint][j],face,F(i,l),F(k,l),F(k,h),F(i,h))
    }
   }
  }
  // Nose/fascia sections and wrapped corner lamps.
  const de=endW(end),y1=belt(end*sign),far=sign*L
  const row=(i,h)=>[i*de,h,far-sign*.053*Math.abs(i)]
  const quad=(a,b,l,h,m,d=.006)=>{
    const point=(t,k)=>[t*de,k,far+sign*(d-.053*Math.abs(t))]
    for(const [i,j] of a<0&&b>0?[[a,0],[0,b]]:[[a,b]])
      poly(m,face,point(i,l),point(j,l),point(j,h),point(i,h))
  }
  for(let side of [-1,1]){
   const endFace=[side,0,sign],inset=sign*end
   const e=(u,h)=>[de*side*u,h,inset]
   const centre=h=>[0,h,inset]
   poly(paint,Y,row(0,y1-.022),centre(y1+.036),e(.646,y1+.033),e(.739,y1+.044),e(.94,y1),row(side*.87,y1-.04))
   poly(hi,endFace,e(.94,y1),e(.989,y1-.059),row(side*.87,y1-.114),row(side*.87,y1-.04))
   poly(shade,endFace,e(.989,y1-.059),e(.981,rocker+.008),row(side*.86,rocker+.025),row(side*.87,y1-.114))
   for(const [lo,up,m] of [[rocker+.025,rocker+.128,trim],[rocker+.128,y1-.16,shade],[y1-.16,y1-.045,paint]]){
    poly(m,face,row(0,lo),row(side*.87,lo),row(side*.87,m===paint?y1-.04:up),row(0,m===paint?y1-.022:up))
   }
   const l=y1-(sign>0?.229:.222)
   poly(sign>0?steel:red,endFace,e(.995,l+.078),e(.994,l+.191),row(side*.88,l+.142),row(side*.88,l))
   const led=sign>0?lens:signal
   quad(side*.43,side*.88,l,l+.142,sign>0?steel:red,.018)
   quad(side*.472,side*.843,l+.031,l+.121,sign>0?0x9ebbc4:0xe2392e,.023)
   quad(side*.458,side*.854,l+.097,l+.125,led,.028)
   quad(side*.781,side*.856,l+.025,l+.096,sign>0?amber:lens,.028)
   quad(side*.455,side*.729,rocker+.112,rocker+.198,black,.019)
   quad(side*.527,side*.714,rocker+.156,rocker+.185,sign>0?lens:red,.025)
  }
  if(sign>0){
   quad(-.445,.445,rocker+.188,y1-.135,trim,.018)
   for(let i=0;i<4;i++){
    const t=rocker+.215+(y1-.416-rocker)*i/4
    quad(-.417,.417,t,t+.012,i===3?rim:steel,.021)
   }
   quad(-.399,.399,rocker+.068,rocker+.148,shadow,.014)
  }else{
   quad(-.44,.44,y1-.18,y1-.139,glint,.011)
   quad(-.365,.365,rocker+.199,rocker+.346,low,.014)
  }
  const base=rocker+(sign>0?.171:.225)
  quad(-.189,.189,base,base+.103,0xe2dfd4,.03)
 }
 if(!sedan){
  box(0,H-.03,rr-.044,W*1.448,.049,.168,paint)
  box(0,H-.055,rr-.136,.572,.028,.015,red)
 }
 // The tyre contact patch and undersill stay dark outside the shadow map.
 poly(0x353437,Y,...Array.from({length:16},(_,i)=>[W*.975*Math.sin(i*tau/16),.012,L*.959*Math.cos(i*tau/16)]))
 box(0,(B+rocker-.27)/2,0,W*1.525,B-rocker-.09,L*1.836,shadow)
 for(const [m,b] of bins){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    g.setIndex(b.i);g.computeVertexNormals()
    K.mesh(g,m,x,y,z).rotation.y=angle
 }
 return {width:W*2,length:L*2,height:H,kind:['suv','sedan','hatch'][kind]}
}
function piPhase(seed){return (seed%37)*.051}
