// Colours are paired to match the named finishes in the rendering gallery.
export const finishes={
  original:['Existing wood',undefined,0x563326,'Walnut'],
  warm:['Warm wood',0xcc8654,0x292928,'Black'],
  gray:['Light gray',0xd5d4cc,0x292928,'Black'],
  brown:['Rich brown',0x86482b,0xb0ada5,'Stainless'],
  silver:['Silver gray',0xb3b7ba,0x422c22,'Espresso'],
  oak:['Light oak',0xecc292,0x71442b,'Walnut'],
  walnut:['Walnut',0x8e593c,0x69402a,'Walnut'],
  drift:['Driftwood',0xb69c87,0x422a21,'Espresso']
}
export function deckStyle(c){
 const [,deckColor,railColor]=finishes[c.finish||'original']
 return {...c,deckColor,railColor,capColor:railColor}
}
export const hasSpa=c=>!!(c.tub||c.sauna||c.plunge||c.seating||c.pergola||c.garden||c.path)
export const hasDeck=c=>!!(c.open||c.cable||c.stairs||c.finish)
export const saved={tub:'lsx700',sauna:true,plunge:true,seating:true}
export const proposal={...saved,tub:'balance8'}
export const warm={open:true,cable:true,stairs:true,finish:'warm'}

import {buildSpaPiece} from './spa-assets.js'
import {buildFurniture,plant} from './garden-assets.js'
// Static snapshot of the planner. Only the layout, in inches, is needed here.
// Map the gate corner to the two fence planes of the walk, in metres.
const inch=.0254
const fit=(x,y,w,d,angle=0)=>({x:-8.45+inch*y,z:9.164-inch*x,w:w*inch,d:d*inch,angle:(90-angle)*Math.PI/180})
const sauna=fit(339,48,80.7,49.2,45),pod=fit(78,54,32,32),chiller=fit(75,27,12,12)
const seats=[fit(240,231,84,36,90),fit(135,231,84,36,270),fit(189,228,48,24,90)]
function spa(tub){const size=tub==='balance8'?94:84;return fit(192,78,size,size)}
export function buildGarden(K,c){
 const {box,block}=K
 const reserve=({x,z,w,d},h,extra=0)=>block(x-w/2-extra,z-d/2-extra,x+w/2+extra,z+d/2+extra,0,h)
 if(c.sauna){
  buildSpaPiece(K,{type:'cl4g',...sauna})
  // Thin strips preserve the two diagonal corners in the walking boundary.
  const {x,z,w,d}=sauna
  for(let j=0;j<24;j++){
    const a=(j/24-.5)*w/Math.SQRT2,b=d/Math.SQRT2/2
    block(x+a-b,z-a-b-.061,x+a+b+.061,z-a+b,0,2.19)
  }
 }
 if(c.tub){
  const t=spa(c.tub),{x,z,w}=t,front=x+w/2
  buildSpaPiece(K,{type:'balance8',...t,timber:c.timber})
  reserve(t,1,c.timber?.405:0)
  const half=c.timber?.89:.46
  block(front,z-half,front+(c.timber?.82:.505),z+half,0,.55)
 }
 if(c.plunge){
  buildSpaPiece(K,{type:'plunge',...pod,chiller});reserve(pod,.9);reserve(chiller,.5,.022)
 }
 if(c.seating)seats.forEach((s,i)=>{
  buildFurniture(K,{type:i<2?'sofa':'coffee',...s});reserve(s,i<2?.88:.46)
 })
 if(c.pergola){
  const [x,z,w,d]=c.pergola==='spa'?[-6.4,3.92,3.74,8.52]:[-2.06,4.46,3.44,4.68]
  buildFurniture(K,{type:'pergola',x,z,w,d})
  for(const a of [-1,1])for(const b of [-1,1])reserve({x:x+a*(w/2-.10),z:z+b*(d/2-.10),w:.145,d:.145},2.57)
  block(x-w/2,z-d/2,x+w/2,z+d/2,2.49,2.73)
 }
 if(!c.path)for(let i=0;i<2;i++)box(-4.35+i*.67,.021,8.02,.42,.033,.42,0xb1937e)
 if(c.path){
  const cut=c.path==='steps'?.12:.012
  function path(x,z,n,side=false){
   for(let j=0;j<n;j++){
    const u=x+(side?j*.62:0),v=z+(side?0:j*.62)
    box(u,.03,v,side?.62-cut:.69,.052,side?.69:.62-cut,[0xb6afa0,0xb1aa99,0xc0b8a7][j%3])
   }
  }
  path(-4.07,1.8,11);path(-5.36,1.8,2,true);path(-3.41,1.8,5,true);path(-5.98,7.38,3,true)
 }
 if(c.garden){
  const style=c.garden,dense=style==='lush'
  function bed(x,z,w,d,count){
   box(x,.006,z,w,.055,d,style==='japanese'?0x918579:0x705041)
   for(let j=0;j<count;j++){
    let t=(j+.5)/count-.5,a=x+w*(w>d?t:Math.sin(j*7)*.27),b=z+d*(w>d?Math.sin(j*7)*.23:t)
    plant(K,a,b,style,(dense?1.34:1.02)*(.78+.28*Math.sin(j*12.1)))
   }
  }
  bed(-2.88,.51,3.94,.91,dense?14:9)
  bed(-7.98,7.57,.68,1.82,5)
  bed(-5.95,8.35,2.94,.54,7)
  bed(-.8,4.65,.52,3.82,dense?11:7)
  bed(-2.21,7.25,2.92,.4,7)
  bed(-7.97,2.1,.45,.76,2)
  if(style==='japanese'){
   for(const [x,z] of [[-1.24,.55],[-7.91,8.17]]){
    buildFurniture(K,{type:'maple',x,z});reserve({x,z,w:.12,d:.12},1.65)
   }
  }
  for(const [x,z] of [[-3.52,6.92],[-5.14,8.19],[-1.07,2.44],[-5.14,1.19],[-.62,6.72]]){
   buildFurniture(K,{type:'bollard',x,z});reserve({x,z,w:.08,d:.08},.51)
  }
 }
}
export function mapLayers(c){
 const rect=({x,z,w,d,angle=0},fill)=>'<rect transform="translate('+x+' '+z+') rotate('+(-angle*180/Math.PI)+')" x="'+(-w/2)+'" y="'+(-d/2)+'" width="'+w+'" height="'+d+'" fill="'+fill+'" rx=".12"/>'
 return (c.sauna?rect(sauna,'#ad6535'):'')+(c.tub?rect(spa(c.tub),'#398985'):'')+(c.plunge?rect(pod,'#619196'):'')+(c.seating?seats.map(s=>rect(s,'#e1ceb1')).join(''):'')+(c.stairs?stairPlan:'')
}
export const stairPlan='<g stroke="#e3d1ad" stroke-width=".04" fill="#996c48"><path d="M.6 -.08h1.5V4.4H.6Z"/>'+Array.from({length:16},(_,n)=>'<path d="M.6 '+(n*.28-.08)+'h1.5"/>').join('')+'</g>'
