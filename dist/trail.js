// Local game metres. A hand-shaped path through the five streets.
export const H=1.62, gate={x:12.23,z:20.60}
const shape=[
[0,0],[9,-5],[21,-10],[27,-11],[30,-14],[30,-26],[29,-44],[28,-68],[28,-105],[29,-141],[28,-148],[24,-151],
[2,-157],[-32,-166],[-72,-178],[-120,-194],[-150,-202],[-167,-205],[-197,-204],[-205,-204],[-208,-200],
[-206,-192],[-202,-181],[-200,-166],[-201,-157],[-208,-146],[-220,-132],[-244,-105],
[-266,-80],[-272,-73],[-278,-70],[-289,-69],[-306,-73],[-323,-79],[-345,-90],[-369,-105],
[-386,-122],[-402,-141],[-414,-162],[-427,-191],[-440,-224],[-450,-260]]
export const point=(E,S)=>({x:gate.x+E*.8-S*.6,z:27.65+S*.8+E*.6})
export const nodes=shape.map(([e,s])=>point(e,s))
export const sections=['Montecito Crescent','Hilltop Crescent','Rosemont Ct','Park Terrace Ct','Tiburon Ct']
export const length=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
export const mix=(a,b,t)=>a+(b-a)*t
export const blend=(p,q,t)=>({x:mix(p.x,q.x,t),z:mix(p.z,q.z,t)})
export function buildLine(points){
 let line=[],total=0
 for(let i=0;i<points.length-1;i++){
  const a=points[i],b=points[i+1],len=length(a,b),u=(b.x-a.x)/len,v=(b.z-a.z)/len
  line.push({a,b,len,u,v,along:total,index:i})
  a.d=total;total+=len
 }
 points.at(-1).d=total
 return {line,total}
}
export const {line,total}=buildLine(nodes)
export const anchors=[0,4,10,19,23].map(i=>nodes[i].d)
export const start=nodes[0],end=nodes.at(-1)
export function street(d){return sections[anchors.filter(a=>d>=a).length-1]||sections[0]}
export function along(d,side=0,lines=line){
 const l=lines.find(a=>d<a.along+a.len)||lines.at(-1),{u,v}=l
 return {x:l.a.x+(d-l.along)*u-v*side,z:l.a.z+(d-l.along)*v+u*side,u,v,yaw:Math.atan2(u,-v)}
}
export function nearest(x,z,lines=line){
 let min=Infinity,along=0,s=0,segment
 for(let l of lines){
  let dx=x-l.a.x,dz=z-l.a.z
  const p=Math.min(l.len,Math.max(0,dx*l.u+dz*l.v))
  const m=(dx-p*l.u)**2+(dz-p*l.v)**2
  if(m<min){min=m;along=l.along+p;s=dz*l.u-dx*l.v;segment=l}
 }
 return {d:along,gap:Math.sqrt(min),side:s,segment}
}
export const drive=[{x:12.23,z:20.6},start]
export function permitted(x,z){
 if(z>=20.38&&z<28&&Math.abs(x-12.23)<2.18)return true
 const road=nearest(x,z)
 return road.gap<=4.47||Math.hypot(x-end.x,z-end.z)<9.67||onWalk(x,z)||onExtension(x,z)
}
export const junctions=[
 [0,'Montecito Crescent',-1,-17,[-20,25]],
 [4,'Hilltop Crescent',1,0,[55,-8]],
 [6,'Galen Dr',-1,0,[0,-44]],
 [7,'Springside Rd',1,0,[60,-69]],
 [10,'Rosemont Ct',1,0,[39,-173]],
 [19,'Park Terrace Ct',1,0,[-227,-219]],
 [23,'Tiburon Ct',-1,0,[-167,-156]],
 [27,'Bria Ct',1,0,[-267,-124]]
]
export const sideRoads=junctions.filter(j=>j[0]!==6).map(([idx,name,sign,off,to])=>[nodes[idx],point(...to)])
// Local coordinates for the last house. The front façade is on z=0.
// The curved entrance meets the left side of the turnaround.
export const doorYaw=along(total).yaw-.61
export const setback=23.3
const c=Math.cos(doorYaw),s=Math.sin(doorYaw)
export function courtPosition(x,z){
 return {x:end.x+x*c-(z-setback)*s, z:end.z+x*s+(z-setback)*c}
}
export function frontYard(x,z){
 const a=x-end.x,b=z-end.z
 return {x:a*c+b*s,z:setback-a*s+b*c}
}
export const footway=z=>.46*Math.sin((z-4)*Math.PI/9.3)
export function onWalk(x,z){
 const p=frontYard(x,z)
 return p.z>1.06&&p.z<14.55&&Math.abs(p.x-footway(p.z))<(p.z<3.8?1.13:p.z>11.45?.89:1.01)
}
export function outsideHeight(x,z){
 if(Math.hypot(x-lookout.x,z-lookout.z)<4.45)return lookout.y+.042
 if(Math.hypot(x-circle.x,z-circle.z)<9.71)return H+.052
 const extra=closestLink(x,z)
 if(extra.gap<extra.segment.half+1){
  const id=extra.segment.id
  if(id==='ridge'||id==='galen')return floorAt(x,z,extra)+(id==='ridge'?.037:.016)
  return linkHeight(extra)+(id==='front'?0:.03)
 }
 if(Math.hypot(x-end.x,z-end.z)<24){
  const u=frontYard(x,z)
  if(u.z<14.6&&Math.abs(u.x)<1.65)return H+.021+Math.min(.55,Math.max(0,(4.32-u.z)*.46))
 }
 return H
}

