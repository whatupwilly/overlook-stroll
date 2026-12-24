import {nodes,connections,galenDoor,galenHome,circle,end,lookout,tennis,along,nearest,length,buildLine,gate,doorYaw,courtPosition,onWalk,frontYard} from './trail.js'
const segments=new Map()
function link(a,b,cost=1){
 const weight=length(a,b)*cost
 for(const [p,q] of [[a,b],[b,a]]){
   if(!segments.has(p))segments.set(p,new Map())
   segments.get(p).set(q,weight)
 }
}
const edgeList=[]
function include(array,id){
 for(let i=1;i<array.length;i++){
   const a=array[i-1],b=array[i]
   link(a,b)
   edgeList.push({...buildLine([{...a},{...b}]).line[0],a,b,id})
 }
}
const atGate={x:12.23,z:20.51}
include([atGate,...nodes],'main')
for(let [name,chain] of Object.entries(connections))include(chain,name)
include([end,courtPosition(0,13.4),courtPosition(0,1.6)],'porch')
const lookoutAngle=Math.atan2(lookout.x-connections.ridge.at(-2).x,connections.ridge.at(-2).z-lookout.z)
export const destinations={
 finish:{point:end,title:'247 Tiburon Ct',icon:'house',yaw:doorYaw,pitch:-.018},
 ridge:{point:lookout,title:'Ridge overlook',icon:'peak',yaw:lookoutAngle,pitch:-.04},
 galen:{point:galenDoor,title:'Galen front door',icon:'door',yaw:Math.PI,pitch:-.075},
 tennis:{point:tennis,title:'Tennis courts',icon:'ball',yaw:.644,pitch:-.09},
 trail:{point:circle,title:'Galen trailhead',icon:'trail',yaw:Math.atan2(-5.4,7.8),pitch:-.074},
 gate:{point:atGate,title:'Driveway gate',icon:'gate',yaw:0,pitch:-.1}
}
export function directions(from,id,classic=false){
 const goal=destinations[id].point
 const {segment,d}=nearest(from.x,from.z,edgeList)
 const p={x:segment.a.x+segment.u*d,z:segment.a.z+segment.v*d}
 const costs=new Map([[segment.a,d],[segment.b,segment.len-d]]),prev=new Map()
 const pending=new Set(segments.keys())
 while(pending.size){
  let active,dist=Infinity
  for(const pt of pending){if(costs.get(pt)<dist){active=pt;dist=costs.get(pt)}}
  if(!active||active===goal)break
  pending.delete(active)
  for(const [next,weight] of segments.get(active)){
    const value=dist+weight
    if(value>=(costs.get(next)??Infinity))continue
    prev.set(next,active);costs.set(next,value)
  }
 }
 const chain=[]
 for(let n=goal;n;n=prev.get(n))chain.unshift(n)
 if(classic&&id==='finish'&&segment.id==='main')chain.splice(0,chain.length,segment.b,...nodes.slice(nodes.indexOf(segment.b)+1))
 const points=[from,p,...chain].map(({x,z})=>({x,z})).filter((v,i,arr)=>!i||length(v,arr[i-1])>.001)
 if(points.length===1)points.unshift({x:from.x,z:from.z-.001})
 const data=buildLine(points)
 return {...data,points,at:d=>along(d,0,data.line),target:id}
}
