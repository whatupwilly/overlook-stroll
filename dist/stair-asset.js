// Yard-facing straight stair concept. Dimensions in metres, using the
// balcony's real model height so the upper nosing meets the deck surface.
import {Dk} from './deck.js'

const topY=Dk.level+Dk.rise, landingY=.032
const treads=16, going=.28, rise=(topY-landingY)/(treads+1)
const top=Dk.lip,bottom=top+treads*going,right=Dk.landing,left=right-1.50,center=(left+right)/2
export const stairBounds=Object.freeze({left,right,center,top,bottom})

export function stairHeight(x,z){
  if(x<left||x>right||z<top-.34||z>bottom+.06)return null
  // Short overlap strips keep incremental motion continuous at both ends.
  if(z<=top)return topY
  const mid=going*.5+.035
  const u=(z-top)/going,t=Math.max(0,Math.min(1,(u-.86)/2))
  if(z>bottom-going+mid)return landingY+rise*(bottom+.06-z)/(going-mid+.06)
  return topY-rise*(u+(1-mid/going)*t*t*(3-2*t))
}

// Wood grain and warm bounce on the nosing and the following tread.
// Baked once into the material so no real-time lights are needed.
function stain(T,base,tread){
  const cv=document.createElement('canvas')
  cv.width=512; cv.height=96
  const g=cv.getContext('2d')
  g.fillStyle='#'+new T.Color(base).getHexString()
  g.fillRect(0,0,512,96)
  let seed=83
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let i=0;i<630;i++){
    const x=rnd()*730-220,y=rnd()*96,l=rnd()*210+6
    g.strokeStyle=i%3?'rgba(43,22,12,.11)':'rgba(255,237,186,.13)'
    g.lineWidth=.22+rnd()*.89
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.66*l,y+rnd()*4,l+x,y);g.stroke()
  }
  if(!tread){
    const shadow=g.createLinearGradient(0,0,0,96)
    shadow.addColorStop(0,'rgba(34,19,7,.58)')
    shadow.addColorStop(.34,'rgba(34,19,7,.13)')
    shadow.addColorStop(1,'rgba(34,19,7,.28)')
    g.fillStyle=shadow;g.fillRect(0,0,512,96)
  }
  g.save()
  g.translate(256,tread?4:75)
  g.scale(1,tread?1.42:.58)
  const glow=g.createRadialGradient(0,0,.3,0,0,91)
  glow.addColorStop(0,'rgba(255,212,140,.93)')
  glow.addColorStop(.36,'rgba(255,168,65,.52)')
  glow.addColorStop(1,'rgba(255,164,96,0)')
  g.fillStyle=glow;g.fillRect(-92,-92,184,184);g.restore()
  const map=new T.CanvasTexture(cv); map.colorSpace=T.SRGBColorSpace; map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.84})
}

export function buildStairs(K,{deckColor=0xb77b4e,railColor=0x282d2f,capColor=deckColor}={}){
  const {T,box,beam,block,cyl}=K
  const warm=stain(T,deckColor,true),face=stain(T,deckColor,false)
  const steel=0xacb0ae, bolt=0x747976
  const led=new T.MeshStandardMaterial({color:new T.Color(5.0,3.01,1.26)})
  const width=right-left,thick=.043
  // Flat pad at the foot of the stairs and dark, continuous carriers below.
  box(center,landingY-.052,bottom+.285,width+.08,.104,1.184,0xbcb0a1)
  const yaw=Math.atan(rise/going),run=bottom-top
  for(const x of [left+.088,center,right-.088]){
    box(x,topY-rise*(treads/2+.95)-.121,top+run/2,
      .097,.239,Math.hypot(run,treads*rise),railColor).rotation.x=yaw
  }
  for(let i=0;i<=treads;i++){
    const z=top+i*going,y=topY-rise*i
    box(center,y-rise/2,z+.011,width-.022,rise,.044,face)
    // Slim recessed step light and a projecting shield.
    box(center,y-.095,z+.038,.163,.044,.014,railColor)
    box(center,y-.098,z+.046,.128,.017,.004,led)
    box(center,y-.076,z+.044,.172,.008,.029,railColor)
    if(i===treads)break
    const stepTop=y-rise
    const tip=i===treads-1?.008:.048
    box(center,stepTop-thick/2,z+going/2+tip/2,width,thick,going+tip-.004,warm)
    box(center,stepTop-.024,z+going+tip,width,.036,.013,deckColor)
    box(center,stepTop-.046,z+going+tip-.013,width-.015,.007,.016,0x402c24)
    // Clearance for a walker passing the uphill edge of the next tread.
    // Keep the trailing camera out of the stringers and underside.
    const clear=stairHeight(center,z+going+.25)
    if(clear>.04)block(left,z,right,z+going,0,clear-.035)
    for(const x of [left+.083,right-.083]){
      for(const u of [.092,.211])cyl(x,stepTop+.001,z+u,.005,.005,.002,bolt,6)
      block(x-.038,z,x+.038,z+going,0,y+1.10)
    }
  }
  const slope=rise/going
  // Flat, continuous cap over square posts. Keep the rail junctions
  // parallel with the run and terminate each cable with a ferrule.
  for(const side of [-1,1]){
    const x=center+side*(width/2-.082)
    const lineHeight=z=>topY-(z-top)*slope
    const z0=top+.02,z1=bottom-.052
    const span=z1-z0,capLen=Math.hypot(span,span*slope)
    for(let j=0;j<=4;j++){
      const z=z0+span*j/4,h=lineHeight(z)+1.055
      const base=topY-rise*(1+Math.floor((z-top)/going))
      box(x,base+.013,z,.119,.024,.112,railColor)
      box(x,(base+h)*.5,z,.056,h-base,.056,railColor)
      box(x,h-.027,z,.084,.028,.09,railColor).rotation.x=yaw
      for(const dx of [-.045,.045])for(const dz of [-.043,.043])
        cyl(x+dx,base+.029,z+dz,.007,.007,.009,bolt,6)
    }
    const midZ=(z0+z1)/2
    box(x,lineHeight(midZ)+1.058,midZ,.11,.061,capLen+.111,capColor).rotation.x=yaw
    box(x,lineHeight(midZ)+1.016,midZ,.079,.018,capLen+.037,railColor).rotation.x=yaw
    for(let c=0;c<10;c++){
      const hh=.047+c*.094
      const at=z=>[x,lineHeight(z)+hh,z]
      beam(at(z0),at(z1),.0057,steel,6)
      beam(at(z0+.02),at(z0+.093),.0108,bolt,7)
      beam(at(z1-.093),at(z1-.02),.0108,bolt,7)
    }
  }
}
