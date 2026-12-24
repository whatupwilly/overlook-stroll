// The shoulder is local Z=0. House fronts look toward +Z, interiors run into -Z.
import {streetTree} from './streettrees.js'
import {parkedCar} from './autos.js'
import {skin,fin,houseMesh} from './house-finishes.js'
const palettes = [
  // walls, trim, roof, wood, garage, door, lower masonry
  [0xd9ceb9,0xfff6de,0x595154,0x86644a,0xe4ded3,0x397870,0xa89682],
  [0x93a49a,0xfff6eb,0x474946,0x74543b,0xe3decf,0xb55133,0x8a8173],
  [0xb4ac9a,0xfdf4df,0x66534a,0x76513c,0xb8b6a6,0x4f6161,0x917867],
  [0xc6c6bd,0xf6ead7,0x544b4a,0x694631,0xeee7db,0x8b3633,0x8b7365],
  [0x83949c,0xf3f2e7,0x404748,0x935932,0xe8e6d9,0xd79b4d,0x877869],
  [0xe7d8b8,0xffefce,0x805943,0x78553c,0xece3cc,0x607a61,0xb8a894],
  [0xd7d9ce,0x373f40,0x4a4a48,0xa26e42,0x9b6e4f,0x9f5137,0x827d74],
  [0x737f75,0xd8cbb8,0x514341,0x815234,0x857363,0xeaa058,0x8a7f73]
]
const PI=Math.PI
function random(seed){
 let h=2166136261
 for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619)
 return ()=>{h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),1|h);t=t+Math.imul(t^(t>>>7),61|t)^t;return ((t^(t>>>14))>>>0)/4294967296}
}
function tint(c,f){
 const v=n=>Math.min(255,Math.round((n&255)*f))
 return (c&0xff000000)|(v(c>>16)<<16)|(v(c>>8)<<8)|v(c)
}