// Galen bends round the upper side of the house. Tracks share vertices with
// the original streets at Hilltop and at the two Tiburon crossings.
const local=(x,z,y=H)=>({x,z,y})
const geo=(e,s,rise=0)=>({...point(e,s),y:H+rise})
export const galenHome=local(5,-24.68,2.88),galenDoor=local(5,-11.97,3.02)
export const circle=geo(-132,-33),fork=geo(-204,-32),tennis=geo(-244,6)
const split=geo(-244,-21),crest=geo(-312,-290,15)
export const lookout=geo(-387,-309,24)
export const connections={
 galen:[nodes[6],local(56,6.2),local(49,1.5,1.81),local(37,-8,2.33),local(24,-18.9,2.81),local(19,-22.5,2.88),local(14,-24.22,2.88),local(11,-24.68,2.88),galenHome,local(-6,-24.68,2.88),local(-11,-25.2,2.88),local(-16,-27.3,2.67),local(-20,-32,2.53),local(-23,-39,2.47),local(-26,-49,2.32),geo(-91,-44,.43),geo(-104,-43,.19),geo(-117,-38),circle],
 front:[galenHome,local(5,-20.62,2.88),local(5,-15,2.92),local(5,-13.5,2.92),local(5,-13.2,3.02),galenDoor],
 path:[circle,geo(-141,-36),geo(-148,-38),geo(-156,-39),geo(-169,-37),geo(-183,-34),geo(-197,-32),fork],
 north:[fork,geo(-199,-50),geo(-193,-77),geo(-190,-94),geo(-194,-106),geo(-204,-125),nodes[25]],
 west:[fork,geo(-216,-31),geo(-230,-27),split,geo(-256,-19),geo(-271,-23),geo(-291,-29),geo(-313,-35),geo(-334,-39),geo(-356,-43),geo(-387,-55),geo(-407,-69),geo(-419,-85),geo(-431,-110),geo(-434,-122),geo(-434,-141),geo(-429,-153),nodes[38]],
 courts:[fork,geo(-207,-16),geo(-209,-3),geo(-207,7),geo(-199,13),geo(-192,19),geo(-191,25),geo(-196,30),geo(-212,32),geo(-234,32),geo(-241,30),geo(-244,25),tennis,geo(-244,-13),split],
 ridge:[nodes[25],geo(-221,-151),geo(-234,-156),geo(-243,-164),geo(-254,-181),geo(-264,-197),geo(-269,-211),geo(-269,-226),geo(-267,-240,1.1),geo(-268,-255,3.9),geo(-270,-273,6.1),geo(-272,-285,8.2),geo(-278,-291,9.3),geo(-286,-294,11),geo(-298,-293,12.6),crest,geo(-328,-291,17),geo(-342,-297,18.7),geo(-354,-305,20.4),geo(-365,-308,21.9),geo(-374,-308,23.1),geo(-381,-308.54,24),lookout]
}
export const trackNames={galen:'Galen Drive',front:'Galen front walk',path:'Galen trailhead',west:'Secluded Valley',north:'Secluded Valley',courts:'Tennis courts',ridge:'Acalanes Ridge'}
export const tracks=Object.entries(connections).map(([id,points])=>{
 const width=({galen:7.96,front:1.52,path:2.94,courts:2.74,ridge:3.06})[id]||3.14
 const data=buildLine(points.map(p=>({...p})))
 for(let l of data.line){l.id=id;l.half=width/2}
 return {id,width,points,...data}
})
// Use the same two triangles at each bend for both rendering and footsteps.
export function roadEdges(t){
 const vertices=[]
 t.points.forEach((pt,i)=>{
   const a=t.line[Math.max(i-1,0)],b=t.line[Math.min(i,t.line.length-1)]
   const m=t.width*.5/(1+a.u*b.u+a.v*b.v)
   for(const k of [-1,1])vertices.push({
     x:pt.x-k*m*(a.v+b.v),y:pt.y??H,z:pt.z+k*m*(a.u+b.u)
   })
 })
 return vertices
}
const edges={galen:roadEdges(tracks[0]),ridge:roadEdges(tracks.at(-1))}
function floorAt(x,z,q){
 const list=edges[q.segment.id],start=q.segment.index*2
 for(let j=Math.max(0,start-2);j<=Math.min(list.length-3,start+3);j++){
   const a=list[j],b=list[j+1],c=list[j+2]
   const u=b.x-a.x,v=b.z-a.z,s=c.x-a.x,t=c.z-a.z
   const area=u*t-s*v
   const bWeight=((x-a.x)*t-(z-a.z)*s)/area
   const cWeight=((z-a.z)*u-(x-a.x)*v)/area
   if(bWeight>=-1e-6&&cWeight>=-1e-6&&bWeight+cWeight<=1.000001)
      return a.y+(b.y-a.y)*bWeight+(c.y-a.y)*cWeight
 }
 return linkHeight(q)
}
export const extraLines=tracks.flatMap(t=>t.line)
export const closestLink=(x,z)=>nearest(x,z,extraLines)
export function linkHeight(q){
 const l=q.segment;return mix(l.a.y??H,l.b.y??H,(q.d-l.along)/l.len)
}
function onExtension(x,z){
 if(Math.hypot(x-circle.x,z-circle.z)<9.1||Math.hypot(x-lookout.x,z-lookout.z)<3.74)return true
 if(z>=-20.9&&z< -11.58&&Math.abs(x-5)<.76)return true
 const q=closestLink(x,z)
 if(q.gap<=q.segment.half-.06)return true
 return q.segment.id==='front'&&Math.abs(z-galenHome.z)<=3.98&&Math.abs(x-5)<4.15
}
export const onFront=(x,z)=>z< -11.1&&z> -21&&Math.abs(x-5)<1.05
export function where(x,z){
 if(onWalk(x,z)||length({x,z},end)<10)return '247 Tiburon Ct'
 if(length({x,z},lookout)<5)return 'Ridge overlook'
 if(length({x,z},circle)<9.6)return 'Galen trailhead'
 const a=closestLink(x,z),b=nearest(x,z),id=a.segment.id
 if(a.gap>b.gap+.08)return street(b.d)
 if(id==='ridge'&&a.d>171)return 'Briones–Mt. Diablo Trail'
 if(id==='front'&&z< -20.65)return 'Galen Drive'
 return trackNames[id]
}
