import {H,nodes,line,total,nearest,along,sideRoads,end,junctions,length,closestLink,circle,tennis} from './trail.js'
import {buildHome} from './homes.js'
import {streetTree} from './streettrees.js'
import {asphaltMap,pavementDetails,ridge} from './roadscape.js'
import {buildCourt} from './tiburon.js'

// Each entry is an individual lot, in walking order. Signed station gives
// the side of the road. The open gaps on Rosemont are intentional.
export const lots=[
 [14,0,20],[-20,2,17],[51,0,19],[-80,0,17],[106,1,20],[-112,2,21],[133,0,22],[-142,4,20],[155,3,15],
 [197,4,20],[233,3,24],[269,2,23],[297,1,18],[-311,4,22],[323,0,19],[-344,0,22],
 [347,3,20],[372,0,21],[-377,2,22],[396,1,21],[436,4,22],[-458,4,13],[-509,2,15],[500,0,20],
 [-532,3,21],[551,2,21],[-568,4,21],[-602,0,21],[611,0,20],[-632,1,22],[649,2,21],[-662,0,23],
 [683,0,20],[-691,4,21],[714,3,21],[-721,2,21],[-768,4,16],[765,0,23],[802,2,24],[-802,3,26],
 [837,1,18],[-834,0,18]
]
let seed=19345
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(a.length*rng())]
const stamp=(K,label)=>{
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128
 const c=canvas.getContext('2d')
 c.fillStyle='#174d44';c.fillRect(0,0,768,128)
 c.strokeStyle='#e5eacb';c.lineWidth=5;c.strokeRect(6,6,756,116)
 c.font='bold 82px Arial';c.fillStyle='#fffde9';c.textAlign='center';c.fillText(label,384,92,710)
 const map=new K.T.CanvasTexture(canvas);map.colorSpace=K.T.SRGBColorSpace;map.anisotropy=4
 return new K.T.MeshBasicMaterial({map})
}
function sign(K,d,side,label){
 const p=along(d,side*4.96),q=along(d-6),tilt=Math.atan2(q.x-p.x,q.z-p.z)
 K.cyl(p.x,H+1.45,p.z,.044,.07,2.91,0x667471,9)
 K.box(p.x,H+2.48,p.z,2.92,.52,.08,0x15463e,tilt)
 const m=stamp(K,label)
 for(let i of [-1,1])K.mesh(new K.T.PlaneGeometry(2.89,.49),m,p.x+Math.sin(tilt)*i*.044,H+2.48,p.z+Math.cos(tilt)*i*.044).rotation.y=tilt+(i>0?0:Math.PI)
}
function clear(x,z,r){
 const q=closestLink(x,z)
 return q.gap>q.segment.half+r&&Math.hypot(x-tennis.x,z-tennis.z)>28+r&&Math.hypot(x-circle.x,z-circle.z)>10+r&&!(Math.abs(x-5)<16+r&&z< -8&&z> -26)
}
function tree(K,x,z,h,dry=false){
 if(!clear(x,z,2.4))return
 streetTree(K,x,H-.09,z,h,Math.round(x*899+z*103))
}
function roadside(K,p,scale=1){
 const {cyl,box}=K
 cyl(p.x,H+.34,p.z,.118,.148,.68,0xfbb441,10)
 cyl(p.x,H+.68,p.z,.09,.175,.14,0xf6a537,10)
 cyl(p.x,H+.56,p.z,.176,.176,.063,0xffd867,10)
 box(p.x,H+.35,p.z,.44,.15,.15,0xffce41)
}
export function buildStreet(K){
 const {box,cyl,mesh,T}=K
 const lawn=0x928855
 const slab=(a,b,c,d)=>box((a+b)/2,H-.21,(c+d)/2,b-a,.30,d-c,lawn)
 slab(-405,300,-615,-20);slab(-405,300,21,145);slab(-405,-16,-20,21);slab(20,300,-20,21)
 // The driveway continues beyond the moving iron gate.
 box(12.23,H-.074,23.13,4.77,.15,5.56,0xcec4b1)
 for(let x of [9.86,14.6])box(x,H+.01,22.08,.127,.105,2.85,0xc5ad8b)
 const road=asphaltMap(T,rng)
 function strip(a,b,i,main=true){
  const w=main?4.15:3.64,len=length(a,b),u=(b.x-a.x)/len,v=(b.z-a.z)/len
  const p=mesh(new T.PlaneGeometry(w*2,len+1.05),road,(a.x+b.x)/2,H+.014+i*.00005-(main?0:.006),(a.z+b.z)/2)
  const uv=p.geometry.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,uv.getX(j)*.92,uv.getY(j)*len/9.25)
  p.rotation.order='YXZ';p.rotation.x=-Math.PI/2;p.rotation.y=Math.atan2(u,v)
  if(!main)return
  for(let side of [-1,1]){
   const x=(a.x+b.x)/2-v*4.34*side,z=(a.z+b.z)/2+u*4.34*side
   if(i===0&&side<0)continue
   let gapA=junctions.some(j=>j[0]===i&&j[2]===side)?5:0
   let gapB=i===line.length-1?9.16:junctions.some(j=>j[0]===i+1&&j[2]===side)?5:0
   if(len-gapA-gapB<1)continue
   const shift=(gapA-gapB)*.5
   box(x+u*shift,H-.02,z+v*shift,.48,.107,len-gapA-gapB+.21,0xc9c2ae,Math.atan2(u,v))
  }
 }
 const disc=(p,r,y=0)=>cyl(p.x,H-.06+y,p.z,r,r,.144,0x5b5a5c,36)
 line.forEach((l,i)=>{strip(l.a,l.b,i);disc(l.a,4.14,.00004*i)})
 sideRoads.forEach(([a,b],i)=>{strip(a,b,i,false);disc(b,4,-.003);disc(a,5.1,.006)})
 pavementDetails(K,road)
 for(const [i,l,s] of junctions){
  if(i===0)continue
  sign(K,nodes[i].d-6.8,s,l)
 }
 sign(K,6,-1,'Montecito Crescent')
 sign(K,total-31,1,'Tiburon Ct')
 for(const d of [59,129,210,370,472,560,690,812])roadside(K,along(d,4.92))
 // A stand of trees fills the corner across from the driveway.
 for(let [x,z,h] of [[13,42,7],[9,40,6],[6,48,12],[11.3,50,9],[4,55,8],[0,60,10],[-6,66,9],[-12,71,10]]){
   tree(K,x,z,h)
 }
 for(let n=0;n<5;n++){
   let mound=mesh(new T.IcosahedronGeometry(1,1),[0x98ae66,0xa7a961,0x778e4f][n%3],10-n*10,H-2.8,57+n*4)
   mound.scale.set(15,9+n,12)
 }
 // Secondary lanes, oaks and the wider foothills.
 sideRoads.forEach(([a,b],i)=>{
  const az=Math.atan2(b.x-a.x,b.z-a.z)
  for(let j=0;j<5;j++)tree(K,b.x+Math.sin(az+1.34*(j-2))*6,b.z+Math.cos(az+1.34*(j-2))*6,4+rng()*7)
 })
 for(let i=0;i<58;i++){
  const p=along(i/57*total,(i%2?1:-1)*(55+19*rng()))
  if(nearest(p.x,p.z).gap<44||Math.hypot(p.x,p.z)<49||length(p,end)<50)continue
  const w=28+rng()*17,h=8+12*rng(),d=28+rng()*14
  if(clear(p.x,p.z,Math.max(w,d)))ridge(K,p.x,p.z,w,h,d,i)
 }
 for(let i=0;i<5;i++){
   const p=along(total+64-i*12,-29-14*i)
   ridge(K,p.x,p.z,42,16+i*2,45,i+101)
 }
}
export function streetBlock(K,from,to){
 if(to>=total)buildCourt(K)
 seed=Math.round(19345+from*17431)
 // Move just the lots on the inside of tight bends back from the curb.
 const setbacks={14:.5,233:.1,377:1,436:1.9,611:.1,649:.5,683:.3}
 for(let [signed,style,w] of lots){
  const d=Math.abs(signed)
  if(d<from||d>=to)continue
  const side=Math.sign(signed),{x,z,u,v}=along(d,side*(4.82+(setbacks[d]||0)))
  buildHome(K,{x,z,y:H,angle:Math.atan2(v*side,-u*side),w,style,seed:signed*13})
 }
 for(let side of [-1,1]){
  for(let d=from;d<to;d+=4+rng()*5){
   let gap=Math.min(...lots.filter(l=>Math.sign(l[0])===side).map(l=>Math.abs(Math.abs(l[0])-d)-.5*l[2]))
   for(let r of [gap>1.5?6.7+rng()*8:29,34+rng()*6]){
    const p=along(d,side*r)
    if(length(p,end)<34||nearest(p.x,p.z).gap<r-3||Math.hypot(p.x,p.z)<26||junctions.some(([idx,,s])=>s===side&&Math.abs(nodes[idx].d-d)<7))continue
    tree(K,p.x,p.z,(r>24?8:4.8)+rng()*(r>24?11:5),r>30)
   }
  }
 }
}