export function buildHome(K,{x,z,y=0,angle=0,w=16,seed=1,style=0}){
 const rnd=random(seed), pick=a=>a[Math.floor(a.length*rnd())], flip=rnd()>.5?-1:1
 style=((Math.trunc(style)%5)+5)%5
 const ranch=style===0,craft=style===1,split=style===2,modern=style===3,spanish=style===4
 let [wall,trim,roof,wood,garage,door,stone]=pick(palettes)
 if(spanish){wall=pick([0xffecd2,0xe4c8a3,0xf6e5c4]);trim=0xf8e4c2;wood=0x60412f;roof=pick([0xa55337,0x965037,0xab5b45]);garage=wood;door=pick([0x31676f,0x86402a,0x465947])}
 if(modern){wall=pick([0xece9dc,0xdedcd0,0x90948b]);trim=0x373a37;wood=0xa86638;garage=wood;roof=0x3f4442;door=0x785037}
 const paving=pick([0xc6b8a7,0xc5bcab,0xbab0a4,0xc6bfb1]),iron=0x3a3735,glass=0x445a61,lamp=0xffd78c
 const T=K.T
 // Narrow lots use the same plan, compressed only across their frontage.
 const sx=Math.min(1,w/13),width=w/sx,S=Math.sin(angle),C=Math.cos(angle)
 const {face,finish}=houseMesh(K,x,y,z,sx,flip,C,S)
 const land=random('land-'+seed),detail=random('design-'+seed)
 const choose=items=>items[Math.floor(detail()*items.length)]
 const locate=(a,c)=>[x+a*sx*flip*C+c*S,z+c*C-a*sx*flip*S]
 function top(a,b,c,d,h,m){face(m,[a,h,d],[b,h,d],[b,h,c],[a,h,c])}
 function front(a,b,h,H,d,m){face(m,[a,h,d],[b,h,d],[b,H,d],[a,H,d])}
 function box(X,Y,Z,W,H,D,m,base=false){
  const a=X-W/2,b=X+W/2,c=Z-D/2,d=Z+D/2,h=Y-H/2,t=Y+H/2
  front(a,b,h,t,d,m);front(b,a,h,t,c,m)
  face(m,[b,h,d],[b,h,c],[b,t,c],[b,t,d])
  face(m,[a,h,c],[a,h,d],[a,t,d],[a,t,c])
  top(a,b,c,d,t,m)
  if(base)top(b,a,c,d,h,m)
 }
 function stick(a,b,r,m,n=5,r2=r){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),axis=B.clone().sub(A).normalize()
  const p=new T.Vector3(Math.abs(axis.x)<.9?1:0,0,Math.abs(axis.x)<.9?0:1)
  const u=p.cross(axis).normalize(),v=axis.clone().cross(u),P=[],Q=[]
  for(let i=0;i<n;i++){
   const t=i*2*PI/n,s=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t))
   P.push(A.clone().addScaledVector(s,r).toArray());Q.push(B.clone().addScaledVector(s,r2).toArray())
  }
  for(let i=0;i<n;i++){const j=(i+1)%n;face(m,P[i],P[j],Q[j],Q[i])}
  face(m,...Q)
 }
 function blob(X,Y,Z,W,H,D,m,n=6){
  const U=[X+W*(rnd()-.5)*.3,Y+H,Z+D*.1],B=[X,Y-H,Z],p=[]
  const phase=rnd()*3
  for(let j=0;j<n;j++){
   const a=phase+j*2*PI/n
   p.push([X+Math.cos(a)*W,Y+H*(rnd()-.5)*.35,Z-Math.sin(a)*D])
  }
  for(let j=0;j<n;j++){let k=(j+1)%n;face(m,U,p[j],p[k]);face(tint(m,.83),B,p[k],p[j])}
 }
 // Garden and lot
 const depth=24,half=width/2,houseW=Math.min(width-2.24,18.2+rnd()*2.6)
 const L=-houseW/2,R=houseW/2,gw=Math.min(6.4,houseW*.435),M=L+gw
 const G=(L+M)/2,A=(M+R)/2,MW=R-M,B=-17.7-rnd()*1.5,F=-7.95-rnd()*1.8,D=F+1.15+rnd()*.98
 const slab=split?.64:craft?.42:.17+rnd()*.15,H=3+slab+(split?2.72:0),GH=2.92+(craft?.16:0)
 const entry=M+Math.min(1.66,MW*.205),treeX=R-.98-rnd()*1.57
 const dry=rnd()<.26,grass=dry?0xae946e:pick([0x889348,0x829549,0x799049,0x74913f,0x899a47]),soil=pick([0x75543d,0x845f45,0x816344])
 const shrub=pick([0x547235,0x667f43,0x48683c,0x6a8333]),leaf=pick([0x799137,0x758d41,0x4b6f40,0x577537,0x547b49])
 const accents=pick([[0xefaa3a,0xe97428],[0xe4adcc,0xbc659b],[0xebdfc1,0xce6578],[0xa487d6,0xb49eca]])
 // Stagger the eaves, trims and small garden details without moving lot footprints.
 const broad=ranch&&detail()>.40,vertical=(modern||ranch&&detail()>.53),solar=detail()<.34
 const stucco=spanish||modern||ranch&&detail()<.38
 const tile=spanish?fin.tile:modern?fin.panels:fin.shingle
 const siding=skin(wall,stucco?fin.stucco:vertical?fin.cedar:fin.siding)
 const timber=skin(wood,fin.wood),blocks=skin(stone,fin.stone)
 const trimShadow=tint(trim,.66),glassDark=0x314748
 const soilMap=skin(soil,fin.gravel),turf=skin(grass,dry?fin.gravel:fin.grass)
 const driveway=skin(paving,fin.pavement)
 // The shoulder sits at grade. Distant side walls are hidden by the fences.
 front(-half+.015,half-.015,-.575,.015,0,tint(grass,.76))
 for(let k=0;k<4;k++)top(-half+.015,half-.015,-6*(k+1),-6*k,.015,turf)
 for(let k of [-1,1]){
  let u=(half-.015)*k
  face(tint(grass,.74),[u,-.58,k>0?0:-depth],[u,-.58,k>0?-depth:0],[u,.015,k>0?-depth:0],[u,.015,k>0?0:-depth])
 }

 top(L-.54,R+.52,B-.7,F+.89,.021,soilMap)
 const edge=G+gw*.46,low=G-gw*.46
 top(low,edge,D-.12,0,.032,tint(paving,.7))
 const pieces=modern?5:3
 for(let i=0;i<pieces;i++)for(let j=0;j<2;j++){
  let x=low+(edge-low)*j/2
  top(x+.012,x+(edge-low)/2-.012,D*i/pieces+D/pieces+.013,D*i/pieces-.013,.037,driveway)
 }
 const turn=F+2.67
 top(edge-.1,entry+.65,turn-.55,turn+.55,.042,driveway)
 top(entry-.65,entry+.65,F,turn-.54,.041,driveway)
 for(let i=0;i<3;i++)top(entry-.65,entry+.65,F+.68*i,F+.68*i+.018,.043,tint(paving,.71))
 // Stippled driveway edges, a recessed threshold and expansion joints.
 for(const u of [low,edge])top(u-.078,u+.078,D+.04,-.18,.043,modern?wood:blocks)
 top(low+.06,edge-.06,D,D+.57,.04,tint(driveway,.69))
 if(random('car-'+seed)()<.406&&D< -5.75){
  const offset=gw>=5.4?(detail()>.5?1.18:-1.18):0
  const [cx,cz]=locate(G+offset,D*.49)
  parkedCar(K,cx,y+.042,cz,angle+(detail()<.37?Math.PI:0),seed)
 }

 const n=Math.ceil(slab/.18)
 for(let i=0;i<n;i++){
  const h=slab*(n-i)/n,run=(craft?1.52:1.02)+.29*i
  box(entry,h/2,F+run/2,craft?2.98:2.29,h,run,blocks)
  box(entry,h+.015,F+run-.137,craft?3.04:2.36,.045,.316,paving)
 }
 // Side fences
 for(let a of [-1,1]){
  let X=(half-.18)*a,start=(a===1?F:D)+.73
  const fence=skin(pick([0x80543b,0x8c6044,0x946440]),fin.cedar)
  box(X,.8,(start-depth)/2,.095,1.6,depth+start,fence)
  box(X,1.6,(start-depth)/2,.15,.057,depth+start,tint(fence,.8))
  for(let i=0;i<7;i++)box(X,.86,start-(start+depth-.15)*i/6,.147,1.7,.16,tint(fence,.82))
  box(a*(R+half)/2,.82,start-.12,half-R-.18,1.62,.092,fence)
 }
 // Masonry and an attached garage with a projecting front
 box(A,H/2,(F+B)/2,MW,H,F-B,siding)
 box(G,GH/2,(D+B)/2,gw,GH,D-B,craft?skin(wood,fin.cedar):siding)
 box(A,slab*.49,F+.024,MW+.03,slab+.03,.091,blocks)
 // A dark reveal beneath the eaves and under the lintel gives depth in the unshadowed blocks.
 front(M,R,H-.24,H-.012,F+.019,tint(siding,.76))
 front(L,M,GH-.22,GH-.01,D+.024,tint(siding,.75))
 const gW=gw-.68,gH=2.3
 box(G,1.26,D+.03,gW+.23,2.53,.12,trim)
 front(G-gW/2-.04,G+gW/2+.04,.04,gH+.15,D+.096,iron)
 const bays=craft||split||spanish&&detail()>.5?2:1
 for(let j=0;j<bays;j++){
  let w=gW/bays-.05,u=G-gW/2+(j+.5)*gW/bays
  front(u-w/2,u+w/2,.04,gH+.093,D+.103,skin(garage,modern||spanish?fin.cedar:fin.wood))
  for(let k=0;k<5;k++){
   const v=.064+k*.46
   front(u-w/2,u+w/2,v,v+.022,D+.108,tint(garage,.72))
   if(k===4||(!modern&&!spanish)){
    const count=bays===1?6:3
    for(let l=0;l<count;l++){
     let a=u-w/2+l*w/count+.047,b=a+w/count-.094
     front(a,b,v+.067,v+.397,D+.112,tint(garage,.81))
     front(a+.033,b-.033,v+.1,v+.367,D+.116,k===4?skin(0x597589,fin.window):skin(garage,fin.wood))
    }
   }
  }
  if(j>0)box(G,1.23,D+.108,.106,2.43,.073,trim)
  if(craft||spanish){
   for(const dx of [-1,1]){
    box(u+dx*.105,1.01,D+.143,.037,.255,.038,iron)
    for(let h of [.44,1.64])front(u+dx*(w*.5-.36),u+dx*(w*.5-.045),h,h+.062,D+.14,iron)
   }
  }
 }
 if(modern||spanish){
  for(let i=0;i<14;i++){
   let u=G-gW/2+.14+i*(gW-.28)/13
   front(u,u+.02,.04,1.91,D+.12,tint(garage,.63))
  }
 }
 function lantern(u,v,t){
  box(u,v,t+.09,.134,.335,.17,iron)
  box(u,v+.006,t+.13,.142,.21,.138,lamp)
  box(u,v+.181,t+.123,.20,.042,.21,iron,true)
 }
 for(let i of [-1,1])lantern(G+i*(gw/2-.11),1.96,D+.03)
 // Corner boards, pilasters and a stone plinth below the window sills.
 for(let i of [M+.058,R-.058])box(i,H/2,F+.05,.112,H,.103,trim)
 if(modern||vertical){
  front(M+.12,entry+1.04,slab,H-.23,F+.025,skin(wood,fin.slat))
 }else if(craft||split||broad){
  const frieze=slab+.52
  front(entry+1.18,R-.061,slab,frieze,F+.042,blocks)
  box((entry+1.18+R)/2,frieze,F+.083,R-entry-1.18,.078,.155,tint(stone,1.14))
 }
 for(let [u,v,t] of [[L+.085,D,GH],[R-.134,F,H]]){
  box(u,t*.5,v+.106,.092,t-.015,.108,trimShadow)
  box(u,.127,v+.215,.116,.159,.282,trimShadow)
 }
 // Door and sidelights
 const t=F+.088,freeze=slab+2.22
 box(entry,slab+1.119,t,1.32,2.242,.17,trim)
 front(entry-.565,entry+.565,slab,freeze-.064,t+.091,skin(door,fin.wood))
 front(entry-.44,entry+.44,slab+.368,slab+1.17,t+.093,tint(door,.79))
 front(entry-.4,entry+.4,slab+.411,slab+1.126,t+.095,door)
 front(entry-.423,entry+.423,slab+1.319,slab+1.979,t+.096,skin(0x8ca2a7,fin.window))
 for(let j of [-1,1])front(entry+.135*j-.02,entry+.135*j+.02,slab+1.309,slab+1.991,t+.098,door)
 box(entry+.447,slab+1.008,t+.138,.064,.129,.102,0xdaa954,true)
 lantern(entry-.81,slab+1.71,F+.076)
 function windowAt(a,width,v,height,panes,shutters=false){
  const u=a-width/2,b=a+width/2,lit=detail()<.25
  const shade=lit?skin(0xffcf87,fin.warm):skin(choose([0x77979f,0x718389,0x8298a1]),fin.window)
  box(a,v+height/2,F+.067,width+.147,height+.135,.137,trim,true)
  front(u,b,v,v+height,F+.142,iron)
  for(let i=0;i<panes;i++){
   let s=u+width*i/panes+.027,e=u+width*(i+1)/panes-.027
   front(s,e,v+.033,v+height-.033,F+.151,shade)
   // Linen curtains and the shadow of the casing.
   front(s,e,v+height-.15,v+height-.034,F+.16,tint(shade,.68))
   if(lit||i===0||i===panes-1){
    let c=i===0?s:e,dir=i===0?1:-1,drapery=lit?0xd79758:0xb4b9a9
    let a=[c,v+.046,F+.159],b=[c+dir*.072,v+.046,F+.159],d=[c+dir*.177,v+height-.153,F+.159],f=[c,v+height-.153,F+.159]
    if(dir>0)face(drapery,a,b,d,f)
    else face(drapery,b,a,f,d)
   }
   if(!modern&&i)box(s-.027,v+height/2,F+.16,.051,height,.049,trim)
  }
  if(!modern)box(a,v+height*.68,F+.172,width,.057,.061,trim)
  box(a,v-.062,F+.109,width+.23,.084,.217,trim,true)
  if(shutters)for(let i of [-1,1]){
   const center=a+i*(width/2+.266)
   box(center,v+height/2,F+.085,.341,height+.092,.124,wood)
   front(center-.138,center+.138,v+.035,v+height-.035,F+.154,skin(wood,fin.panels))
  }
 }
 const leftWindow=entry+1.56,avail=R-leftWindow-.65
 if(avail>5.1&&!modern){
  const wid=(avail-.7)*.5
  windowAt(leftWindow+wid*.5,wid,slab+.79,1.44,2)
  windowAt(R-.65-wid*.5,wid,slab+.79,1.44,2)
 }else windowAt(leftWindow+avail*.5,avail,slab+(modern?.36:.81),modern?1.97:1.47,Math.max(2,Math.round(avail/.97)),ranch||craft)
 if(split){
  box(A,slab+2.71,F+.087,MW+.06,.133,.197,trim)
  for(let i=0;i<2;i++)windowAt(A+(i-.5)*MW*.5,Math.min(2.6,MW*.33),slab+3.54,1.41,2)
 }
 for(let i=0;i<3;i++){
  const p=F-2.11-i*2.93
  box(R+.032,slab+1.54,p,.084,1.37,1.67,trim)
  box(R+.081,slab+1.54,p,.025,1.21,1.46,skin(0x72878e,fin.window))
  box(L-.032,1.67,p,.084,1.08,1.29,trim)
  box(L-.081,1.67,p,.025,.975,1.17,skin(0x72878e,fin.window))
 }
 // Most lots have a deep front eave with a return over the garage.
 // A second low gable, occasional shed or solar array breaks the skyline.
 function cover(a,b,back,f,h,rise,kind,fill,pv=false){
  const depth=f-back,span=b-a,mid=(a+b)/2,deck=(back+f)/2
  box(mid,h-.007,deck,span,.146,depth,trim,true)
  const low=h+.07,high=low+rise
  const LF=[a,low,f],RF=[b,low,f],LB=[a,low,back],RB=[b,low,back],shingle=skin(roof,tile)
  if(kind==='flat'){
   box(mid,h+.123,deck,span+.065,.148,depth+.079,roof)
   box(mid,h-.047,f+.034,span-.04,.064,.077,timber)
   return
  }
  if(kind==='gable'){
   const topF=[mid,high,f],topB=[mid,high,back]
   face(fill,LF,RF,topF);face(fill,RB,LB,topB)
   face(shingle,LF,topF,topB,LB);face(tint(shingle,.94),topF,RF,RB,topB)
   for(let s of [a,b]){
    const l=Math.min(s,mid),r=Math.max(s,mid),u=l===mid?high:low,v=r===mid?high:low
    face(trim,[l,u-.122,f+.026],[r,v-.122,f+.026],[r,v+.06,f+.026],[l,u+.06,f+.026])
    if(craft){
     const w=mid+(s-mid)*.72
     stick([w,low-.008,f+.05],[w+(mid-w)*.5,low+rise*.606,f+.05],.065,trim,4)
    }
   }
   if(rise>.78){
    const w=Math.min(span*.26,1.17)
    front(mid-w/2,mid+w/2,low+.15,low+.42,f+.021,trim)
    for(let j=0;j<3;j++)front(mid-w*.432,mid+w*.432,low+.193+j*.067,low+.232+j*.067,f+.027,tint(wood,.74))
   }
   stick(topF,topB,.069,roof)
   return
  }
  if(kind==='shed'){
   const left=[a,high,f],right=[b,high,f],rad=rise-.19
   face(shingle,left,right,RB,LB)
   face(siding,RF,RB,right);face(siding,LB,LF,left)
   front(a,b,low,high,f,skin(wood,fin.cedar))
   const panes=Math.ceil(span/1.39)
   for(let i=0;i<panes;i++){
    let begin=a+i*span/panes+.077
    front(begin,begin+span/panes-.161,low+.093,low+rad,f+.04,glassDark)
   }
   box(mid,high-.05,f+.01,span+.104,.148,.175,trim)
   return
  }
  const inset=kind==='ridge'?depth*.48:Math.min(depth*.42,span*.36)
  const gap=kind==='ridge'?0:inset,t=f-inset,u=back+inset,l=a+gap,r=b-gap
  const A=[l,high,t],D=[r,high,t],B=[l,high,u],C=[r,high,u]
  face(shingle,LF,RF,D,A);face(tint(shingle,.96),RF,RB,C,D)
  face(shingle,RB,LB,B,C);face(tint(shingle,.94),LB,LF,A,B)
  face(shingle,A,D,C,B)
  if(gap)for(let [i,j] of [[LF,A],[RF,D],[RB,C],[LB,B]])stick(i,j,.057,roof,4)
  else stick(A,D,.078,roof,5)
  if(pv&&span>6.1){
   const panels=Math.max(3,Math.floor((span-1.31-gap*1.2)/1.036))
   const p=(x,y)=>[x,low+rise*y+.047,f-inset*y]
   for(let i=0;i<panels;i++)for(let j=0;j<2;j++){
    const x=mid+1.036*(i-panels/2),v=.089+j*.267
    face(0x959c9e,p(x,v),p(x+1.026,v),p(x+1.026,v+.265),p(x,v+.265))
    const q=(x,y)=>[x,low+rise*y+.061,f-inset*y]
    face(skin(0x304051,fin.panels),q(x+.033,v+.012),q(x+.993,v+.012),q(x+.993,v+.253),q(x+.033,v+.253))
   }
  }
 }
 const silhouette=modern?(detail()<.67?'shed':'flat'):craft?'gable':broad?'ridge':'hip'
 const eaves=modern?1.14:broad?.99:.66
 cover(M-.41,R+.56,B-.46,F+eaves,H,modern?.82:spanish?.94:ranch?1.075:1.41,silhouette,siding,solar)
 cover(L-.47,M+.14,B-.31,D+.47,GH,craft?1.55:1.03,modern?'flat':craft||split||detail()<.3?'gable':'hip',craft?skin(wall,fin.cedar):siding)
 if(!modern&&rnd()<.83){
  const chimney=spanish?siding:pick([skin(0xad7860,fin.brick),skin(0xb38a71,fin.brick),blocks]),u=R-1.35,v=F-3.5
  box(u,H+.85,v,.77,2.15,.77,chimney)
  box(u,H+1.89,v,.9,.13,.9,trim)
  box(u,H+2.067,v,.62,.23,.56,iron)
  box(u,H+2.21,v,.83,.08,.77,roof)
 }
 if(spanish||craft||broad){
  const n=Math.ceil(MW/.81)
  for(let j=0;j<n;j++)box(M+(j+.5)*MW/n,H-.15,F+eaves*.64,.114,.15,eaves*.98,wood,true)
 }
 // Small portico with Craftsman plinths or Mediterranean columns.
 const span=craft?1.5:1.15,post=F+(craft?1.34:.79),eave=slab+2.55
 cover(entry-span,entry+span,F-.06,post+.28,eave,craft?.874:.57,craft||split?'gable':modern||ranch?'flat':'hip',wood)
 for(let s of [-1,1]){
  const u=entry+(span-.19)*s
  if(spanish)stick([u,slab,post],[u,eave,post],.148,wall,9,.111)
  else box(u,(slab+eave)/2,post,.147,eave-slab,.147,craft?trim:wood)
  if(craft||spanish||split){
   box(u,slab+.377,post,.367,.748,.353,blocks)
   box(u,slab+.769,post,.41,.068,.4,trim)
  }
  box(u,eave-.108,post,.259,.146,.263,trim)
  if(craft){
   stick([u,eave-.49,post],[u-s*.5,eave-.064,post],.06,trim,4)
   stick([u,eave-.49,post],[u,eave-.064,post-.5],.06,trim,4)
  }
 }
 if(spanish){
  // Limewashed arch over the front door with a sandstone keystone.
  const shell=a=>[entry+.864*Math.cos(a),eave-.57+.482*Math.sin(a),post+.088]
  for(let j=0;j<12;j++){
   const p=shell(j*PI/12),q=shell((j+1)*PI/12)
   face(wall,q,p,[p[0],eave,p[2]],[q[0],eave,q[2]])
   stick(p,q,.046,trim,4)
  }
  box(entry,eave-.108,post+.117,.148,.233,.134,stone)
 }
 if(broad||split&&detail()<.48){
  // An open cedar sunshade, distinct from the entry porch.
  const tip=F+1.24,frame=slab+2.58
  box(leftWindow+avail/2,frame,tip,avail+.3,.124,.155,wood,true)
  for(const u of [leftWindow-.06,R-.62]){
   box(u,frame/2,tip,.114,frame,.114,wood)
   box(u,.24,tip,.31,.48,.31,blocks)
  }
  for(let j=0;j<=Math.floor(avail/.44);j++)box(leftWindow+j*.44,frame+.094,F+.737,.082,.15,1.47,timber,true)
 }
 if(split&&detail()<.48){
  const v=slab+3.35
  box(A,v-.11,F+.353,MW-.49,.177,.714,trim,true)
  box(A,v+.67,F+.69,MW-.45,.052,.063,iron)
  const n=Math.ceil(MW/.28)
  for(let i=0;i<=n;i++)front(M+.23+(MW-.46)*i/n,M+.267+(MW-.46)*i/n,v-.13,v+.66,F+.72,iron)
 }
 // Sculpted garden masses and a textured canopy in the front yard.
 function tree(u,v,scale,tone=leaf){
  const h=scale*(2.42+.6*rnd()),trunk=pick([0x63503b,0x5e503e,0x524338])
  const p=[u+.14*scale,h*.75,v-.16]
  stick([u,.02,v],p,.153*scale,trunk,7,.109*scale)
  for(let j=0;j<4;j++){
   const theta=(j+rnd()*.16)*PI/2,dx=Math.cos(theta)*scale,dz=Math.sin(theta)*scale
   const q=[u+dx,h+.84*scale*rnd(),v+dz]
   stick(p,q,.088*scale,trunk,5,.042*scale)
   for(let k=0;k<3;k++){
    const radius=scale*(1.13+.52*rnd()),alt=h+(.81+k*.549)*scale
    blob(u+dx+(rnd()-.5)*scale,alt,v+dz+(rnd()-.5)*scale,radius,radius*(.67+rnd()*.43),radius*.98,tint(tone,.78+rnd()*.29),7)
   }
  }
  blob(u,h+scale*2.42,v,1.76*scale,1.33*scale,1.54*scale,tint(tone,1.04),7)
 }
 function bush(u,v,r,h,m){
  blob(u,h*.51,v,r,h*.69,.83*r,m)
  blob(u+r*.24,h*.749,v-.015,r*.69,h*.45,r*.64,tint(m,1.155),5)
 }
 function bed(u,v,W,d,total){
  top(u-W/2,u+W/2,v-d/2,v+d/2,.027,soilMap)
  for(let i=0;i<total;i++){
   let a=u-W/2+W*(i+.5)/total,h=.285+.25*rnd(),b=v+(rnd()-.5)*d*.5
   bush(a,b,.32,h,shrub)
   for(let j=0;j<2;j++)blob(a+(rnd()-.5)*.37,h+.015,b+rnd()*.23,.11,.095,.13,pick(accents),4)
  }
 }
 if(avail>1.32)bed(leftWindow+avail/2,F+.649,avail+.47,1.1,Math.min(9,Math.ceil(avail/.86)))
 const tz=-3.52-land()*1.27
 const size=Math.max(.78,Math.min(1.11+land()*.32,(half-treeX+.25)/2.29))
 const [tx,tzWorld]=locate(treeX,tz)
 streetTree(K,tx,y+.019,tzWorld,size*(6.3+land()*1.39),seed+'-front')
 // Mulch under the tree and a softly scalloped, stone-edged planting island.
 function oval(a,b,w,d,h,m,n=15){
  const ring=[]
  for(let i=0;i<n;i++){
   let t=i*2*PI/n
   ring.push([a+Math.cos(t)*w,h,b-Math.sin(t)*d])
  }
  face(m,...ring)
 }
 oval(treeX,tz,1.47,1.31,.026,tint(turf,.79))
 oval(treeX,tz,1.12,.92,.029,soilMap)
 function agave(u,v,r,h){
  const colors=modern||dry?[0x63897c,0x77957e,0x426c62]:[0x6b8c36,0x87a548,0x687b37]
  for(let k=0;k<11;k++){
   const t=k*2.41,dx=Math.cos(t),dz=Math.sin(t),span=r*(.28+.072*k)
   const tip=[u+dx*span,h*(1.04-.053*k),v+dz*span],lo=[u,.03,v]
   const l=[u+dx*span*.43-dz*.073,tip[1]*.48,v+dz*span*.43+dx*.073],w=[u+dx*span*.43+dz*.073,tip[1]*.48,v+dz*span*.43-dx*.073]
   face(colors[k%3],lo,l,tip,w);face(tint(colors[k%3],.83),lo,w,tip,l)
  }
 }
 const plantCount=dry?7:4
 for(let i=0;i<plantCount;i++){
  const f=i/(plantCount-1),u=entry+1.16+(R-entry-1.56)*f,v=-1.86-.54*Math.sin(f*3.4)
  agave(u,v,.232+land()*.248,.348+land()*.422)
 }
 if(width>17.2||rnd()>.54){
  for(let i=0;i<(modern?3:2);i++){
   let pos=-half+.61
   if(pos+.37>low)pos=R+.58
   const v=F*.67-.14-i*1.42
   blob(pos,1.41,v,.411,1.47,.4,0x385935,7)
   blob(pos,2.41,v,.344,1.173,.33,0x4d6b36,7)
  }
 }
 if(dry||rnd()<.49)bed((entry+treeX)/2,-1.13,Math.max(1.73,treeX-entry+.8),.86,5)
 else for(let j=0;j<4;j++)bush(R-.68*j,-1.14,.47,.76,shrub)
 for(let i=0;i<6;i++){
  const t=rnd()*2*PI
  blob(treeX+Math.sin(t)*.68,.126,tz+Math.cos(t)*.69,.23,.203,.23,pick([stone,shrub,grass]))
 }
 for(let j=0;j<3;j++)bush(R+.512,F+.035+j*.75,.48,.93+rnd()*.75,shrub)
 if(modern||dry||land()<.27){
  const min=entry+1.03,W=R-min+.41
  const tone=modern?skin(0xaca69a,fin.stucco):blocks
  // Low retaining wall and broad coping below the terraced bed.
  const h=.24+land()*.24
  box(min+W/2,h/2,-.53,W,h,.19,tone)
  box(min+W/2,h,-.53,W+.08,.062,.239,tint(stone,1.086))
  for(const k of [min,min+W])box(k,h/2,-1.02,.151,h,.971,tone)
 }else if(craft||land()<.42){
  const n=Math.max(3,Math.ceil((R-entry)/2.46))
  for(let i=0;i<=n;i++){
   const u=entry+.818+(R-entry-.28)*i/n
   box(u,.434,-.45,.137,.868,.128,wood)
   box(u,.865,-.45,.174,.069,.17,tint(wood,1.22))
  }
  for(let h of [.276,.666])box((entry+R+1.36)/2,h,-.45,R-entry-.28,.131,.066,timber)
 }
 if(rnd()>.28)tree((rnd()-.5)*houseW,-21.35,1.18+rnd()*.61)
 // Mailbox with folded metal hood, outgoing flag and birch support.
 const mx=edge+.488,mz=-.666,mail=pick([0x46545b,0xc3c2b6,0x60483a,0x544943,0x56726b])
 if(modern||spanish||land()<.23){
  box(mx,.563,mz-.13,.562,1.104,.641,spanish?skin(0xbc8161,fin.brick):blocks)
  box(mx,1.128,mz-.13,.659,.078,.698,stone)
 }else box(mx,.594,mz-.13,.132,1.18,.135,wood)
 box(mx,1.073,mz,.167,.098,.656,wood,true)
 box(mx,1.211,mz,.273,.204,.48,mail,true)
 stick([mx,1.294,mz-.24],[mx,1.294,mz+.24],.136,mail,10)
 box(mx,1.254,mz+.247,.254,.226,.022,tint(mail,.865))
 box(mx,1.345,mz+.274,.075,.032,.046,iron)
 box(mx+.152,1.35,mz+.052,.021,.241,.027,0xb6382f)
 box(mx+.152,1.448,mz+.103,.024,.074,.121,0xca4331)
 finish()
 return {minX:L*sx,maxX:R*sx,minZ:B,maxZ:D}
}
